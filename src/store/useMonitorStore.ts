import { create } from 'zustand';
import type { Language } from '../i18n/translations';
import type { DisasterEventType, DisasterStatus } from '../types/disasters';
import type { VesselCategory } from '../types/vessels';

export type Theme = 'dark' | 'light';
export type MapStyleOverride = 'auto' | 'dark' | 'fiord' | 'positron' | 'liberty';
export type ActiveView = 'map' | 'feed' | 'weather' | 'economy' | 'analytics';
export type ServiceStatus = 'idle' | 'live' | 'offline';
export type MapInteractionMode = 'normal' | 'pick-radius' | 'inspect-weather';

export type SelectedEntity =
  | { type: 'disaster'; id: number }
  | { type: 'vessel'; mmsi: number }
  | { type: 'weather'; locationId: number }
  | null;

export interface DisasterFilterState {
  eventTypes: DisasterEventType[];
  status: DisasterStatus | '';
  source: string;
  severity: string;
  minMagnitude: string;
  maxMagnitude: string;
  from: string;
  to: string;
  lat: string;
  lon: string;
  radiusKm: string;
  q: string;
  limit: string;
  sort: string;
  page: number;
  size: number;
}

export interface VesselFilterState {
  maxAgeMinutes: number;
  categories: VesselCategory[];
  search: string;
  movingOnly: boolean;
}

export interface WeatherFilterState {
  country: string;
}

const DEFAULT_DISASTER_FILTERS: DisasterFilterState = {
  eventTypes: [],
  status: '',
  source: '',
  severity: '',
  minMagnitude: '',
  maxMagnitude: '',
  from: '',
  to: '',
  lat: '',
  lon: '',
  radiusKm: '',
  q: '',
  limit: '',
  sort: '',
  page: 0,
  size: 20,
};

const DEFAULT_VESSEL_FILTERS: VesselFilterState = {
  maxAgeMinutes: 60,
  categories: [],
  search: '',
  movingOnly: false,
};

function readStorage<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const val = localStorage.getItem(key) as T | null;
    if (val && allowed.includes(val)) return val;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage errors
  }
}

interface MonitorStore {
  theme: Theme;
  mapStyleOverride: MapStyleOverride;
  language: Language;
  activeView: ActiveView;
  sidebarOpen: boolean;
  layers: {
    disasters: boolean;
    vessels: boolean;
    weather: boolean;
    syncBbox: boolean;
    autoRefresh: boolean;
  };
  mapBbox: string | null;
  mapInteractionMode: MapInteractionMode;
  pointWeatherCoord: { lat: number; lon: number } | null;
  flyToTarget: { lon: number; lat: number; zoom?: number; seq: number } | null;
  disasterFilters: DisasterFilterState;
  vesselFilters: VesselFilterState;
  weatherFilters: WeatherFilterState;
  selected: SelectedEntity;
  vesselTrackRangeHours: 2 | 6 | 24 | 72 | 168;
  showVesselTrack: boolean;
  showWeeklyTracks: boolean;
  economyBaseCurrency: string;
  serviceHealth: {
    disasters: ServiceStatus;
    transport: ServiceStatus;
    weather: ServiceStatus;
    economy: ServiceStatus;
  };

  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setMapStyleOverride: (style: MapStyleOverride) => void;
  setLanguage: (lang: Language) => void;
  setActiveView: (view: ActiveView) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleLayer: (layer: 'disasters' | 'vessels' | 'weather' | 'syncBbox' | 'autoRefresh') => void;
  setMapBbox: (bbox: string | null) => void;
  setMapInteractionMode: (mode: MapInteractionMode) => void;
  setPointWeatherCoord: (coord: { lat: number; lon: number } | null) => void;
  flyTo: (lon: number, lat: number, zoom?: number) => void;
  updateDisasterFilters: (patch: Partial<DisasterFilterState>) => void;
  resetDisasterFilters: () => void;
  updateVesselFilters: (patch: Partial<VesselFilterState>) => void;
  resetVesselFilters: () => void;
  updateWeatherFilters: (patch: Partial<WeatherFilterState>) => void;
  setSelected: (selected: SelectedEntity) => void;
  setVesselTrackRangeHours: (hours: 2 | 6 | 24 | 72 | 168) => void;
  setShowVesselTrack: (show: boolean) => void;
  setShowWeeklyTracks: (show: boolean) => void;
  toggleWeeklyTracks: () => void;
  setEconomyBaseCurrency: (currency: string) => void;
  setServiceHealth: (
    service: 'disasters' | 'transport' | 'weather' | 'economy',
    status: ServiceStatus,
  ) => void;
}

