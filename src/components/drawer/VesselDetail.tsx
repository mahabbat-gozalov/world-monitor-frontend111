import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Compass, MapPin, Navigation, Route } from 'lucide-react';
import { getVesselColor, isValidHeading } from '../../config/services';
import { useTranslation } from '../../i18n/useTranslation';
import { fetchVesselDetails } from '../../services/vesselsApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { FeatureTrackInfo, VesselCategory } from '../../types/vessels';
import { cn, formatCoords, formatDateTime, formatShortDateTime, formatShortTime } from '../../utils/format';

interface VesselDetailProps {
  mmsi: number;
  track?: FeatureTrackInfo | null;
  trackLoading?: boolean;
}

export function VesselDetail({ mmsi, track, trackLoading }: VesselDetailProps) {
  const { t, language } = useTranslation();
  const flyTo = useMonitorStore((s) => s.flyTo);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const trackRange = useMonitorStore((s) => s.vesselTrackRangeHours);
  const setTrackRange = useMonitorStore((s) => s.setVesselTrackRangeHours);
  const showVesselTrack = useMonitorStore((s) => s.showVesselTrack);
  const setShowVesselTrack = useMonitorStore((s) => s.setShowVesselTrack);

  const detailQuery = useQuery({
    queryKey: ['vessels', 'detail', mmsi],
    queryFn: ({ signal }) => fetchVesselDetails(mmsi, signal),
  });

  const speedData = useMemo(() => {
    if (!track) return [];
    const { times, speedsKnots } = track.properties;
    return times.map((time, idx) => ({
      time: trackRange >= 72 ? formatShortDateTime(time) : formatShortTime(time),
      speed: speedsKnots[idx] ?? null,
    }));
  }, [track, trackRange]);

  if (detailQuery.isLoading) {
    return <div className="py-12 text-center text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>;
  }
  if (detailQuery.isError || !detailQuery.data) {
    return <div className="py-12 text-center text-xs text-rose-400">{t.drawer.error}</div>;
  }

  const v = detailQuery.data;
  const pos = v.lastPosition;
  const color = getVesselColor(v.category);
  const navLabel = pos?.navStatus !== null && pos?.navStatus !== undefined ? t.navStatuses[pos.navStatus] ?? `Code ${pos.navStatus}` : '—';

  const handleFitTrack = () => {
    const geom = track?.geometry as { type?: string; coordinates?: [number, number][] };
    if (geom?.type === 'LineString' && geom.coordinates?.length) {
      const mid = geom.coordinates[Math.floor(geom.coordinates.length / 2)];
      setActiveView('map');
      flyTo(mid[0], mid[1], 7);
    } else if (pos) {
      setActiveView('map');
      flyTo(pos.longitude, pos.latitude, 8);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: `${color}24`, color }}>
            {t.vesselCategories[v.category as VesselCategory] ?? v.category}
          </span>
          {v.callSign && (
            <span className="rounded-full border px-2 py-0.5 font-mono-data text-[10px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
              {v.callSign}
            </span>
          )}
        </div>
        <h2 className="text-base font-bold">{v.name || `MMSI ${v.mmsi}`}</h2>
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <Navigation className="h-3.5 w-3.5 text-sky-400" />
          <span>{v.destination || '—'}</span>
        </div>
      </div>

      <div className="flex gap-2">
        {pos && (
          <button
            type="button"
            onClick={() => {
              setActiveView('map');
              flyTo(pos.longitude, pos.latitude, 8);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-medium text-white hover:bg-sky-600 transition-colors cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5" />
            {t.drawer.flyTo}
          </button>
        )}
        <button type="button" onClick={handleFitTrack} className="wm-card inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium hover:border-sky-500/50 transition-colors cursor-pointer">
          <Compass className="h-3.5 w-3.5" />
          {t.drawer.fitTrack}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="wm-card rounded-lg p-2.5 text-center">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.drawer.speed}</div>
          <div className="mt-0.5 font-mono-data text-sm font-bold text-sky-400">
            {pos?.speedKnots !== null && pos?.speedKnots !== undefined ? `${pos.speedKnots.toFixed(1)}` : '—'}
          </div>
          <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.drawer.knots}</div>
        </div>
        <div className="wm-card rounded-lg p-2.5 text-center">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.drawer.course}</div>
          <div className="mt-0.5 font-mono-data text-sm font-bold">
            {pos?.course !== null && pos?.course !== undefined ? `${pos.course.toFixed(0)}°` : '—'}
          </div>
        </div>
        <div className="wm-card rounded-lg p-2.5 text-center">
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.drawer.heading}</div>
          <div className="mt-0.5 font-mono-data text-sm font-bold">
            {isValidHeading(pos?.heading) ? `${pos.heading}°` : '—'}
          </div>
        </div>
      </div>

      <div className="wm-card rounded-lg divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.mmsi}</span>
          <span className="font-mono-data">{v.mmsi}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.imo}</span>
          <span className="font-mono-data">{v.imo ?? '—'}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.navStatus}</span>
          <span className="text-right">{navLabel}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.coordinates}</span>
          <span className="font-mono-data">{formatCoords(pos?.latitude, pos?.longitude)}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.dimensions}</span>
          <span className="font-mono-data">{v.lengthMetres ?? '—'}m × {v.widthMetres ?? '—'}m ({v.draughtMetres ?? '—'}m)</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.eta}</span>
          <span className="font-mono-data text-[11px]">{formatDateTime(v.eta, language)}</span>
        </div>
        <div className="flex justify-between gap-2 px-3 py-2" style={{ borderColor: 'var(--border-subtle)' }}>
          <span style={{ color: 'var(--text-muted)' }}>{t.drawer.positionTime}</span>
          <span className="font-mono-data text-[11px]">{formatDateTime(pos?.time, language)}</span>
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <Route className="h-3.5 w-3.5" />
            <span>{t.drawer.trackTitle}</span>
          </div>
          <label className="flex items-center gap-1.5 text-[10px] cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <input type="checkbox" checked={showVesselTrack} onChange={(e) => setShowVesselTrack(e.target.checked)} className="accent-sky-500 cursor-pointer" />
            {t.drawer.showTrack}
          </label>
        </div>

        <div className="grid grid-cols-5 gap-1">
          {([2, 6, 24, 72, 168] as const).map((hr) => (
            <button
              key={hr}
              type="button"
              onClick={() => setTrackRange(hr)}
              className={cn(
                'rounded border py-1 font-mono-data text-[10px] font-medium transition-colors cursor-pointer',
                trackRange === hr ? 'border-sky-500 bg-sky-500/20 text-sky-400' : 'hover:opacity-90',
              )}
              style={trackRange !== hr ? { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' } : undefined}
            >
              {hr === 168 ? (language === 'az' ? '7g' : '7d') : `${hr}h`}
            </button>
          ))}
        </div>

        <div className="wm-card rounded-lg p-3">
          <div className="mb-2 text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>{t.drawer.speedProfile}</div>
          {trackLoading ? (
            <div className="h-44 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>
          ) : speedData.length > 0 ? (
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={speedData} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                  <defs>
                    <linearGradient id="vesselSpeedGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                  <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                  <Area type="monotone" dataKey="speed" stroke="#38bdf8" strokeWidth={2} fill="url(#vesselSpeedGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-32 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.noTrack}</div>
          )}
        </div>
      </div>

      <div className="text-[10px] text-center" style={{ color: 'var(--text-muted)' }}>
        Fintraffic / digitraffic.fi, CC BY 4.0
      </div>
    </div>
  );
}
