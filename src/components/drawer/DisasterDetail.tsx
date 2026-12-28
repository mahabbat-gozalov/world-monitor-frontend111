import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, ExternalLink, History, Layers, MapPin } from 'lucide-react';
import { getDisasterColor } from '../../config/services';
import { useTranslation } from '../../i18n/useTranslation';
import { fetchDisasterHistory } from '../../services/disastersApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { DisasterDetailResponse, DisasterEventType, DisasterStatus } from '../../types/disasters';
import { formatCoords, formatDateTime } from '../../utils/format';

interface DisasterDetailProps {
  id: number;
  detail?: DisasterDetailResponse | null;
  isLoading?: boolean;
  isError?: boolean;
}

export function DisasterDetail({ id, detail, isLoading, isError }: DisasterDetailProps) {
  const { t, language } = useTranslation();
  const flyTo = useMonitorStore((s) => s.flyTo);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const [historyPage, setHistoryPage] = useState(0);

  const historyQuery = useQuery({
    queryKey: ['disasters', 'history', id, historyPage],
    queryFn: ({ signal }) => fetchDisasterHistory(id, historyPage, 5, signal),
  });

  if (isLoading) {
    return <div className="py-12 text-center text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>;
  }
  if (isError || !detail) {
    return <div className="py-12 text-center text-xs text-rose-400">{t.drawer.error}</div>;
  }

  const eventColor = getDisasterColor(detail.eventType);
  const eventLabel = t.eventTypes[detail.eventType as DisasterEventType] ?? detail.eventType;
  const statusLabel = t.statuses[detail.status as DisasterStatus] ?? detail.status;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: `${eventColor}24`, color: eventColor }}>
            {eventLabel}
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{
              backgroundColor: detail.status === 'OPEN' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(148, 163, 184, 0.16)',
              color: detail.status === 'OPEN' ? '#34d399' : '#94a3b8',
            }}
          >
            {statusLabel}
          </span>
          {detail.severity && (
            <span className="rounded-full border px-2 py-0.5 text-[10px] font-mono-data" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
              {detail.severity}
            </span>
          )}
          <span className="rounded-full border px-2 py-0.5 text-[10px] font-mono-data" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
            v{detail.version}
          </span>
        </div>

        <h2 className="text-sm font-semibold leading-snug">{detail.title}</h2>
        {detail.description && (
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{detail.description}</p>
        )}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveView('map');
            flyTo(detail.longitude, detail.latitude, 6);
          }}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-medium text-white hover:bg-sky-600 transition-colors cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5" />
          {t.drawer.flyTo}
        </button>
        {detail.sourceUrl && (
          <a href={detail.sourceUrl} target="_blank" rel="noreferrer" className="wm-card inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium hover:border-sky-500/50 transition-colors">
            <ExternalLink className="h-3.5 w-3.5" />
            {t.drawer.openSource}
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="wm-card rounded-lg p-2.5">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.drawer.magnitude}</div>
          <div className="mt-0.5 font-mono-data text-sm font-bold" style={{ color: eventColor }}>
            {detail.magnitude !== null && detail.magnitude !== undefined ? `${detail.magnitude} ${detail.magnitudeUnit ?? ''}` : '—'}
          </div>
        </div>
        <div className="wm-card rounded-lg p-2.5">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.drawer.depth}</div>
          <div className="mt-0.5 font-mono-data text-sm font-bold">
            {detail.depth !== null && detail.depth !== undefined ? `${detail.depth.toFixed(1)} ${t.drawer.km}` : '—'}
          </div>
        </div>
      </div>

      <div className="wm-card rounded-lg divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.coordinates}</span>
          <span className="font-mono-data">{formatCoords(detail.latitude, detail.longitude)}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.source}</span>
          <span className="font-medium">{detail.source}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.externalId}</span>
          <span className="font-mono-data text-[11px]">{detail.externalId}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.occurredAt}</span>
          <span className="font-mono-data text-[11px]">{formatDateTime(detail.occurredAt, language)}</span>
        </div>
        {detail.closedAt && (
          <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <span style={{ color: 'var(--text-muted)' }}>{t.drawer.closedAt}</span>
            <span className="font-mono-data text-[11px]">{formatDateTime(detail.closedAt, language)}</span>
          </div>
        )}
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.sourceUpdatedAt}</span>
          <span className="font-mono-data text-[11px]">{formatDateTime(detail.sourceUpdatedAt, language)}</span>
        </div>
        {Boolean(detail.areaGeometry) && (
          <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
            <span style={{ color: 'var(--text-muted)' }}>{t.drawer.areaPolygon}</span>
            <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
              <Layers className="h-3 w-3" />
              {t.drawer.hasAreaPolygon}
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          <History className="h-3.5 w-3.5" />
          <span>{t.drawer.historyTitle}</span>
        </div>

        {historyQuery.isLoading ? (
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>
        ) : historyQuery.data && historyQuery.data.items.length > 0 ? (
          <>
            <div className="space-y-1.5">
              {historyQuery.data.items.map((h) => (
                <div key={h.id} className="wm-card rounded-lg p-2.5 text-[11px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-data font-semibold text-sky-400">v{h.version}</span>
                    <span className="font-mono-data text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {formatDateTime(h.archivedAt, language)}
                    </span>
                  </div>
                  <div className="font-medium truncate">{h.title}</div>
                  <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                    <span>{t.statuses[h.status as DisasterStatus] ?? h.status}</span>
                    {h.magnitude !== null && h.magnitude !== undefined && (
                      <span className="font-mono-data">{h.magnitude} {h.magnitudeUnit ?? ''}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {historyQuery.data.totalPages > 1 && (
              <div className="flex items-center justify-between text-[11px]">
                <button type="button" disabled={historyPage === 0} onClick={() => setHistoryPage((p) => Math.max(0, p - 1))} className="wm-card inline-flex items-center gap-1 rounded px-2 py-1 disabled:opacity-40 cursor-pointer">
                  <ChevronLeft className="h-3 w-3" />
                  {t.drawer.prev}
                </button>
                <span className="font-mono-data" style={{ color: 'var(--text-muted)' }}>
                  {t.drawer.pageOf} {historyPage + 1}/{historyQuery.data.totalPages}
                </span>
                <button type="button" disabled={!historyQuery.data.hasNext} onClick={() => setHistoryPage((p) => p + 1)} className="wm-card inline-flex items-center gap-1 rounded px-2 py-1 disabled:opacity-40 cursor-pointer">
                  {t.drawer.next}
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.noHistory}</div>
        )}
      </div>
    </div>
  );
}
