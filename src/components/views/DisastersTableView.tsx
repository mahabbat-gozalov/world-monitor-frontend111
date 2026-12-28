import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Eye, MapPin, Search } from 'lucide-react';
import { getDisasterColor } from '../../config/services';
import { useTranslation } from '../../i18n/useTranslation';
import { fetchDisastersList } from '../../services/disastersApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { DisasterEventType, DisasterStatus } from '../../types/disasters';
import { formatCoords, formatDateTime } from '../../utils/format';

export function DisastersTableView() {
  const { t, language } = useTranslation();
  const filters = useMonitorStore((s) => s.disasterFilters);
  const updateFilters = useMonitorStore((s) => s.updateDisasterFilters);
  const layers = useMonitorStore((s) => s.layers);
  const mapBbox = useMonitorStore((s) => s.mapBbox);
  const setSelected = useMonitorStore((s) => s.setSelected);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const flyTo = useMonitorStore((s) => s.flyTo);

  const bbox = layers.syncBbox ? mapBbox ?? undefined : undefined;

  const listQuery = useQuery({
    queryKey: ['disasters', 'list', filters, bbox],
    queryFn: ({ signal }) =>
      fetchDisastersList(
        {
          eventType: filters.eventTypes.length ? filters.eventTypes : undefined,
          status: filters.status || undefined,
          source: filters.source || undefined,
          severity: filters.severity || undefined,
          minMagnitude: filters.minMagnitude ? Number(filters.minMagnitude) : undefined,
          maxMagnitude: filters.maxMagnitude ? Number(filters.maxMagnitude) : undefined,
          from: filters.from ? new Date(filters.from).toISOString() : undefined,
          to: filters.to ? new Date(filters.to).toISOString() : undefined,
          lat: filters.lat ? Number(filters.lat) : undefined,
          lon: filters.lon ? Number(filters.lon) : undefined,
          radiusKm: filters.radiusKm ? Number(filters.radiusKm) : undefined,
          q: filters.q || undefined,
          bbox,
          page: filters.page,
          size: filters.size,
          sort: filters.sort || undefined,
        },
        signal,
      ),
  });

  const data = listQuery.data;

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">{t.table.title}</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.table.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
            <input type="text" value={filters.q} onChange={(e) => updateFilters({ q: e.target.value })} placeholder={t.disasterFilters.searchPlaceholder} className="wm-input w-52 py-1.5 pl-8 pr-2.5" />
          </div>

          <select value={filters.sort} onChange={(e) => updateFilters({ sort: e.target.value })} className="wm-input px-2.5 py-1.5">
            <option value="">{t.table.sortBy}</option>
            <option value="occurredAt,desc">{t.table.sortOptions.occurredDesc}</option>
            <option value="occurredAt,asc">{t.table.sortOptions.occurredAsc}</option>
            <option value="magnitude,desc">{t.table.sortOptions.magDesc}</option>
            <option value="magnitude,asc">{t.table.sortOptions.magAsc}</option>
          </select>

          {data && (
            <span className="wm-card rounded-lg px-2.5 py-1.5 font-mono-data text-xs" style={{ color: 'var(--text-secondary)' }}>
              {data.totalElements} {t.table.totalRecords}
            </span>
          )}
        </div>
      </div>

      <div className="wm-card rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b text-[10px] font-semibold uppercase tracking-wider" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)', backgroundColor: 'var(--bg-input)' }}>
                <th className="px-3.5 py-2.5">{t.table.columns.title}</th>
                <th className="px-3 py-2.5">{t.table.columns.type}</th>
                <th className="px-3 py-2.5">{t.table.columns.status}</th>
                <th className="px-3 py-2.5">{t.table.columns.source}</th>
                <th className="px-3 py-2.5">{t.table.columns.magnitude}</th>
                <th className="px-3 py-2.5">{t.table.columns.depth}</th>
                <th className="px-3 py-2.5">{t.table.columns.coords}</th>
                <th className="px-3 py-2.5">{t.table.columns.occurredAt}</th>
                <th className="px-3.5 py-2.5 text-right">{t.table.columns.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {listQuery.isLoading ? (
                <tr><td colSpan={9} className="px-4 py-12 text-center" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</td></tr>
              ) : listQuery.isError ? (
                <tr><td colSpan={9} className="px-4 py-12 text-center text-rose-400">{t.table.error}</td></tr>
              ) : !data || data.items.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-12 text-center" style={{ color: 'var(--text-muted)' }}>{t.table.empty}</td></tr>
              ) : (
                data.items.map((item) => {
                  const color = getDisasterColor(item.eventType);
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-sky-500/5" style={{ borderColor: 'var(--border-subtle)' }}>
                      <td className="px-3.5 py-2.5 max-w-[260px]">
                        <div className="font-medium truncate">{item.title}</div>
                        <div className="font-mono-data text-[10px]" style={{ color: 'var(--text-muted)' }}>{item.externalId}</div>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: `${color}22`, color }}>
                          {t.eventTypes[item.eventType as DisasterEventType] ?? item.eventType}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <span
                          className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: item.status === 'OPEN' ? 'rgba(16,185,129,0.16)' : 'rgba(148,163,184,0.16)',
                            color: item.status === 'OPEN' ? '#34d399' : '#94a3b8',
                          }}
                        >
                          {t.statuses[item.status as DisasterStatus] ?? item.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-[11px]" style={{ color: 'var(--text-secondary)' }}>{item.source}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-mono-data font-semibold" style={{ color }}>
                        {item.magnitude !== null && item.magnitude !== undefined ? `${item.magnitude} ${item.magnitudeUnit ?? ''}` : '—'}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-mono-data" style={{ color: 'var(--text-secondary)' }}>
                        {item.depth !== null && item.depth !== undefined ? `${item.depth.toFixed(1)} km` : '—'}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-mono-data text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {formatCoords(item.latitude, item.longitude)}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-mono-data text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                        {formatDateTime(item.occurredAt, language)}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button type="button" onClick={() => setSelected({ type: 'disaster', id: item.id })} className="wm-card inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium hover:border-sky-500/50 cursor-pointer">
                            <Eye className="h-3 w-3" />
                            {t.table.inspect}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setSelected({ type: 'disaster', id: item.id });
                              setActiveView('map');
                              flyTo(item.longitude, item.latitude, 6);
                            }}
                            className="inline-flex items-center gap-1 rounded bg-sky-500/15 px-2 py-1 text-[10px] font-medium text-sky-400 hover:bg-sky-500/25 cursor-pointer"
                          >
                            <MapPin className="h-3 w-3" />
                            {t.table.locate}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex items-center justify-between border-t px-4 py-2.5 text-xs" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-input)' }}>
            <span className="font-mono-data text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {t.table.showing} {data.items.length} / {data.totalElements}
            </span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={filters.page === 0} onClick={() => updateFilters({ page: Math.max(0, filters.page - 1) })} className="wm-card inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] disabled:opacity-40 cursor-pointer">
                <ChevronLeft className="h-3.5 w-3.5" />
                {t.drawer.prev}
              </button>
              <span className="font-mono-data text-[11px]">{filters.page + 1} / {data.totalPages}</span>
              <button type="button" disabled={!data.hasNext} onClick={() => updateFilters({ page: filters.page + 1 })} className="wm-card inline-flex items-center gap-1 rounded px-2.5 py-1 text-[11px] disabled:opacity-40 cursor-pointer">
                {t.drawer.next}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