const initialTheme = readStorage<Theme>('wm_theme', ['dark', 'light'], 'dark');
const initialLanguage = readStorage<Language>('wm_lang', ['az', 'en'], 'az');

if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-theme', initialTheme);
}

let flySeq = 0;

export const useMonitorStore = create<MonitorStore>((set) => ({
  theme: initialTheme,
  mapStyleOverride: 'auto',
  language: initialLanguage,
  activeView: 'map',
  sidebarOpen: typeof window !== 'undefined' ? window.innerWidth >= 1024 : true,
  layers: {
    disasters: true,
    vessels: true,
    weather: true,
    syncBbox: false,
    autoRefresh: true,
  },
  mapBbox: null,
  mapInteractionMode: 'normal',
  pointWeatherCoord: null,
  flyToTarget: null,
  disasterFilters: DEFAULT_DISASTER_FILTERS,
  vesselFilters: DEFAULT_VESSEL_FILTERS,
  weatherFilters: { country: '' },
  selected: null,
  vesselTrackRangeHours: 6,
  showVesselTrack: true,
  showWeeklyTracks: false,
  economyBaseCurrency: 'USD',
  serviceHealth: {
    disasters: 'idle',
    transport: 'idle',
    weather: 'idle',
    economy: 'idle',
  },

  setTheme: (theme) => {
    writeStorage('wm_theme', theme);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    set({ theme });
  },
  toggleTheme: () =>
    set((s) => {
      const next: Theme = s.theme === 'dark' ? 'light' : 'dark';
      writeStorage('wm_theme', next);
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('data-theme', next);
      }
      return { theme: next };
    }),
  setMapStyleOverride: (mapStyleOverride) => set({ mapStyleOverride }),
  setLanguage: (language) => {
    writeStorage('wm_lang', language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    set({ language });
  },
  setActiveView: (activeView) => set({ activeView }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleLayer: (layer) =>
    set((s) => ({ layers: { ...s.layers, [layer]: !s.layers[layer] } })),
  setMapBbox: (mapBbox) => set({ mapBbox }),
  setMapInteractionMode: (mapInteractionMode) => set({ mapInteractionMode }),
  setPointWeatherCoord: (pointWeatherCoord) => set({ pointWeatherCoord }),
  flyTo: (lon, lat, zoom) => {
    flySeq += 1;
    set({ flyToTarget: { lon, lat, zoom, seq: flySeq } });
  },
  updateDisasterFilters: (patch) =>
    set((s) => ({
      disasterFilters: {
        ...s.disasterFilters,
        ...patch,
        page: patch.page !== undefined ? patch.page : 0,
      },
    })),
  resetDisasterFilters: () => set({ disasterFilters: DEFAULT_DISASTER_FILTERS }),
  updateVesselFilters: (patch) =>
    set((s) => ({ vesselFilters: { ...s.vesselFilters, ...patch } })),
  resetVesselFilters: () => set({ vesselFilters: DEFAULT_VESSEL_FILTERS }),
  updateWeatherFilters: (patch) =>
    set((s) => ({ weatherFilters: { ...s.weatherFilters, ...patch } })),
  setSelected: (selected) => set({ selected }),
  setVesselTrackRangeHours: (vesselTrackRangeHours) => set({ vesselTrackRangeHours }),
  setShowVesselTrack: (showVesselTrack) => set({ showVesselTrack }),
  setShowWeeklyTracks: (showWeeklyTracks) => set({ showWeeklyTracks }),
  toggleWeeklyTracks: () => set((s) => ({ showWeeklyTracks: !s.showWeeklyTracks })),
  setEconomyBaseCurrency: (economyBaseCurrency) =>
    set({ economyBaseCurrency: economyBaseCurrency.toUpperCase() }),
  setServiceHealth: (service, status) =>
    set((s) =>
      s.serviceHealth[service] === status
        ? s
        : { serviceHealth: { ...s.serviceHealth, [service]: status } },
    ),
}));
