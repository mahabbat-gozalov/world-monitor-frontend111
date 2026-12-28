import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, AlertTriangle, CloudSun, Coins, Ship, Thermometer } from 'lucide-react';
import { getDisasterColor, getTemperatureColor, getVesselColor } from '../../config/services';
import { useTranslation } from '../../i18n/useTranslation';
import { fetchDisasterStats } from '../../services/disastersApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { DisasterEventType } from '../../types/disasters';
import type { ExchangeRate } from '../../types/economy';
import type { FeatureCollectionMapVessel, VesselCategory } from '../../types/vessels';
import type { WeatherLatestResponse } from '../../types/weather';
import { formatRate } from '../../utils/format';

interface AnalyticsViewProps {
  vesselsData?: FeatureCollectionMapVessel;
  weatherData?: WeatherLatestResponse;
  fxRates?: ExchangeRate[];
}

export function AnalyticsView({ vesselsData, weatherData, fxRates }: AnalyticsViewProps) {
  const { t } = useTranslation();
  const filters = useMonitorStore((s) => s.disasterFilters);
  const layers = useMonitorStore((s) => s.layers);
  const mapBbox = useMonitorStore((s) => s.mapBbox);

  const bbox = layers.syncBbox ? mapBbox ?? undefined : undefined;

  const statsQuery = useQuery({
    queryKey: ['disasters', 'stats', filters.eventTypes, filters.status, filters.source, filters.from, filters.to, bbox],
    queryFn: ({ signal }) =>
      fetchDisasterStats(
        {
          eventType: filters.eventTypes.length ? filters.eventTypes : undefined,
          status: filters.status || undefined,
          source: filters.source || undefined,
          from: filters.from ? new Date(filters.from).toISOString() : undefined,
          to: filters.to ? new Date(filters.to).toISOString() : undefined,
          bbox,
        },
        signal,
      ),
  });

  const stats = statsQuery.data;

  const eventTypeData = useMemo(() => {
    if (!stats) return [];
    return Object.entries(stats.byEventType)
      .map(([key, count]) => ({ key, name: t.eventTypes[key as DisasterEventType] ?? key, count, color: getDisasterColor(key) }))
      .sort((a, b) => b.count - a.count);
  }, [stats, t.eventTypes]);

  const sourceData = useMemo(() => {
    if (!stats) return [];
    const palette = ['#38bdf8', '#f97316', '#a855f7', '#10b981'];
    return Object.entries(stats.bySource).map(([name, value], i) => ({ name, value, color: palette[i % palette.length] }));
  }, [stats]);

  const statusData = useMemo(() => {
    if (!stats) return [];
    return [
      { name: t.statuses.OPEN, value: stats.openCount, color: '#10b981' },
      { name: t.statuses.CLOSED, value: stats.closedCount, color: '#64748b' },
    ];
  }, [stats, t.statuses]);

  const vesselCategoryData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const f of vesselsData?.features ?? []) {
      const c = f.properties.category || 'UNKNOWN';
      counts[c] = (counts[c] ?? 0) + 1;
    }
    return Object.entries(counts)
      .map(([key, count]) => ({ name: t.vesselCategories[key as VesselCategory] ?? key, count, color: getVesselColor(key) }))
      .sort((a, b) => b.count - a.count);
  }, [vesselsData, t.vesselCategories]);

  const vesselSpeedData = useMemo(() => {
    const buckets = [
      { range: '0-2', count: 0 },
      { range: '2-8', count: 0 },
      { range: '8-15', count: 0 },
      { range: '15-22', count: 0 },
      { range: '22+', count: 0 },
    ];
    for (const f of vesselsData?.features ?? []) {
      const s = f.properties.speedKnots ?? 0;
      if (s < 2) buckets[0].count += 1;
      else if (s < 8) buckets[1].count += 1;
      else if (s < 15) buckets[2].count += 1;
      else if (s < 22) buckets[3].count += 1;
      else buckets[4].count += 1;
    }
    return buckets;
  }, [vesselsData]);

  const weatherChartData = useMemo(() => {
    return (weatherData?.data ?? [])
      .filter((s) => s.temperature_c !== null && s.temperature_c !== undefined)
      .map((s) => ({ city: s.city, temp: Number(s.temperature_c!.toFixed(1)), color: getTemperatureColor(s.temperature_c) }))
      .sort((a, b) => b.temp - a.temp);
  }, [weatherData]);

  const avgTemp = useMemo(() => {
    if (weatherChartData.length === 0) return null;
    return weatherChartData.reduce((acc, x) => acc + x.temp, 0) / weatherChartData.length;
  }, [weatherChartData]);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold">{t.analytics.title}</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.analytics.subtitle}</p>
        </div>
        {bbox && (
          <span className="rounded-full border border-sky-500/40 bg-sky-500/15 px-3 py-1 text-[11px] font-medium text-sky-400">
            {t.analytics.filteredByBbox}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <div className="wm-card rounded-xl p-3.5">
          <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}><span>{t.analytics.totalEvents}</span><AlertTriangle className="h-3.5 w-3.5 text-red-400" /></div>
          <div className="mt-1.5 font-mono-data text-2xl font-bold">{stats?.totalCount ?? '—'}</div>
        </div>
        <div className="wm-card rounded-xl p-3.5">
          <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}><span>{t.analytics.openEvents}</span><Activity className="h-3.5 w-3.5 text-emerald-400" /></div>
          <div className="mt-1.5 font-mono-data text-2xl font-bold text-emerald-400">{stats?.openCount ?? '—'}</div>
        </div>
        <div className="wm-card rounded-xl p-3.5">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.analytics.closedEvents}</div>
          <div className="mt-1.5 font-mono-data text-2xl font-bold text-slate-400">{stats?.closedCount ?? '—'}</div>
        </div>
        <div className="wm-card rounded-xl p-3.5">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.analytics.maxMagnitude}</div>
          <div className="mt-1.5 font-mono-data text-2xl font-bold text-amber-400">{stats?.maxMagnitude !== null && stats?.maxMagnitude !== undefined ? stats.maxMagnitude.toFixed(1) : '—'}</div>
        </div>
        <div className="wm-card rounded-xl p-3.5">
          <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}><span>{t.analytics.activeVessels}</span><Ship className="h-3.5 w-3.5 text-sky-400" /></div>
          <div className="mt-1.5 font-mono-data text-2xl font-bold text-sky-400">{vesselsData?.features.length ?? 0}</div>
        </div>
        <div className="wm-card rounded-xl p-3.5">
          <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}><span>{t.weather.avgGlobalTemp}</span><Thermometer className="h-3.5 w-3.5 text-emerald-400" /></div>
          <div className="mt-1.5 font-mono-data text-2xl font-bold" style={{ color: getTemperatureColor(avgTemp) }}>{avgTemp !== null ? `${avgTemp.toFixed(1)}°C` : '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="wm-card rounded-xl p-4 lg:col-span-2 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{t.analytics.byEventType}</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={eventTypeData} layout="vertical" margin={{ top: 4, right: 16, left: 20, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis type="number" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {eventTypeData.map((entry) => (<Cell key={entry.key} fill={entry.color} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-rows-2 gap-4">
          <div className="wm-card rounded-xl p-4 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{t.analytics.bySource}</h2>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={sourceData} dataKey="value" nameKey="name" innerRadius={28} outerRadius={48} paddingAngle={3}>
                    {sourceData.map((e) => (<Cell key={e.name} fill={e.color} />))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="wm-card rounded-xl p-4 space-y-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{t.analytics.statusBreakdown}</h2>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={28} outerRadius={48} paddingAngle={3}>
                    {statusData.map((e) => (<Cell key={e.name} fill={e.color} />))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="wm-card rounded-xl p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{t.analytics.vesselsByCategory}</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vesselCategoryData} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {vesselCategoryData.map((e) => (<Cell key={e.name} fill={e.color} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="wm-card rounded-xl p-4 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{t.analytics.vesselSpeedDist}</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vesselSpeedData} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="range" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {weatherChartData.length > 0 && (
        <div className="wm-card rounded-xl p-4 space-y-2">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <CloudSun className="h-3.5 w-3.5 text-emerald-400" />
            {t.weather.tempComparison}
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weatherChartData} margin={{ top: 6, right: 10, left: -16, bottom: 18 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="city" tick={{ fontSize: 9, fill: '#94a3b8' }} angle={-28} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                <Bar dataKey="temp" name="°C" radius={[4, 4, 0, 0]}>
                  {weatherChartData.map((e) => (<Cell key={e.city} fill={e.color} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {fxRates && fxRates.length > 0 && (
        <div className="wm-card rounded-xl p-4 space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <Coins className="h-3.5 w-3.5 text-amber-400" />
            {t.analytics.fxSummary}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
            {fxRates.slice(0, 6).map((fx) => (
              <div key={fx.quote_currency} className="rounded-lg border p-2.5" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-input)' }}>
                <div className="font-mono-data text-[10px]" style={{ color: 'var(--text-muted)' }}>{fx.base_currency}/{fx.quote_currency}</div>
                <div className="mt-0.5 font-mono-data text-sm font-bold text-amber-400">{formatRate(fx.rate)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
