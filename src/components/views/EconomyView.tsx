import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CONVERTER_CURRENCIES,
  ECONOMY_BASE_OPTIONS,
  getCurrencyFlagEmoji,
  getCurrencyFlagUrl,
} from '../../config/currencyFlags';
import { useTranslation } from '../../i18n/useTranslation';
import {
  fetchAllExchangeRates,
  fetchArchivedExchangeRates,
} from '../../services/economyApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { ExchangeRate } from '../../types/economy';
import { cn } from '../../utils/format';

type EconomySection = 'dashboard' | 'rates' | 'archive';
type SortOption =
  | 'quote-asc'
  | 'quote-desc'
  | 'rate-asc'
  | 'rate-desc'
  | 'date-desc'
  | 'date-asc';

const ARCHIVE_LIMIT = 50;

function formatEconomyDate(date?: string | null): string {
  if (!date) return '-';
  const dateOnly = String(date).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString();
  }
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleDateString();
}

function formatEconomyDateTime(date?: string | null): string {
  if (!date) return '-';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);
  return parsed.toLocaleString();
}

function formatEconomyRate(rate: number | string): string {
  const num = Number(rate);
  if (!Number.isFinite(num)) return '-';
  return num.toLocaleString('en-US', { maximumFractionDigits: 12 });
}

function formatConvertedAmount(amount: number): string {
  if (!Number.isFinite(amount)) return '-';
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8,
  });
}

function CurrencyBadge({ currency }: { currency: string }) {
  const [imgError, setImgError] = useState(false);
  const flagUrl = getCurrencyFlagUrl(currency);
  const emoji = getCurrencyFlagEmoji(currency);

  return (
    <span className="inline-flex items-center gap-2 font-semibold" style={{ color: 'var(--text-primary)' }}>
      {flagUrl && !imgError ? (
        <img
          src={flagUrl}
          alt={`${currency} flag`}
          onError={() => setImgError(true)}
          className="h-4 w-[22px] rounded-[2px] border object-cover shrink-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        />
      ) : emoji ? (
        <span className="text-sm leading-none">{emoji}</span>
      ) : null}
      <span className="font-mono-data">{currency}</span>
    </span>
  );
}

