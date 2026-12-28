import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Edit3, Globe2, MapPin, Plus, Power, Search, Sparkles, Wind, X } from 'lucide-react';
import { getTemperatureColor, getWeatherCodeInfo } from '../../config/services';
import { useTranslation } from '../../i18n/useTranslation';
import {
  addWeatherGlobalPreset,
  createWeatherLocation,
  fetchWeatherItems,
  fetchWeatherLocations,
  searchWeatherLocations,
  setWeatherLocationEnabled,
  updateWeatherLocation,
} from '../../services/weatherApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { ManagedWeatherLocation, WeatherLatestItemDto } from '../../types/weather';
import { cn, formatCoords, formatDateTime } from '../../utils/format';

interface WeatherViewProps {
  latestMap: Map<number, WeatherLatestItemDto>;
}

export function WeatherView({ latestMap }: WeatherViewProps) {
  const { t, language } = useTranslation();
  const queryClient = useQueryClient();
  const setSelected = useMonitorStore((s) => s.setSelected);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const flyTo = useMonitorStore((s) => s.flyTo);

  const [subTab, setSubTab] = useState<'locations' | 'observations'>('locations');
  const [locCountry, setLocCountry] = useState('');
  const [locEnabledFilter, setLocEnabledFilter] = useState<'all' | 'true' | 'false'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [presetMsg, setPresetMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<ManagedWeatherLocation | null>(null);

  const [obsCountry, setObsCountry] = useState('');
  const [obsSource, setObsSource] = useState('');
  const [obsNear, setObsNear] = useState('');
  const [obsRadius, setObsRadius] = useState('');
  const [obsFrom, setObsFrom] = useState('');
  const [obsTo, setObsTo] = useState('');
  const [obsCursor, setObsCursor] = useState<string | undefined>(undefined);

  const locationsQuery = useQuery({
    queryKey: ['weather', 'locations', locCountry, locEnabledFilter],
    queryFn: ({ signal }) =>
      fetchWeatherLocations(
        {
          country: locCountry.trim() || undefined,
          enabled: locEnabledFilter === 'all' ? undefined : locEnabledFilter === 'true',
        },
        signal,
      ),
  });

  const searchQuery = useQuery({
    queryKey: ['weather', 'search', submittedSearch],
    queryFn: ({ signal }) => searchWeatherLocations({ name: submittedSearch, limit: 12 }, signal),
    enabled: submittedSearch.trim().length > 0,
  });

  const observationsQuery = useQuery({
    queryKey: ['weather', 'items', obsCountry, obsSource, obsNear, obsRadius, obsFrom, obsTo, obsCursor],
    queryFn: ({ signal }) =>
      fetchWeatherItems(
        {
          country: obsCountry.trim() || undefined,
          source: obsSource.trim() || undefined,
          near: obsNear.trim() || undefined,
          radius_km: obsRadius ? Number(obsRadius) : undefined,
          from: obsFrom ? new Date(obsFrom).toISOString() : undefined,
          to: obsTo ? new Date(obsTo).toISOString() : undefined,
          cursor: obsCursor,
          limit: 25,
        },
        signal,
      ),
    enabled: subTab === 'observations',
  });

  const createMutation = useMutation({
    mutationFn: createWeatherLocation,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['weather'] }),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) => setWeatherLocationEnabled(id, enabled),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['weather'] }),
  });

  const updateMutation = useMutation({
    mutationFn: (loc: ManagedWeatherLocation) =>
      updateWeatherLocation(loc.id, {
        city: loc.city,
        country_code: loc.country_code,
        latitude: loc.latitude,
        longitude: loc.longitude,
        enabled: loc.enabled,
      }),
    onSuccess: () => {
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ['weather'] });
    },
  });

  const presetMutation = useMutation({
    mutationFn: addWeatherGlobalPreset,
    onSuccess: (res) => {
      const added = res.added ?? Object.values(res)[0] ?? 0;
      setPresetMsg(`+${added} ${t.weather.presetAdded}`);
      void queryClient.invalidateQueries({ queryKey: ['weather'] });
      window.setTimeout(() => setPresetMsg(null), 4000);
    },
  });

  const trackedSet = new Set(
    (locationsQuery.data ?? []).map((l) => `${l.city.toLowerCase()}|${l.country_code.toUpperCase()}`),
  );

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">{t.weather.viewTitle}</h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.weather.viewSubtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border p-0.5" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-subtle)' }}>
            <button type="button" onClick={() => setSubTab('locations')} className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer', subTab === 'locations' ? 'bg-emerald-500/20 text-emerald-400' : '')} style={subTab !== 'locations' ? { color: 'var(--text-secondary)' } : undefined}>
              {t.weather.tabLocations}
            </button>
            <button type="button" onClick={() => setSubTab('observations')} className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer', subTab === 'observations' ? 'bg-emerald-500/20 text-emerald-400' : '')} style={subTab !== 'observations' ? { color: 'var(--text-secondary)' } : undefined}>
              {t.weather.tabObservations}
            </button>
          </div>
        </div>
      </div>

      {subTab === 'locations' && (
        <div className="space-y-4">
          <div className="wm-card rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmittedSearch(searchTerm.trim());
                }}
                className="flex flex-1 min-w-[240px] gap-2"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'var(--text-muted)' }} />
                  <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder={t.weather.searchCityPlaceholder} className="wm-input w-full py-2 pl-8 pr-3" />
                </div>
                <button type="submit" className="rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-600 transition-colors cursor-pointer">
                  {t.weather.searchCityBtn}
                </button>
              </form>

              <button type="button" disabled={presetMutation.isPending} onClick={() => presetMutation.mutate()} className="wm-card inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20 transition-colors cursor-pointer">
                <Sparkles className="h-3.5 w-3.5" />
                {t.weather.addPreset24}
              </button>
              {presetMsg && (
                <span className="inline-flex items-center rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-400">{presetMsg}</span>
              )}
            </div>

            {submittedSearch && (
              <div className="space-y-2 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  <span>"{submittedSearch}" ({searchQuery.data?.data.length ?? 0})</span>
                  <button type="button" onClick={() => { setSubmittedSearch(''); setSearchTerm(''); }} className="text-sky-400 hover:underline cursor-pointer">
                    {t.controls.close}
                  </button>
                </div>
                {searchQuery.isLoading ? (
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>
                ) : searchQuery.data && searchQuery.data.data.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {searchQuery.data.data.map((res) => {
                      const exists = trackedSet.has(`${res.city.toLowerCase()}|${res.country_code.toUpperCase()}`);
                      return (
                        <div key={res.geonames_id} className="wm-card flex items-center justify-between gap-2 rounded-lg p-2.5 text-xs">
                          <div className="min-w-0">
                            <div className="font-medium truncate">
                              {res.city} <span className="font-mono-data text-[10px]" style={{ color: 'var(--text-muted)' }}>{res.country_code}</span>
                            </div>
                            <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                              {[res.admin1, res.country].filter(Boolean).join(', ')}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={exists || createMutation.isPending}
                            onClick={() =>
                              createMutation.mutate({
                                city: res.city,
                                country_code: res.country_code,
                                latitude: res.latitude,
                                longitude: res.longitude,
                                enabled: true,
                              })
                            }
                            className={cn(
                              'inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold cursor-pointer',
                              exists ? 'bg-emerald-500/15 text-emerald-400' : 'bg-sky-500 text-white hover:bg-sky-600',
                            )}
                          >
                            {exists ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                            {exists ? t.weather.alreadyTracked : t.weather.addCity}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.weather.noSearchResults}</div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input type="text" maxLength={2} value={locCountry} onChange={(e) => setLocCountry(e.target.value.toUpperCase())} placeholder={t.weather.countryPlaceholder} className="wm-input w-36 px-2.5 py-1.5 font-mono-data uppercase" />
            <select value={locEnabledFilter} onChange={(e) => setLocEnabledFilter(e.target.value as 'all' | 'true' | 'false')} className="wm-input px-2.5 py-1.5">
              <option value="all">{t.weather.allStates}</option>
              <option value="true">{t.weather.onlyEnabled}</option>
              <option value="false">{t.weather.onlyDisabled}</option>
            </select>
            <span className="text-xs font-mono-data" style={{ color: 'var(--text-muted)' }}>
              {locationsQuery.data?.length ?? 0} {t.weather.trackedStations.toLowerCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {(locationsQuery.data ?? []).map((loc) => {
              const latest = latestMap.get(loc.id);
              const wc = getWeatherCodeInfo(latest?.weather_code);
              const tempColor = getTemperatureColor(latest?.temperature_c);
              return (
                <div key={loc.id} className={cn('wm-card rounded-xl p-3.5 space-y-2.5 transition-colors', !loc.enabled && 'opacity-65')}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-base">{wc.emoji}</span>
                        <span className="font-semibold text-sm truncate">{loc.city}</span>
                        <span className="rounded border px-1.5 py-0.5 font-mono-data text-[9px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>{loc.country_code}</span>
                      </div>
                      <div className="mt-0.5 font-mono-data text-[10px]" style={{ color: 'var(--text-muted)' }}>{formatCoords(loc.latitude, loc.longitude)}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono-data text-lg font-bold leading-none" style={{ color: tempColor }}>
                        {latest?.temperature_c !== null && latest?.temperature_c !== undefined ? `${latest.temperature_c > 0 ? '+' : ''}${latest.temperature_c.toFixed(1)}°` : '—'}
                      </div>
                      <div className="mt-1 flex items-center justify-end gap-1 font-mono-data text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                        <Wind className="h-3 w-3 text-sky-400" />
                        {latest?.wind_speed_kmh?.toFixed(1) ?? '—'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-1.5 pt-1 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', loc.enabled ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-500/15 text-slate-400')}>
                      {loc.enabled ? t.weather.enabled : t.weather.disabled}
                    </span>

                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => setSelected({ type: 'weather', locationId: loc.id })} className="wm-card rounded px-2 py-1 text-[10px] font-medium hover:border-sky-500/50 cursor-pointer">
                        {t.table.inspect}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelected({ type: 'weather', locationId: loc.id });
                          setActiveView('map');
                          flyTo(loc.longitude, loc.latitude, 7);
                        }}
                        className="rounded bg-sky-500/15 p-1 text-sky-400 hover:bg-sky-500/25 cursor-pointer"
                        title={t.drawer.flyTo}
                      >
                        <MapPin className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => setEditing({ ...loc })} className="wm-card rounded p-1 hover:border-sky-500/50 cursor-pointer" title={t.weather.editLocation}>
                        <Edit3 className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => toggleMutation.mutate({ id: loc.id, enabled: !loc.enabled })} className={cn('wm-card rounded p-1 cursor-pointer', loc.enabled ? 'text-emerald-400' : 'text-slate-400')} title={loc.enabled ? t.weather.disable : t.weather.enable}>
                        <Power className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'observations' && (
        <div className="space-y-4">
          <div className="wm-card rounded-xl p-3 flex flex-wrap gap-2 items-center">
            <input type="text" maxLength={2} value={obsCountry} onChange={(e) => { setObsCountry(e.target.value.toUpperCase()); setObsCursor(undefined); }} placeholder={t.weather.countryCode} className="wm-input w-24 px-2 py-1.5 font-mono-data uppercase" />
            <input type="text" value={obsSource} onChange={(e) => { setObsSource(e.target.value); setObsCursor(undefined); }} placeholder={t.weather.sourcePlaceholder} className="wm-input w-40 px-2 py-1.5" />
            <input type="text" value={obsNear} onChange={(e) => { setObsNear(e.target.value); setObsCursor(undefined); }} placeholder={t.weather.nearPlaceholder} className="wm-input w-32 px-2 py-1.5 font-mono-data" />
            <input type="number" value={obsRadius} onChange={(e) => { setObsRadius(e.target.value); setObsCursor(undefined); }} placeholder="km" className="wm-input w-20 px-2 py-1.5 font-mono-data" />
            <input type="datetime-local" value={obsFrom} onChange={(e) => { setObsFrom(e.target.value); setObsCursor(undefined); }} className="wm-input px-2 py-1.5 font-mono-data" />
            <input type="datetime-local" value={obsTo} onChange={(e) => { setObsTo(e.target.value); setObsCursor(undefined); }} className="wm-input px-2 py-1.5 font-mono-data" />
            {observationsQuery.data?.meta?.stale && (
              <span className="rounded bg-amber-500/20 px-2 py-1 text-[10px] font-semibold text-amber-400">{t.weather.staleBadge}</span>
            )}
          </div>

          <div className="wm-card rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-[10px] font-semibold uppercase tracking-wider" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)', backgroundColor: 'var(--bg-input)' }}>
                    <th className="px-3 py-2.5">ID</th>
                    <th className="px-3 py-2.5">{t.weather.countryCode}</th>
                    <th className="px-3 py-2.5">{t.drawer.coordinates}</th>
                    <th className="px-3 py-2.5">{t.weather.temp}</th>
                    <th className="px-3 py-2.5">{t.weather.wind}</th>
                    <th className="px-3 py-2.5">{t.drawer.source}</th>
                    <th className="px-3 py-2.5">{t.drawer.occurredAt}</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {observationsQuery.isLoading ? (
                    <tr><td colSpan={7} className="py-10 text-center" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</td></tr>
                  ) : (observationsQuery.data?.data ?? []).length === 0 ? (
                    <tr><td colSpan={7} className="py-10 text-center" style={{ color: 'var(--text-muted)' }}>{t.weather.noObservations}</td></tr>
                  ) : (
                    observationsQuery.data!.data.map((obs) => (
                      <tr key={obs.id} className="hover:bg-emerald-500/5" style={{ borderColor: 'var(--border-subtle)' }}>
                        <td className="px-3 py-2 font-mono-data text-[11px]">{obs.id}</td>
                        <td className="px-3 py-2 font-mono-data">{obs.country_code || '—'}</td>
                        <td className="px-3 py-2 font-mono-data text-[11px]" style={{ color: 'var(--text-secondary)' }}>{formatCoords(obs.latitude, obs.longitude)}</td>
                        <td className="px-3 py-2 font-mono-data font-bold" style={{ color: getTemperatureColor(obs.temperature_c) }}>
                          {obs.temperature_c !== null && obs.temperature_c !== undefined ? `${obs.temperature_c.toFixed(1)}°C` : '—'}
                        </td>
                        <td className="px-3 py-2 font-mono-data">
                          {obs.wind_speed_kmh !== null && obs.wind_speed_kmh !== undefined ? `${obs.wind_speed_kmh.toFixed(1)} ${t.weather.units.kmh}` : '—'}
                        </td>
                        <td className="px-3 py-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>{obs.source}</td>
                        <td className="px-3 py-2 font-mono-data text-[11px]" style={{ color: 'var(--text-secondary)' }}>{formatDateTime(obs.occurred_at, language)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t px-4 py-2.5 text-xs" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-input)' }}>
              <button type="button" disabled={!obsCursor} onClick={() => setObsCursor(undefined)} className="wm-card rounded px-2.5 py-1 text-[11px] disabled:opacity-40 cursor-pointer">
                {t.weather.resetCursor}
              </button>
              <button type="button" disabled={!observationsQuery.data?.page?.next_cursor} onClick={() => setObsCursor(observationsQuery.data?.page?.next_cursor ?? undefined)} className="rounded bg-emerald-500 px-3 py-1 text-[11px] font-medium text-white disabled:opacity-40 cursor-pointer">
                {t.weather.loadMore}
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="wm-panel w-full max-w-md rounded-2xl border p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Globe2 className="h-4 w-4 text-sky-400" />
                {t.weather.editLocation}
              </div>
              <button type="button" onClick={() => setEditing(null)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="col-span-2">
                <label className="mb-1 block text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.weather.city}</label>
                <input type="text" value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} className="wm-input w-full px-2.5 py-2" />
              </div>
              <div>
                <label className="mb-1 block text-[10px]" style={{ color: 'var(--text-muted)' }}>{t.weather.countryCode}</label>
                <input type="text" maxLength={2} value={editing.country_code} onChange={(e) => setEditing({ ...editing, country_code: e.target.value.toUpperCase() })} className="wm-input w-full px-2.5 py-2 font-mono-data uppercase" />
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input type="checkbox" checked={editing.enabled} onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })} className="accent-emerald-500" />
                  {t.weather.enabled}
                </label>
              </div>
              <div>
                <label className="mb-1 block text-[10px]" style={{ color: 'var(--text-muted)' }}>Lat</label>
                <input type="number" step="0.0001" value={editing.latitude} onChange={(e) => setEditing({ ...editing, latitude: Number(e.target.value) })} className="wm-input w-full px-2.5 py-2 font-mono-data" />
              </div>
              <div>
                <label className="mb-1 block text-[10px]" style={{ color: 'var(--text-muted)' }}>Lon</label>
                <input type="number" step="0.0001" value={editing.longitude} onChange={(e) => setEditing({ ...editing, longitude: Number(e.target.value) })} className="wm-input w-full px-2.5 py-2 font-mono-data" />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="wm-card rounded-lg px-3 py-1.5 text-xs cursor-pointer">{t.weather.cancel}</button>
              <button type="button" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate(editing)} className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-sky-600 cursor-pointer">
                {t.weather.saveLocation}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
