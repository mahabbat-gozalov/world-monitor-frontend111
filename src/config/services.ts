import type { DisasterEventType } from '../types/disasters';
import type { VesselCategory } from '../types/vessels';

export const SERVICE_URLS = {
  disasters: (import.meta.env.VITE_DISASTERS_API_URL as string | undefined)?.replace(/\/$/, '') ?? '',
  transport: (import.meta.env.VITE_TRANSPORT_API_URL as string | undefined)?.replace(/\/$/, '') ?? '',
  weather: (import.meta.env.VITE_WEATHER_API_URL as string | undefined)?.replace(/\/$/, '') ?? '',
  economy: (import.meta.env.VITE_ECONOMY_API_URL as string | undefined)?.replace(/\/$/, '') ?? '',
};

export const DISASTER_EVENT_META: Record<
  DisasterEventType,
  { color: string; bg: string }
> = {
  EARTHQUAKE: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.16)' },
  WILDFIRES: { color: '#f97316', bg: 'rgba(249, 115, 22, 0.16)' },
  VOLCANOES: { color: '#dc2626', bg: 'rgba(220, 38, 38, 0.18)' },
  SEVERE_STORMS: { color: '#a855f7', bg: 'rgba(168, 85, 247, 0.16)' },
  FLOODS: { color: '#0ea5e9', bg: 'rgba(14, 165, 233, 0.16)' },
  DROUGHT: { color: '#eab308', bg: 'rgba(234, 179, 8, 0.16)' },
  DUST_HAZE: { color: '#d97706', bg: 'rgba(217, 119, 6, 0.16)' },
  LANDSLIDES: { color: '#a16207', bg: 'rgba(161, 98, 7, 0.16)' },
  SEA_LAKE_ICE: { color: '#67e8f9', bg: 'rgba(103, 232, 249, 0.16)' },
  SNOW: { color: '#cbd5e1', bg: 'rgba(203, 213, 225, 0.16)' },
  TEMP_EXTREMES: { color: '#fb7185', bg: 'rgba(251, 113, 133, 0.16)' },
  WATER_COLOR: { color: '#14b8a6', bg: 'rgba(20, 184, 166, 0.16)' },
  MANMADE: { color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.16)' },
  UNKNOWN: { color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.16)' },
};

export function getDisasterColor(eventType?: string | null): string {
  if (!eventType) return DISASTER_EVENT_META.UNKNOWN.color;
  return (
    DISASTER_EVENT_META[eventType as DisasterEventType]?.color ??
    DISASTER_EVENT_META.UNKNOWN.color
  );
}

export const VESSEL_CATEGORY_META: Record<
  VesselCategory,
  { color: string; bg: string }
> = {
  CARGO: { color: '#22c55e', bg: 'rgba(34, 197, 94, 0.18)' },
  TANKER: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.18)' },
  PASSENGER: { color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.18)' },
  FISHING: { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.18)' },
  OTHER: { color: '#a855f7', bg: 'rgba(168, 85, 247, 0.18)' },
  UNKNOWN: { color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.18)' },
};

export function getVesselColor(category?: string | null): string {
  if (!category) return VESSEL_CATEGORY_META.UNKNOWN.color;
  return (
    VESSEL_CATEGORY_META[category as VesselCategory]?.color ??
    VESSEL_CATEGORY_META.UNKNOWN.color
  );
}

export interface RegionPreset {
  id: 'global' | 'baltic' | 'caucasus' | 'pacific';
  center: [number, number];
  zoom: number;
}

export const REGION_PRESETS: RegionPreset[] = [
  { id: 'global', center: [18, 28], zoom: 2.1 },
  { id: 'baltic', center: [21.5, 59.5], zoom: 5.6 },
  { id: 'caucasus', center: [46.5, 40.5], zoom: 5.4 },
  { id: 'pacific', center: [142, 34], zoom: 4.2 },
];

export const OPENFREEMAP_STYLES = {
  dark: 'https://tiles.openfreemap.org/styles/dark',
  fiord: 'https://tiles.openfreemap.org/styles/fiord',
  positron: 'https://tiles.openfreemap.org/styles/positron',
  liberty: 'https://tiles.openfreemap.org/styles/liberty',
} as const;

export type OpenFreeMapStyleId = keyof typeof OPENFREEMAP_STYLES;