export function EconomyView() {
  const { t } = useTranslation();
  const d = t.economy.dashboard;

  const baseCurrency = useMonitorStore((s) => s.economyBaseCurrency);
  const setBaseCurrency = useMonitorStore((s) => s.setEconomyBaseCurrency);

  const [activeSection, setActiveSection] = useState<EconomySection>('dashboard');

  // API status
  const [apiStatus, setApiStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  // Current exchange rates state
  const [allRates, setAllRates] = useState<ExchangeRate[]>([]);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('quote-asc');

  // Converter state
  const [converterAmount, setConverterAmount] = useState('1');
  const [converterBase, setConverterBase] = useState('USD');
  const [converterQuote, setConverterQuote] = useState('AZN');
  const [converterResultText, setConverterResultText] = useState('-');
  const [converterRateText, setConverterRateText] = useState(d.rateUnavailable);
  const [converterError, setConverterError] = useState('');

  // Archive state
  const [archiveBase, setArchiveBase] = useState('USD');
  const [archiveQuote, setArchiveQuote] = useState('');
  const [archiveFrom, setArchiveFrom] = useState('');
  const [archiveTo, setArchiveTo] = useState('');
  const [archivePage, setArchivePage] = useState(1);
  const [archiveTotalPages, setArchiveTotalPages] = useState(0);
  const [archiveRows, setArchiveRows] = useState<ExchangeRate[]>([]);
  const [archiveHasSearched, setArchiveHasSearched] = useState(false);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [archiveError, setArchiveError] = useState('');

  const converterRateCacheRef = useRef<Map<string, ExchangeRate[]>>(new Map());
  const converterRequestIdRef = useRef(0);

  const loadExchangeRates = useCallback(
    async (base: string, signal?: AbortSignal) => {
      setRatesLoading(true);
      setRatesError('');
      try {
        const data = await fetchAllExchangeRates(base, signal);
        if (!Array.isArray(data)) {
          throw new Error('Unexpected API response format.');
        }
        if (signal?.aborted) return;
        setAllRates(data);
        converterRateCacheRef.current.set(base.toUpperCase(), data);
        setApiStatus('online');
      } catch (err) {
        if (signal?.aborted) return;
        const message = err instanceof Error ? err.message : d.unableToLoadRates;
        setAllRates([]);
        setRatesError(message);
        setApiStatus('offline');
      } finally {
        if (!signal?.aborted) {
          setRatesLoading(false);
        }
      }
    },
    [d.unableToLoadRates],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadExchangeRates(baseCurrency, controller.signal);
    return () => controller.abort();
  }, [baseCurrency, loadExchangeRates]);

  const handleRefreshRates = () => {
    converterRateCacheRef.current.clear();
    void loadExchangeRates(baseCurrency);
  };

  // Dashboard stats
  const quoteCurrenciesCount = useMemo(
    () => new Set(allRates.map((r) => r.quote_currency)).size,
    [allRates],
  );

  const latestDate = useMemo(() => {
    if (allRates.length === 0) return null;
    return allRates.reduce(
      (latest, rate) => (rate.date > latest ? rate.date : latest),
      allRates[0].date,
    );
  }, [allRates]);

  // Base currency dropdown options
  const baseSelectOptions = useMemo(() => {
    const set = new Set<string>(ECONOMY_BASE_OPTIONS);
    if (baseCurrency) set.add(baseCurrency.toUpperCase());
    return Array.from(set);
  }, [baseCurrency]);

  // Converter dropdown options (40 standard + any extra from loaded rates)
  const converterCurrencyOptions = useMemo(() => {
    const set = new Set<string>(CONVERTER_CURRENCIES);
    set.add(converterBase);
    set.add(converterQuote);
    for (const r of allRates) {
      set.add(r.base_currency);
      set.add(r.quote_currency);
    }
    return Array.from(set);
  }, [allRates, converterBase, converterQuote]);

  // Filtered & sorted current rates table
  const filteredRates = useMemo(() => {
    const term = searchTerm.trim().toUpperCase();
    const list = allRates.filter((rate) => rate.quote_currency.includes(term));
    list.sort((a, b) => {
      switch (sortOption) {
        case 'quote-asc':
          return a.quote_currency.localeCompare(b.quote_currency);
        case 'quote-desc':
          return b.quote_currency.localeCompare(a.quote_currency);
        case 'rate-asc':
          return Number(a.rate) - Number(b.rate);
        case 'rate-desc':
          return Number(b.rate) - Number(a.rate);
        case 'date-asc':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'date-desc':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        default:
          return 0;
      }
    });
    return list;
  }, [allRates, searchTerm, sortOption]);

  // Converter rate lookup (direct + reverse fallback + caching)
  const getRatesForCurrency = useCallback(async (base: string, signal?: AbortSignal) => {
    const key = base.toUpperCase();
    const cached = converterRateCacheRef.current.get(key);
    if (cached) return cached;

    const data = await fetchAllExchangeRates(key, signal);
    if (!Array.isArray(data)) {
      throw new Error('Unexpected exchange rate response.');
    }
    converterRateCacheRef.current.set(key, data);
    return data;
  }, []);

  const getConversionRate = useCallback(
    async (base: string, quote: string, signal?: AbortSignal) => {
      if (base === quote) return 1;

      const directRates = await getRatesForCurrency(base, signal);
      const directRate = directRates.find(
        (r) => r.base_currency === base && r.quote_currency === quote,
      );
      if (directRate) {
        const value = Number(directRate.rate);
        if (Number.isFinite(value) && value > 0) return value;
      }

      const reverseRates = await getRatesForCurrency(quote, signal);
      const reverseRate = reverseRates.find(
        (r) => r.base_currency === quote && r.quote_currency === base,
      );
      if (reverseRate) {
        const value = Number(reverseRate.rate);
        if (Number.isFinite(value) && value > 0) return 1 / value;
      }

      throw new Error(`${base}/${quote} ${d.pairUnavailable}`);
    },
    [d.pairUnavailable, getRatesForCurrency],
  );

  useEffect(() => {
    const requestId = converterRequestIdRef.current + 1;
    converterRequestIdRef.current = requestId;
    const controller = new AbortController();

    const trimmed = converterAmount.trim();
    const amount = Number(converterAmount);
    setConverterError('');

    if (trimmed === '' || !Number.isFinite(amount) || amount < 0) {
      setConverterResultText('-');
      setConverterRateText(d.enterValidAmount);
      return () => controller.abort();
    }

    setConverterResultText(d.calculating);
    setConverterRateText(d.loadingRate);

    void (async () => {
      try {
        const exchangeRate = await getConversionRate(
          converterBase,
          converterQuote,
          controller.signal,
        );
        if (requestId !== converterRequestIdRef.current || controller.signal.aborted) {
          return;
        }
        const converted = amount * exchangeRate;
        setConverterResultText(`${formatConvertedAmount(converted)} ${converterQuote}`);
        setConverterRateText(
          `1 ${converterBase} = ${formatEconomyRate(exchangeRate)} ${converterQuote}`,
        );
        setApiStatus('online');
      } catch (err) {
        if (requestId !== converterRequestIdRef.current || controller.signal.aborted) {
          return;
        }
        setConverterResultText('-');
        setConverterRateText(d.conversionUnavailable);
        setConverterError(err instanceof Error ? err.message : d.conversionUnavailable);
      }
    })();

    return () => controller.abort();
  }, [
    converterAmount,
    converterBase,
    converterQuote,
    d.calculating,
    d.conversionUnavailable,
    d.enterValidAmount,
    d.loadingRate,
    getConversionRate,
  ]);

  const handleSwapCurrencies = () => {
    setConverterBase(converterQuote);
    setConverterQuote(converterBase);
  };

  // Archive search
  const loadArchivedRates = useCallback(
    async (pageToLoad: number) => {
      const cleanQuote = archiveQuote.trim().toUpperCase();
      setArchiveError('');

      if (cleanQuote && !/^[A-Z]{3}$/.test(cleanQuote)) {
        setArchiveError(d.archiveInvalidQuote);
        return;
      }
      if (archiveFrom && archiveTo && archiveFrom > archiveTo) {
        setArchiveError(d.archiveInvalidDates);
        return;
      }

      setArchiveHasSearched(true);
      setArchiveLoading(true);

      try {
        const result = await fetchArchivedExchangeRates({
          base: archiveBase,
          quote: cleanQuote || undefined,
          from: archiveFrom || undefined,
          to: archiveTo || undefined,
          page: pageToLoad,
          limit: ARCHIVE_LIMIT,
        });

        if (!result || !Array.isArray(result.data)) {
          throw new Error('Unexpected archive API response format.');
        }

        setArchiveRows(result.data);
        setArchiveTotalPages(Number(result.total_pages) || 0);
        setArchivePage(Number(result.page) || pageToLoad);
        setApiStatus('online');
      } catch (err) {
        setArchiveRows([]);
        setArchiveTotalPages(0);
        setArchiveError(err instanceof Error ? err.message : d.archiveLoadError);
      } finally {
        setArchiveLoading(false);
      }
    },
    [archiveBase, archiveFrom, archiveQuote, archiveTo, d.archiveInvalidDates, d.archiveInvalidQuote, d.archiveLoadError],
  );

  const navItems: Array<{ id: EconomySection; glyph: string; label: string }> = [
    { id: 'dashboard', glyph: '▦', label: d.navDashboard },
    { id: 'rates', glyph: '⇄', label: d.navRates },
    { id: 'archive', glyph: '▤', label: d.navArchive },
  ];

  const statusColor =
    apiStatus === 'online' ? '#22c55e' : apiStatus === 'offline' ? '#ef4444' : '#94a3b8';
  const statusLabel =
    apiStatus === 'online'
      ? d.apiConnected
      : apiStatus === 'offline'
        ? d.apiOffline
        : d.apiChecking;

  return (
    <div
      className="flex flex-1 min-h-0 min-w-0 overflow-hidden"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Economy Sub-Sidebar */}
      <aside
        className="flex w-[62px] md:w-[230px] shrink-0 flex-col border-r"
        style={{
          backgroundColor: 'var(--bg-panel-solid)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="border-b px-2 py-5 text-center md:px-6 md:py-6 md:text-left"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h2 className="hidden text-lg font-bold tracking-tight md:block">World Monitor</h2>
          <div className="text-base font-bold md:hidden">WM</div>
          <p className="mt-1 hidden text-xs md:block" style={{ color: 'var(--text-muted)' }}>
            {d.sidebarSubtitle}
          </p>
        </div>

        <nav className="flex flex-col gap-2 px-2 py-5 md:px-3.5">
          {navItems.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveSection(item.id)}
                title={item.label}
                className={cn(
                  'flex items-center justify-center md:justify-start gap-3 rounded-lg px-2 md:px-3.5 py-3 text-sm font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-[#3b82f6] text-white'
                    : 'hover:bg-white/5',
                )}
                style={!active ? { color: 'var(--text-secondary)' } : undefined}
              >
                <span className="w-5 text-center text-lg leading-none">{item.glyph}</span>
                <span className="hidden md:inline truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div
          className="mt-auto hidden border-t px-6 py-5 md:block"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p className="text-[13px] font-semibold">World Monitor</p>
          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {d.serviceLabel}
          </span>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-7">
        {/* Topbar */}
        <header className="mb-8 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl sm:text-[27px] font-bold leading-tight">{d.dashboardTitle}</h1>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              {d.dashboardSubtitle}
            </p>
          </div>
          <div
            className="inline-flex items-center gap-2 text-[13px] whitespace-nowrap"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: statusColor }}
            />
            <span>{statusLabel}</span>
          </div>
        </header>

        {/* Dashboard Section */}
        {activeSection === 'dashboard' && (
          <section className="space-y-9">
            <div>
              <div className="mb-5">
                <h2 className="text-xl font-semibold">{d.overviewTitle}</h2>
                <p className="mt-1 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                  {d.overviewSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: d.statTotalRates,
                    icon: '↗',
                    value: String(allRates.length),
                    desc: d.statTotalRatesDesc,
                  },
                  {
                    label: d.statBaseCurrency,
                    icon: '◎',
                    value: baseCurrency,
                    desc: d.statBaseCurrencyDesc,
                  },
                  {
                    label: d.statQuoteCurrencies,
                    icon: '◈',
                    value: String(quoteCurrenciesCount),
                    desc: d.statQuoteCurrenciesDesc,
                  },
                  {
                    label: d.statLatestData,
                    icon: '◷',
                    value: latestDate ? formatEconomyDate(latestDate) : '-',
                    desc: d.statLatestDataDesc,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="wm-card rounded-[10px] p-5 transition-colors hover:border-[#3b82f6]/40"
                  >
                    <div
                      className="mb-5 flex items-center justify-between text-[13px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <span>{stat.label}</span>
                      <span className="text-xl leading-none text-[#3b82f6]">{stat.icon}</span>
                    </div>
                    <h3 className="font-mono-data text-[27px] font-bold leading-tight break-words">
                      {stat.value}
                    </h3>
                    <p className="mt-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {stat.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Currency Converter */}
            <div>
              <div className="mb-5">
                <h2 className="text-xl font-semibold">{t.economy.converter}</h2>
                <p className="mt-1 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                  {d.converterSubtitle}
                </p>
              </div>

              <div className="wm-card rounded-[10px] p-5 sm:p-6">
                <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(130px,1fr)_minmax(130px,1fr)_48px_minmax(130px,1fr)]">
                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="economy-converter-amount"
                      className="text-[13px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.economy.amount}
                    </label>
                    <input
                      id="economy-converter-amount"
                      type="number"
                      min="0"
                      step="any"
                      value={converterAmount}
                      onChange={(e) => setConverterAmount(e.target.value)}
                      placeholder={d.amountPlaceholder}
                      className="wm-input min-h-[46px] w-full px-3.5 py-2.5 text-sm font-mono-data"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="economy-converter-base"
                      className="text-[13px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.economy.from}
                    </label>
                    <select
                      id="economy-converter-base"
                      value={converterBase}
                      onChange={(e) => setConverterBase(e.target.value)}
                      className="wm-input min-h-[46px] w-full px-3 py-2.5 text-sm font-mono-data"
                    >
                      {converterCurrencyOptions.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleSwapCurrencies}
                    title={t.economy.swap}
                    aria-label={t.economy.swap}
                    className="mx-auto flex h-[46px] w-[46px] items-center justify-center rounded-full border text-2xl leading-none text-[#3b82f6] transition-all duration-200 hover:rotate-180 hover:bg-[#3b82f6] hover:text-white cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    ⇄
                  </button>

                  <div className="flex flex-col gap-2">
                    <label
                      htmlFor="economy-converter-quote"
                      className="text-[13px] font-semibold"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {t.economy.to}
                    </label>
                    <select
                      id="economy-converter-quote"
                      value={converterQuote}
                      onChange={(e) => setConverterQuote(e.target.value)}
                      className="wm-input min-h-[46px] w-full px-3 py-2.5 text-sm font-mono-data"
                    >
                      {converterCurrencyOptions.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div
                  className="mt-6 rounded-lg border p-5"
                  style={{
                    backgroundColor: 'var(--bg-input)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <p className="mb-2 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                    {d.convertedAmount}
                  </p>
                  <h2 className="font-mono-data text-2xl sm:text-[30px] font-bold leading-tight break-words mb-2">
                    {converterResultText}
                  </h2>
                  <span className="font-mono-data text-[13px]" style={{ color: 'var(--text-muted)' }}>
                    {converterRateText}
                  </span>
                </div>

                {converterError && (
                  <div className="mt-4 rounded-lg border border-red-500/35 bg-red-500/12 px-4 py-3 text-[13px] text-red-400 break-words">
                    {converterError}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Current Exchange Rates Section */}
        {activeSection === 'rates' && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">{d.currentRatesTitle}</h2>
                <p className="mt-1 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                  {d.currentRatesSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRefreshRates}
                className="min-h-[40px] rounded-[7px] bg-[#3b82f6] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#2563eb] whitespace-nowrap cursor-pointer"
              >
                {d.refreshBtn}
              </button>
            </div>

            <div className="wm-card flex flex-wrap items-end gap-4 rounded-[10px] p-4 sm:p-[18px]">
              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-base-filter"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {d.colBaseCurrency}
                </label>
                <select
                  id="economy-base-filter"
                  value={baseCurrency}
                  onChange={(e) => setBaseCurrency(e.target.value)}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px] font-mono-data"
                >
                  {baseSelectOptions.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-search-input"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {d.searchQuoteLabel}
                </label>
                <input
                  id="economy-search-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={d.searchQuotePlaceholder}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px]"
                />
              </div>

              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-sort-select"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {d.sortByLabel}
                </label>
                <select
                  id="economy-sort-select"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value as SortOption)}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px]"
                >
                  <option value="quote-asc">{d.sortOptions.quoteAsc}</option>
                  <option value="quote-desc">{d.sortOptions.quoteDesc}</option>
                  <option value="rate-asc">{d.sortOptions.rateAsc}</option>
                  <option value="rate-desc">{d.sortOptions.rateDesc}</option>
                  <option value="date-desc">{d.sortOptions.dateDesc}</option>
                  <option value="date-asc">{d.sortOptions.dateAsc}</option>
                </select>
              </div>
            </div>

            {ratesError && (
              <div className="rounded-lg border border-red-500/35 bg-red-500/12 px-4 py-3 text-[13px] text-red-400 break-words">
                {ratesError}
              </div>
            )}

            {ratesLoading && (
              <div className="py-4 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
                {d.loadingRates}
              </div>
            )}

            <div className="wm-card overflow-hidden rounded-[10px]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead style={{ backgroundColor: 'var(--bg-input)' }}>
                    <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colQuoteCurrency}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colBaseCurrency}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colExchangeRate}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colDate}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {ratesLoading && allRates.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {d.loadingRates}
                        </td>
                      </tr>
                    ) : ratesError && allRates.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {d.unableToLoadRates}
                        </td>
                      </tr>
                    ) : filteredRates.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {d.noRatesFound}
                        </td>
                      </tr>
                    ) : (
                      filteredRates.map((rate) => (
                        <tr
                          key={`${rate.id}-${rate.base_currency}-${rate.quote_currency}-${rate.date}`}
                          className="transition-colors hover:bg-[#3b82f6]/5"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <td className="px-[18px] py-3.5 text-[13px] whitespace-nowrap">
                            <CurrencyBadge currency={rate.quote_currency} />
                          </td>
                          <td className="px-[18px] py-3.5 text-[13px] whitespace-nowrap">
                            <CurrencyBadge currency={rate.base_currency} />
                          </td>
                          <td className="px-[18px] py-3.5 font-mono-data text-[13px] whitespace-nowrap">
                            {formatEconomyRate(rate.rate)}
                          </td>
                          <td className="px-[18px] py-3.5 font-mono-data text-[13px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                            {formatEconomyDate(rate.date)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Archived Data Section */}
        {activeSection === 'archive' && (
          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold">{t.economy.archiveTitle}</h2>
              <p className="mt-1 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                {d.archiveSubtitle}
              </p>
            </div>

            <div className="wm-card flex flex-wrap items-end gap-4 rounded-[10px] p-4 sm:p-[18px]">
              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-archive-base"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {d.colBaseCurrency}
                </label>
                <select
                  id="economy-archive-base"
                  value={archiveBase}
                  onChange={(e) => setArchiveBase(e.target.value)}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px] font-mono-data"
                >
                  {ECONOMY_BASE_OPTIONS.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-archive-quote"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {d.colQuoteCurrency}
                </label>
                <input
                  id="economy-archive-quote"
                  type="text"
                  maxLength={3}
                  value={archiveQuote}
                  onChange={(e) => setArchiveQuote(e.target.value.toUpperCase())}
                  placeholder={d.archiveQuotePlaceholder}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px] font-mono-data uppercase"
                />
              </div>

              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-archive-from"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.economy.dateFrom}
                </label>
                <input
                  id="economy-archive-from"
                  type="date"
                  value={archiveFrom}
                  onChange={(e) => setArchiveFrom(e.target.value)}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px] font-mono-data"
                />
              </div>

              <div className="flex min-w-[140px] flex-1 flex-col gap-1.5">
                <label
                  htmlFor="economy-archive-to"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.economy.dateTo}
                </label>
                <input
                  id="economy-archive-to"
                  type="date"
                  value={archiveTo}
                  onChange={(e) => setArchiveTo(e.target.value)}
                  className="wm-input min-h-[40px] w-full px-3 py-2 text-[13px] font-mono-data"
                />
              </div>

              <button
                type="button"
                onClick={() => void loadArchivedRates(1)}
                className="min-h-[40px] w-full sm:w-auto rounded-[7px] bg-[#3b82f6] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#2563eb] whitespace-nowrap cursor-pointer"
              >
                {d.archiveSearchBtn}
              </button>
            </div>

            {archiveError && (
              <div className="rounded-lg border border-red-500/35 bg-red-500/12 px-4 py-3 text-[13px] text-red-400 break-words">
                {archiveError}
              </div>
            )}

            {archiveLoading && (
              <div className="py-4 text-center text-[13px]" style={{ color: 'var(--text-muted)' }}>
                {d.archiveLoading}
              </div>
            )}

            <div className="wm-card overflow-hidden rounded-[10px]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead style={{ backgroundColor: 'var(--bg-input)' }}>
                    <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colDate}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colBaseCurrency}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colQuoteCurrency}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colExchangeRate}
                      </th>
                      <th className="px-[18px] py-4 text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {d.colUpdatedAt}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {!archiveHasSearched ? (
                      <tr>
                        <td colSpan={5} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {d.archivePrompt}
                        </td>
                      </tr>
                    ) : archiveLoading && archiveRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {d.archiveLoading}
                        </td>
                      </tr>
                    ) : archiveError && archiveRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {d.archiveLoadError}
                        </td>
                      </tr>
                    ) : archiveRows.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-[18px] py-6 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {t.economy.noArchive}
                        </td>
                      </tr>
                    ) : (
                      archiveRows.map((rate) => (
                        <tr
                          key={`${rate.id}-${rate.content_hash}`}
                          className="transition-colors hover:bg-[#3b82f6]/5"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <td className="px-[18px] py-3.5 font-mono-data text-[13px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                            {formatEconomyDate(rate.date)}
                          </td>
                          <td className="px-[18px] py-3.5 text-[13px] whitespace-nowrap">
                            <CurrencyBadge currency={rate.base_currency} />
                          </td>
                          <td className="px-[18px] py-3.5 text-[13px] whitespace-nowrap">
                            <CurrencyBadge currency={rate.quote_currency} />
                          </td>
                          <td className="px-[18px] py-3.5 font-mono-data text-[13px] whitespace-nowrap">
                            {formatEconomyRate(rate.rate)}
                          </td>
                          <td className="px-[18px] py-3.5 font-mono-data text-[13px] whitespace-nowrap" style={{ color: 'var(--text-secondary)' }}>
                            {formatEconomyDateTime(rate.updated_at)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={archivePage <= 1 || archiveLoading}
                onClick={() => void loadArchivedRates(archivePage - 1)}
                className="wm-card rounded-[7px] px-4 py-2 text-[13px] transition-colors enabled:hover:border-[#3b82f6] enabled:hover:bg-[#3b82f6] enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                {t.drawer.prev}
              </button>
              <span
                className="min-w-[110px] text-center font-mono-data text-[13px]"
                style={{ color: 'var(--text-muted)' }}
              >
                {d.pageLabel} {archivePage} {d.ofLabel} {archiveTotalPages}
              </span>
              <button
                type="button"
                disabled={archiveTotalPages === 0 || archivePage >= archiveTotalPages || archiveLoading}
                onClick={() => void loadArchivedRates(archivePage + 1)}
                className="wm-card rounded-[7px] px-4 py-2 text-[13px] transition-colors enabled:hover:border-[#3b82f6] enabled:hover:bg-[#3b82f6] enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                {t.drawer.next}
              </button>
            </div>
          </section>
        )}

        <footer
          className="mt-9 border-t py-5 text-xs"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
        >
          World Monitor {d.serviceLabel}
        </footer>
      </div>
    </div>
  );
}
