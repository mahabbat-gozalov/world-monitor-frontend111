import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { DetailDrawer } from './components/drawer/DetailDrawer';
import { TopBar } from './components/layout/TopBar';
import { WorldMap } from './components/map/WorldMap';
import { Sidebar } from './components/sidebar/Sidebar';
import { AnalyticsView } from './components/views/AnalyticsView';
import { DisastersTableView } from './components/views/DisastersTableView';
import { EconomyView } from './components/views/EconomyView';
import { WeatherView } from './components/views/WeatherView';
import { useWeeklyVesselTracks } from './hooks/useWeeklyVesselTracks';
import { useTranslation } from './i18n/useTranslation';
import { fetchDisasterById, fetchDisastersGeoJson } from './services/disastersApi';
import { fetchLatestExchangeRates } from './services/economyApi';
import { fetchVesselsGeoJson, fetchVesselTrack } from './services/vesselsApi';
import { fetchWeatherLatest } from './services/weatherApi';
import { useMonitorStore } from './store/useMonitorStore';
import type { WeatherLatestItemDto } from './types/weather';
import { filterVesselFeatures } from './utils/vesselFilter';

export default function App() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const activeView = useMonitorStore((s) => s.activeView);
  const layers = useMonitorStore((s) => s.layers);
  const mapBbox = useMonitorStore((s) => s.mapBbox);
  const disasterFilters = useMonitorStore((s) => s.disasterFilters);
  const vesselFilters = useMonitorStore((s) => s.vesselFilters);
  const weatherFilters = useMonitorStore((s) => s.weatherFilters);
  const selected = useMonitorStore((s) => s.selected);
  const vesselTrackRangeHours = useMonitorStore((s) => s.vesselTrackRangeHours);
  const showWeeklyTracks = useMonitorStore((s) => s.showWeeklyTracks);
  const serviceHealth = useMonitorStore((s) => s.serviceHealth);

  const refetchMs = layers.autoRefresh ? 30_000 : false;
  const activeBbox = layers.syncBbox ? mapBbox ?? undefined : undefined;

  const disastersQuery = useQuery({
    queryKey: ['disasters', 'geojson', disasterFilters, activeBbox],
    queryFn: ({ signal }) =>
      fetchDisastersGeoJson(
        {
          eventType: disasterFilters.eventTypes.length ? disasterFilters.eventTypes : undefined,
          status: disasterFilters.status || undefined,
          source: disasterFilters.source || undefined,
          severity: disasterFilters.severity || undefined,
          minMagnitude: disasterFilters.minMagnitude ? Number(disasterFilters.minMagnitude) : undefined,
          maxMagnitude: disasterFilters.maxMagnitude ? Number(disasterFilters.maxMagnitude) : undefined,
          from: disasterFilters.from ? new Date(disasterFilters.from).toISOString() : undefined,
          to: disasterFilters.to ? new Date(disasterFilters.to).toISOString() : undefined,
          lat: disasterFilters.lat ? Number(disasterFilters.lat) : undefined,
          lon: disasterFilters.lon ? Number(disasterFilters.lon) : undefined,
          radiusKm: disasterFilters.radiusKm ? Number(disasterFilters.radiusKm) : undefined,
          q: disasterFilters.q || undefined,
          bbox: activeBbox,
          limit: disasterFilters.limit ? Number(disasterFilters.limit) : undefined,
        },
        signal,
      ),
    refetchInterval: refetchMs,
  });

  const vesselsQuery = useQuery({
    queryKey: ['vessels', 'latest', vesselFilters.maxAgeMinutes, activeBbox],
    queryFn: ({ signal }) =>
      fetchVesselsGeoJson({ maxAgeMinutes: vesselFilters.maxAgeMinutes, bbox: activeBbox }, signal),
    refetchInterval: refetchMs,
  });

  const weatherQuery = useQuery({
    queryKey: ['weather', 'latest', weatherFilters.country],
    queryFn: ({ signal }) => fetchWeatherLatest(weatherFilters.country || undefined, signal),
    refetchInterval: refetchMs ? 60_000 : false,
  });

  const fxQuery = useQuery({
    queryKey: ['economy', 'latest', 'USD'],
    queryFn: ({ signal }) => fetchLatestExchangeRates('USD', signal),
    refetchInterval: refetchMs ? 60_000 : false,
  });

  const selectedDisasterQuery = useQuery({
    queryKey: ['disasters', 'detail', selected?.type === 'disaster' ? selected.id : null],
    queryFn: ({ signal }) => fetchDisasterById((selected as { type: 'disaster'; id: number }).id, signal),
    enabled: selected?.type === 'disaster',
  });

  const trackWindow = useMemo(() => {
    const to = new Date();
    const from = new Date(to.getTime() - vesselTrackRangeHours * 3600_000);
    return { from: from.toISOString(), to: to.toISOString() };
  }, [vesselTrackRangeHours, selected?.type === 'vessel' ? selected.mmsi : null]);

  const selectedVesselTrackQuery = useQuery({
    queryKey: ['vessels', 'track', selected?.type === 'vessel' ? selected.mmsi : null, vesselTrackRangeHours],
    queryFn: ({ signal }) => fetchVesselTrack((selected as { type: 'vessel'; mmsi: number }).mmsi, trackWindow, signal),
    enabled: selected?.type === 'vessel',
  });

  const liveDisasters = disastersQuery.isError ? undefined : disastersQuery.data;
  const liveVessels = vesselsQuery.isError ? undefined : vesselsQuery.data;
  const liveWeather = weatherQuery.isError ? undefined : weatherQuery.data;
  const liveFx = fxQuery.isError ? undefined : fxQuery.data;

  const filteredVessels = useMemo(
    () => filterVesselFeatures(liveVessels?.features ?? [], vesselFilters),
    [liveVessels, vesselFilters],
  );

  const { tracks: weeklyVesselTracks, status: weeklyTracksStatus } = useWeeklyVesselTracks(
    filteredVessels,
    showWeeklyTracks && layers.vessels,
  );

  const weatherLatestMap = useMemo(() => {
    const map = new Map<number, WeatherLatestItemDto>();
    for (const item of liveWeather?.data ?? []) {
      map.set(item.location_id, item);
    }
    return map;
  }, [liveWeather]);

  const offlineServices = useMemo(() => {
    const list: string[] = [];
    if (serviceHealth.disasters === 'offline') list.push(`${t.serviceStatus.disasters} (192.168.1.69:8082)`);
    if (serviceHealth.transport === 'offline') list.push(`${t.serviceStatus.transport} (192.168.1.45:8081)`);
    if (serviceHealth.weather === 'offline') list.push(`${t.serviceStatus.weather} (192.168.1.44:8080)`);
    if (serviceHealth.economy === 'offline') list.push(`${t.serviceStatus.economy} (192.168.1.54:8085)`);
    return list;
  }, [serviceHealth, t.serviceStatus]);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden" style={{ backgroundColor: 'var(--bg-canvas)' }}>
      <TopBar />

      {offlineServices.length > 0 && (
        <div
          className="z-20 flex flex-wrap items-center justify-between gap-2 border-b px-3.5 py-1.5 text-[11px]"
          style={{
            backgroundColor: 'rgba(244, 63, 94, 0.12)',
            borderColor: 'rgba(244, 63, 94, 0.28)',
            color: 'var(--text-primary)',
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" />
            <span className="truncate">
              {t.offlineBanner.message} <strong className="font-mono-data text-rose-400">{offlineServices.join(', ')}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => void queryClient.invalidateQueries()}
            className="inline-flex items-center gap-1 rounded border border-rose-400/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-400 hover:bg-rose-500/25 cursor-pointer"
          >
            <RefreshCw className="h-3 w-3" />
            {t.offlineBanner.retry}
          </button>
        </div>
      )}

      <div className="relative flex flex-1 min-h-0 overflow-hidden">
        <Sidebar
          disastersData={liveDisasters}
          vesselsData={liveVessels}
          weatherData={liveWeather}
          weeklyTracksStatus={weeklyTracksStatus}
        />

        <main className="relative flex flex-1 min-w-0 min-h-0 overflow-hidden">
          <div className={activeView === 'map' ? 'flex flex-1 h-full w-full' : 'hidden'}>
            <WorldMap
              disastersData={liveDisasters}
              vesselsData={liveVessels}
              weatherData={liveWeather}
              selectedAreaGeometry={selectedDisasterQuery.isError ? undefined : selectedDisasterQuery.data?.areaGeometry}
              vesselTrack={selectedVesselTrackQuery.isError ? undefined : selectedVesselTrackQuery.data}
              weeklyVesselTracks={weeklyVesselTracks}
              fxRates={liveFx}
            />
          </div>

          {activeView === 'feed' && <DisastersTableView />}
          {activeView === 'weather' && <WeatherView latestMap={weatherLatestMap} />}
          {activeView === 'economy' && <EconomyView />}
          {activeView === 'analytics' && (
            <AnalyticsView vesselsData={liveVessels} weatherData={liveWeather} fxRates={liveFx} />
          )}

          <DetailDrawer
            disasterDetail={selectedDisasterQuery.isError ? undefined : selectedDisasterQuery.data}
            disasterLoading={selectedDisasterQuery.isLoading}
            disasterError={selectedDisasterQuery.isError}
            vesselTrack={selectedVesselTrackQuery.isError ? undefined : selectedVesselTrackQuery.data}
            vesselTrackLoading={selectedVesselTrackQuery.isLoading}
            weatherLatestMap={weatherLatestMap}
          />
        </main>
      </div>
    </div>
  );
}