export const MAP_STYLES: Record<'dark' | 'light', string> = {
  dark: OPENFREEMAP_STYLES.dark,
  light: OPENFREEMAP_STYLES.positron,
};

export function hexToRgba(hex: string, alpha = 255): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [148, 163, 184, alpha];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255, alpha];
}

export function isValidHeading(heading?: number | null): heading is number {
  return heading !== null && heading !== undefined && heading >= 0 && heading < 360;
}

export function getVesselBearing(heading?: number | null, course?: number | null): number {
  if (isValidHeading(heading)) return heading;
  if (course !== null && course !== undefined && !Number.isNaN(course)) return course;
  return 0;
}

export type WeatherConditionKey =
  | 'clear'
  | 'partlyCloudy'
  | 'overcast'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'freezingRain'
  | 'snow'
  | 'showers'
  | 'thunderstorm'
  | 'unknown';

export function getWeatherCodeInfo(code?: number | null): {
  key: WeatherConditionKey;
  color: string;
  emoji: string;
} {
  if (code === null || code === undefined) {
    return { key: 'unknown', color: '#94a3b8', emoji: '—' };
  }
  if (code === 0) return { key: 'clear', color: '#facc15', emoji: '☀️' };
  if (code === 1 || code === 2) return { key: 'partlyCloudy', color: '#fde047', emoji: '⛅' };
  if (code === 3) return { key: 'overcast', color: '#94a3b8', emoji: '☁️' };
  if (code === 45 || code === 48) return { key: 'fog', color: '#cbd5e1', emoji: '🌫️' };
  if (code >= 51 && code <= 55) return { key: 'drizzle', color: '#7dd3fc', emoji: '🌦️' };
  if (code === 56 || code === 57 || code === 66 || code === 67) {
    return { key: 'freezingRain', color: '#67e8f9', emoji: '🌨️' };
  }
  if (code >= 61 && code <= 65) return { key: 'rain', color: '#38bdf8', emoji: '🌧️' };
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { key: 'snow', color: '#e2e8f0', emoji: '❄️' };
  }
  if (code >= 80 && code <= 82) return { key: 'showers', color: '#0ea5e9', emoji: '🌦️' };
  if (code >= 95 && code <= 99) return { key: 'thunderstorm', color: '#c084fc', emoji: '⛈️' };
  return { key: 'unknown', color: '#94a3b8', emoji: '🌤️' };
}

export function getTemperatureColor(tempC?: number | null): string {
  if (tempC === null || tempC === undefined || Number.isNaN(tempC)) return '#94a3b8';
  if (tempC < 0) return '#3b82f6';
  if (tempC < 10) return '#06b6d4';
  if (tempC < 20) return '#10b981';
  if (tempC < 30) return '#f59e0b';
  return '#ef4444';
}

export const POPULAR_BASE_CURRENCIES = ['USD', 'EUR', 'GBP', 'AZN', 'TRY', 'JPY'] as const;

export const CURRENCY_META: Record<string, { symbol: string; name: string }> = {
  USD: { symbol: '$', name: 'US Dollar' },
  EUR: { symbol: '€', name: 'Euro' },
  GBP: { symbol: '£', name: 'British Pound' },
  AZN: { symbol: '₼', name: 'Azerbaijani Manat' },
  TRY: { symbol: '₺', name: 'Turkish Lira' },
  JPY: { symbol: '¥', name: 'Japanese Yen' },
  CHF: { symbol: 'CHF', name: 'Swiss Franc' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar' },
  AUD: { symbol: 'A$', name: 'Australian Dollar' },
  CNY: { symbol: '¥', name: 'Chinese Yuan' },
  SEK: { symbol: 'kr', name: 'Swedish Krona' },
  NOK: { symbol: 'kr', name: 'Norwegian Krone' },
  PLN: { symbol: 'zł', name: 'Polish Zloty' },
  AED: { symbol: 'د.إ', name: 'UAE Dirham' },
  SAR: { symbol: '﷼', name: 'Saudi Riyal' },
  GEL: { symbol: '₾', name: 'Georgian Lari' },
};

export function getCurrencySymbol(code: string): string {
  return CURRENCY_META[code.toUpperCase()]?.symbol ?? code.toUpperCase();
}
