import { useState } from 'react';
import {
  AlertTriangle,
  CloudSun,
  Compass,
  Crosshair,
  Layers,
  MapPin,
  RotateCcw,
  Route,
  Search,
  Ship,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import {
  DISASTER_EVENT_META,
  getDisasterColor,
  getTemperatureColor,
  getVesselColor,
  getWeatherCodeInfo,
  REGION_PRESETS,
  VESSEL_CATEGORY_META,
} from '../../config/services';
import type { WeeklyTracksStatus } from '../../hooks/useWeeklyVesselTracks';
import { useTranslation } from '../../i18n/useTranslation';
import { MAX_BULK_TRACK_VESSELS } from '../../services/vesselsApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import {
  DISASTER_EVENT_TYPES,
  DISASTER_STATUSES,
  type DisasterEventType,
  type DisasterStatus,
  type GeoJsonFeatureCollectionResponse,
} from '../../types/disasters';
import {
  VESSEL_CATEGORIES,
  type FeatureCollectionMapVessel,
  type VesselCategory,
} from '../../types/vessels';
import type { WeatherLatestResponse } from '../../types/weather';
import { cn, formatRelativeTime } from '../../utils/format';
import { filterVesselFeatures } from '../../utils/vesselFilter';

type SidebarTab = 'layers' | 'disasters' | 'vessels' | 'weather';

interface SidebarProps {
  disastersData?: GeoJsonFeatureCollectionResponse;
  vesselsData?: FeatureCollectionMapVessel;
  weatherData?: WeatherLatestResponse;
  weeklyTracksStatus?: WeeklyTracksStatus;
}

export function Sidebar({ disastersData, vesselsData, weatherData, weeklyTracksStatus }: SidebarProps) {
  const { t, language } = useTranslation();
  const [tab, setTab] = useState<SidebarTab>('layers');

  const sidebarOpen = useMonitorStore((s) => s.sidebarOpen);
  const setSidebarOpen = useMonitorStore((s) => s.setSidebarOpen);
  const layers = useMonitorStore((s) => s.layers);
  const toggleLayer = useMonitorStore((s) => s.toggleLayer);
  const flyTo = useMonitorStore((s) => s.flyTo);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const setSelected = useMonitorStore((s) => s.setSelected);
  const mapInteractionMode = useMonitorStore((s) => s.mapInteractionMode);
  const setMapInteractionMode = useMonitorStore((s) => s.setMapInteractionMode);

  const disasterFilters = useMonitorStore((s) => s.disasterFilters);
  const updateDisasterFilters = useMonitorStore((s) => s.updateDisasterFilters);
  const resetDisasterFilters = useMonitorStore((s) => s.resetDisasterFilters);

  const vesselFilters = useMonitorStore((s) => s.vesselFilters);
  const updateVesselFilters = useMonitorStore((s) => s.updateVesselFilters);
  const resetVesselFilters = useMonitorStore((s) => s.resetVesselFilters);
  const showWeeklyTracks = useMonitorStore((s) => s.showWeeklyTracks);
  const toggleWeeklyTracks = useMonitorStore((s) => s.toggleWeeklyTracks);

  const weatherFilters = useMonitorStore((s) => s.weatherFilters);
  const updateWeatherFilters = useMonitorStore((s) => s.updateWeatherFilters);

  if (!sidebarOpen) return null;

  const toggleEventType = (et: DisasterEventType) => {
    const exists = disasterFilters.eventTypes.includes(et);
    updateDisasterFilters({
      eventTypes: exists
        ? disasterFilters.eventTypes.filter((x) => x !== et)
        : [...disasterFilters.eventTypes, et],
    });
  };

  const toggleVesselCategory = (cat: VesselCategory) => {
    const exists = vesselFilters.categories.includes(cat);
    updateVesselFilters({
      categories: exists
        ? vesselFilters.categories.filter((x) => x !== cat)
        : [...vesselFilters.categories, cat],
    });
  };

  const tabs: Array<{ id: SidebarTab; label: string; icon: typeof Layers }> = [
    { id: 'layers', label: t.sidebar.layers, icon: Layers },
    { id: 'disasters', label: t.sidebar.disasters, icon: AlertTriangle },
    { id: 'vessels', label: t.sidebar.vessels, icon: Ship },
    { id: 'weather', label: t.sidebar.weather, icon: CloudSun },
  ];

  const filteredVessels = filterVesselFeatures(vesselsData?.features ?? [], vesselFilters);

  const disasterFeatures = disastersData?.features ?? [];
  const weatherStations = weatherData?.data ?? [];

  return (
    <aside
      className="wm-panel absolute inset-y-0 left-0 z-20 flex w-[310px] max-w-[90vw] flex-col border-r lg:relative lg:w-[320px] shrink-0"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div
        className="flex items-center justify-between border-b px-3 py-2 lg:hidden"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
          {t.sidebar.layers}
        </span>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded p-1 hover:bg-white/10"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="grid grid-cols-4 border-b p-1 gap-0.5 shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium transition-colors cursor-pointer',
                active ? 'bg-sky-500/15 text-sky-400' : 'hover:opacity-90',
              )}
              style={!active ? { color: 'var(--text-muted)' } : undefined}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate max-w-full px-0.5">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {tab === 'layers' && (
          <>
            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {t.sidebar.layers}
              </div>

              <button
                type="button"
                onClick={() => toggleLayer('disasters')}
                className={cn(
                  'wm-card flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer',
                  layers.disasters && 'border-red-500/40 bg-red-500/5',
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-red-500/15 text-red-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-xs font-medium">{t.sidebar.disastersLayer}</div>
                    <div className="text-[10px] font-mono-data" style={{ color: 'var(--text-muted)' }}>
                      {disasterFeatures.length} · 192.168.1.69:8082
                    </div>
                  </div>
                </div>
                <span
                  className={cn(
                    'h-4 w-7 rounded-full p-0.5 transition-colors flex items-center',
                    layers.disasters ? 'bg-red-500 justify-end' : 'bg-slate-600/40 justify-start',
                  )}
                >
                  <span className="h-3 w-3 rounded-full bg-white shadow" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleLayer('vessels')}
                className={cn(
                  'wm-card flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer',
                  layers.vessels && 'border-sky-500/40 bg-sky-500/5',
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-sky-500/15 text-sky-400">
                    <Ship className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-xs font-medium">{t.sidebar.vesselsLayer}</div>
                    <div className="text-[10px] font-mono-data" style={{ color: 'var(--text-muted)' }}>
                      {filteredVessels.length} · 192.168.1.45:8081
                    </div>
                  </div>
                </div>
                <span
                  className={cn(
                    'h-4 w-7 rounded-full p-0.5 transition-colors flex items-center',
                    layers.vessels ? 'bg-sky-500 justify-end' : 'bg-slate-600/40 justify-start',
                  )}
                >
                  <span className="h-3 w-3 rounded-full bg-white shadow" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => toggleLayer('weather')}
                className={cn(
                  'wm-card flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer',
                  layers.weather && 'border-emerald-500/40 bg-emerald-500/5',
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-400">
                    <CloudSun className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="text-xs font-medium">{t.sidebar.weatherLayer}</div>
                    <div className="text-[10px] font-mono-data" style={{ color: 'var(--text-muted)' }}>
                      {weatherStations.length} · 192.168.1.44:8080
                    </div>
                  </div>
                </div>
                <span
                  className={cn(
                    'h-4 w-7 rounded-full p-0.5 transition-colors flex items-center',
                    layers.weather ? 'bg-emerald-500 justify-end' : 'bg-slate-600/40 justify-start',
                  )}
                >
                  <span className="h-3 w-3 rounded-full bg-white shadow" />
                </span>
              </button>
            </div>

            <div className="wm-card rounded-lg p-3 space-y-1.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-xs font-medium">{t.sidebar.syncBbox}</span>
                <input
                  type="checkbox"
                  checked={layers.syncBbox}
                  onChange={() => toggleLayer('syncBbox')}
                  className="h-3.5 w-3.5 accent-sky-500 cursor-pointer"
                />
              </label>
              <p className="text-[10px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {t.sidebar.syncBboxHint}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveView('map');
                setMapInteractionMode(
                  mapInteractionMode === 'inspect-weather' ? 'normal' : 'inspect-weather',
                );
              }}
              className={cn(
                'wm-card flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                mapInteractionMode === 'inspect-weather' &&
                  'border-emerald-400 bg-emerald-500/15 text-emerald-400',
              )}
            >
              <Thermometer className="h-3.5 w-3.5" />
              <span>
                {mapInteractionMode === 'inspect-weather'
                  ? t.weather.inspectingPoint
                  : t.weather.inspectPoint}
              </span>
            </button>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                <Compass className="h-3 w-3" />
                <span>{t.sidebar.regions}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {REGION_PRESETS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setActiveView('map');
                      flyTo(r.center[0], r.center[1], r.zoom);
                    }}
                    className="wm-card rounded-lg px-2.5 py-2 text-[11px] font-medium text-left hover:border-sky-500/50 transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <MapPin className="h-3 w-3 text-sky-400 shrink-0" />
                    <span className="truncate">{t.sidebar.regionNames[r.id]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {t.sidebar.disastersLayer} ({Math.min(disasterFeatures.length, 6)})
              </div>
              <div className="space-y-1.5">
                {disasterFeatures.slice(0, 6).map((f) => {
                  const p = f.properties;
                  const [lon, lat] = f.geometry.coordinates;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        setSelected({ type: 'disaster', id: p.id });
                        setActiveView('map');
                        flyTo(lon, lat, 5);
                      }}
                      className="wm-card flex w-full items-start gap-2 rounded-lg p-2 text-left hover:border-sky-500/40 transition-colors cursor-pointer"
                    >
                      <span
                        className="mt-1 h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: getDisasterColor(p.eventType) }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-medium truncate">{p.title}</div>
                        <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          <span>{formatRelativeTime(p.occurredAt, language)}</span>
                          {p.magnitude !== null && p.magnitude !== undefined && (
                            <span className="font-mono-data font-semibold" style={{ color: getDisasterColor(p.eventType) }}>
                              {p.magnitude} {p.magnitudeUnit ?? ''}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
                {disasterFeatures.length === 0 && (
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t.empty.noDisasters}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {tab === 'disasters' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {t.sidebar.disastersLayer}
              </span>
              <button
                type="button"
                onClick={resetDisasterFilters}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-sky-400 hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {t.controls.reset}
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={disasterFilters.q}
                onChange={(e) => updateDisasterFilters({ q: e.target.value })}
                placeholder={t.disasterFilters.searchPlaceholder}
                className="wm-input w-full py-1.5 pl-8 pr-2.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {t.disasterFilters.status}
                </label>
                <select
                  value={disasterFilters.status}
                  onChange={(e) =>
                    updateDisasterFilters({ status: e.target.value as DisasterStatus | '' })
                  }
                  className="wm-input w-full px-2 py-1.5"
                >
                  <option value="">{t.disasterFilters.allStatuses}</option>
                  {DISASTER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {t.statuses[st]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {t.disasterFilters.source}
                </label>
                <select
                  value={disasterFilters.source}
                  onChange={(e) => updateDisasterFilters({ source: e.target.value })}
                  className="wm-input w-full px-2 py-1.5"
                >
                  <option value="">{t.disasterFilters.allSources}</option>
                  <option value="USGS">USGS</option>
                  <option value="NASA_EONET">NASA EONET</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.disasterFilters.severity}
              </label>
              <select
                value={disasterFilters.severity}
                onChange={(e) => updateDisasterFilters({ severity: e.target.value })}
                className="wm-input w-full px-2 py-1.5"
              >
                <option value="">{t.disasterFilters.allSeverities}</option>
                <option value="LOW">LOW</option>
                <option value="MODERATE">MODERATE</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.disasterFilters.magnitudeRange}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  step="0.1"
                  placeholder={t.disasterFilters.minMag}
                  value={disasterFilters.minMagnitude}
                  onChange={(e) => updateDisasterFilters({ minMagnitude: e.target.value })}
                  className="wm-input w-full px-2 py-1.5 font-mono-data"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder={t.disasterFilters.maxMag}
                  value={disasterFilters.maxMagnitude}
                  onChange={(e) => updateDisasterFilters({ maxMagnitude: e.target.value })}
                  className="wm-input w-full px-2 py-1.5 font-mono-data"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {t.disasterFilters.eventTypes}
                </label>
                {disasterFilters.eventTypes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateDisasterFilters({ eventTypes: [] })}
                    className="text-[10px] text-sky-400 hover:underline cursor-pointer"
                  >
                    {t.disasterFilters.allTypes}
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DISASTER_EVENT_TYPES.map((et) => {
                  const selected = disasterFilters.eventTypes.includes(et);
                  const meta = DISASTER_EVENT_META[et];
                  return (
                    <button
                      key={et}
                      type="button"
                      onClick={() => toggleEventType(et)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all cursor-pointer',
                        selected ? 'border-current shadow-xs' : 'opacity-75 hover:opacity-100',
                      )}
                      style={{
                        borderColor: selected ? meta.color : 'var(--border-subtle)',
                        backgroundColor: selected ? meta.bg : 'var(--bg-input)',
                        color: selected ? meta.color : 'var(--text-secondary)',
                      }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                      {t.eventTypes[et]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.disasterFilters.dateRange}
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                <input
                  type="datetime-local"
                  value={disasterFilters.from}
                  onChange={(e) => updateDisasterFilters({ from: e.target.value })}
                  className="wm-input w-full px-2 py-1.5 font-mono-data"
                  title={t.disasterFilters.from}
                />
                <input
                  type="datetime-local"
                  value={disasterFilters.to}
                  onChange={(e) => updateDisasterFilters({ to: e.target.value })}
                  className="wm-input w-full px-2 py-1.5 font-mono-data"
                  title={t.disasterFilters.to}
                />
              </div>
            </div>

            <div className="wm-card rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {t.disasterFilters.radiusSearch}
                </span>
                {(disasterFilters.lat || disasterFilters.lon || disasterFilters.radiusKm) && (
                  <button
                    type="button"
                    onClick={() => updateDisasterFilters({ lat: '', lon: '', radiusKm: '' })}
                    className="text-[10px] text-rose-400 hover:underline cursor-pointer"
                  >
                    {t.disasterFilters.clearRadius}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  type="number"
                  step="0.01"
                  placeholder="Lat"
                  value={disasterFilters.lat}
                  onChange={(e) => updateDisasterFilters({ lat: e.target.value })}
                  className="wm-input w-full px-1.5 py-1 font-mono-data text-[11px]"
                />
                <input
                  type="number"
                  step="0.01"
                  placeholder="Lon"
                  value={disasterFilters.lon}
                  onChange={(e) => updateDisasterFilters({ lon: e.target.value })}
                  className="wm-input w-full px-1.5 py-1 font-mono-data text-[11px]"
                />
                <input
                  type="number"
                  step="10"
                  placeholder="km"
                  value={disasterFilters.radiusKm}
                  onChange={(e) => updateDisasterFilters({ radiusKm: e.target.value })}
                  className="wm-input w-full px-1.5 py-1 font-mono-data text-[11px]"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveView('map');
                  setMapInteractionMode(
                    mapInteractionMode === 'pick-radius' ? 'normal' : 'pick-radius',
                  );
                }}
                className={cn(
                  'flex w-full items-center justify-center gap-1.5 rounded-md border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer',
                  mapInteractionMode === 'pick-radius'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-400'
                    : 'hover:border-sky-500/50',
                )}
                style={
                  mapInteractionMode !== 'pick-radius'
                    ? { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }
                    : undefined
                }
              >
                <Crosshair className="h-3.5 w-3.5" />
                {mapInteractionMode === 'pick-radius'
                  ? t.disasterFilters.pickingActive
                  : t.disasterFilters.pickOnMap}
              </button>
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.disasterFilters.limit}
              </label>
              <input
                type="number"
                min={1}
                placeholder="—"
                value={disasterFilters.limit}
                onChange={(e) => updateDisasterFilters({ limit: e.target.value })}
                className="wm-input w-full px-2 py-1.5 font-mono-data"
              />
            </div>
          </div>
        )}

        {tab === 'vessels' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {t.sidebar.vesselsLayer}
              </span>
              <button
                type="button"
                onClick={resetVesselFilters}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-sky-400 hover:underline cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                {t.controls.reset}
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={vesselFilters.search}
                onChange={(e) => updateVesselFilters({ search: e.target.value })}
                placeholder={t.vesselFilters.searchPlaceholder}
                className="wm-input w-full py-1.5 pl-8 pr-2.5"
              />
            </div>

            <button
              type="button"
              onClick={() => updateVesselFilters({ movingOnly: !vesselFilters.movingOnly })}
              className={cn(
                'wm-card flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer',
                vesselFilters.movingOnly && 'border-emerald-500/40 bg-emerald-500/10',
              )}
            >
              <span className="text-[11px] font-medium" style={{ color: vesselFilters.movingOnly ? '#34d399' : 'var(--text-secondary)' }}>
                {t.vesselFilters.movingOnly}
              </span>
              <span
                className={cn(
                  'h-4 w-7 shrink-0 rounded-full p-0.5 transition-colors flex items-center',
                  vesselFilters.movingOnly ? 'bg-emerald-500 justify-end' : 'bg-slate-600/40 justify-start',
                )}
              >
                <span className="h-3 w-3 rounded-full bg-white shadow" />
              </span>
            </button>

            <button
              type="button"
              onClick={toggleWeeklyTracks}
              className={cn(
                'wm-card flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left transition-colors cursor-pointer',
                showWeeklyTracks && 'border-sky-500/40 bg-sky-500/10',
              )}
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Route
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: showWeeklyTracks ? '#38bdf8' : 'var(--text-muted)' }}
                  />
                  <span
                    className="text-[11px] font-medium truncate"
                    style={{ color: showWeeklyTracks ? '#38bdf8' : 'var(--text-secondary)' }}
                  >
                    {t.vesselFilters.weeklyTracks}
                  </span>
                </div>
                <div className="text-[10px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                  {!showWeeklyTracks
                    ? t.vesselFilters.weeklyTracksHint
                    : weeklyTracksStatus?.isLoading
                      ? `${t.vesselFilters.weeklyTracksLoading}: ${weeklyTracksStatus.loadedCount} / ${weeklyTracksStatus.totalCount}`
                      : `${weeklyTracksStatus?.activeTrackCount ?? 0} ${t.vesselFilters.weeklyTracksLoaded}${
                          (weeklyTracksStatus?.totalFiltered ?? 0) > MAX_BULK_TRACK_VESSELS
                            ? ` · ${t.vesselFilters.weeklyTracksCapped}`
                            : ''
                        }`}
                </div>
              </div>
              <span
                className={cn(
                  'h-4 w-7 shrink-0 rounded-full p-0.5 transition-colors flex items-center',
                  showWeeklyTracks ? 'bg-sky-500 justify-end' : 'bg-slate-600/40 justify-start',
                )}
              >
                <span className="h-3 w-3 rounded-full bg-white shadow" />
              </span>
            </button>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.vesselFilters.maxAge}
              </label>
              <div className="grid grid-cols-5 gap-1">
                {[
                  { val: 15, label: '15m' },
                  { val: 60, label: '1h' },
                  { val: 360, label: '6h' },
                  { val: 1440, label: '24h' },
                  { val: 10080, label: '7d' },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => updateVesselFilters({ maxAgeMinutes: opt.val })}
                    className={cn(
                      'rounded border py-1 text-[10px] font-mono-data font-medium transition-colors cursor-pointer',
                      vesselFilters.maxAgeMinutes === opt.val
                        ? 'border-sky-500 bg-sky-500/20 text-sky-400'
                        : 'hover:opacity-90',
                    )}
                    style={
                      vesselFilters.maxAgeMinutes !== opt.val
                        ? { borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }
                        : undefined
                    }
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={10080}
                value={vesselFilters.maxAgeMinutes}
                onChange={(e) =>
                  updateVesselFilters({
                    maxAgeMinutes: Math.max(1, Math.min(10080, Number(e.target.value) || 60)),
                  })
                }
                className="wm-input w-full px-2 py-1 font-mono-data text-[11px]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.vesselFilters.categories}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {VESSEL_CATEGORIES.map((cat) => {
                  const selected = vesselFilters.categories.includes(cat);
                  const meta = VESSEL_CATEGORY_META[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleVesselCategory(cat)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-all cursor-pointer',
                        selected ? '' : 'opacity-75 hover:opacity-100',
                      )}
                      style={{
                        borderColor: selected ? meta.color : 'var(--border-subtle)',
                        backgroundColor: selected ? meta.bg : 'var(--bg-input)',
                        color: selected ? meta.color : 'var(--text-secondary)',
                      }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                      {t.vesselCategories[cat]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {t.sidebar.vessels} ({filteredVessels.length})
              </div>
              <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-0.5">
                {filteredVessels.map((f) => {
                  const p = f.properties;
                  const [lon, lat] = f.geometry.coordinates as [number, number];
                  return (
                    <button
                      key={p.mmsi}
                      type="button"
                      onClick={() => {
                        setSelected({ type: 'vessel', mmsi: p.mmsi });
                        setActiveView('map');
                        flyTo(lon, lat, 7);
                      }}
                      className="wm-card flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:border-sky-500/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: getVesselColor(p.category) }}
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium truncate">
                            {p.name || `MMSI ${p.mmsi}`}
                          </div>
                          <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                            {p.destination || '—'} · <span className="font-mono-data">{p.mmsi}</span>
                          </div>
                        </div>
                      </div>
                      <span className="font-mono-data text-[10px] font-semibold text-sky-400 shrink-0 ml-2">
                        {p.speedKnots !== null && p.speedKnots !== undefined
                          ? `${p.speedKnots.toFixed(1)} kn`
                          : '—'}
                      </span>
                    </button>
                  );
                })}
                {filteredVessels.length === 0 && (
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {t.empty.noVessels}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'weather' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                {t.weather.stationsTitle}
              </span>
              {weatherData?.meta?.stale && (
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-amber-400">
                  {t.weather.staleBadge}
                </span>
              )}
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                {t.weather.countryFilter}
              </label>
              <input
                type="text"
                maxLength={2}
                value={weatherFilters.country}
                onChange={(e) => updateWeatherFilters({ country: e.target.value.toUpperCase() })}
                placeholder={t.weather.countryPlaceholder}
                className="wm-input w-full px-2.5 py-1.5 font-mono-data uppercase"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                setActiveView('map');
                setMapInteractionMode(
                  mapInteractionMode === 'inspect-weather' ? 'normal' : 'inspect-weather',
                );
              }}
              className={cn(
                'wm-card flex w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-medium transition-colors cursor-pointer',
                mapInteractionMode === 'inspect-weather' &&
                  'border-emerald-400 bg-emerald-500/15 text-emerald-400',
              )}
            >
              <Thermometer className="h-3.5 w-3.5" />
              {mapInteractionMode === 'inspect-weather'
                ? t.weather.inspectingPoint
                : t.weather.inspectPoint}
            </button>

            <div className="space-y-1.5">
              {weatherStations.map((st) => {
                const wc = getWeatherCodeInfo(st.weather_code);
                const tempColor = getTemperatureColor(st.temperature_c);
                return (
                  <button
                    key={st.location_id}
                    type="button"
                    onClick={() => {
                      setSelected({ type: 'weather', locationId: st.location_id });
                      setActiveView('map');
                      flyTo(st.longitude, st.latitude, 6);
                    }}
                    className="wm-card flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:border-emerald-500/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-sm shrink-0">{wc.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium truncate">
                          {st.city}{' '}
                          <span className="text-[9px] font-mono-data" style={{ color: 'var(--text-muted)' }}>
                            {st.country_code}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          <Wind className="h-2.5 w-2.5" />
                          <span className="font-mono-data">
                            {st.wind_speed_kmh !== null && st.wind_speed_kmh !== undefined
                              ? `${st.wind_speed_kmh.toFixed(1)} ${t.weather.units.kmh}`
                              : '—'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <span className="font-mono-data text-xs font-bold shrink-0" style={{ color: tempColor }}>
                      {st.temperature_c !== null && st.temperature_c !== undefined
                        ? `${st.temperature_c > 0 ? '+' : ''}${st.temperature_c.toFixed(1)}°`
                        : '—'}
                    </span>
                  </button>
                );
              })}
              {weatherStations.length === 0 && (
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {t.empty.noWeather}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
