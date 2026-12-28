export interface WeatherLocationRequest {
  city: string;
  country_code: string;
  latitude: number;
  longitude: number;
  enabled?: boolean;
}

export interface ManagedWeatherLocation {
  id: number;
  city: string;
  country_code: string;
  latitude: number;
  longitude: number;
  enabled: boolean;
}

export interface WeatherLocationEnabledRequest {
  enabled: boolean;
}

export interface WeatherStatisticsDto {
  observation_count: number;
  temperature_count: number;
  wind_speed_count: number;
  min_temperature_c?: number | null;
  avg_temperature_c?: number | null;
  max_temperature_c?: number | null;
  min_wind_speed_kmh?: number | null;
  avg_wind_speed_kmh?: number | null;
  max_wind_speed_kmh?: number | null;
}

export interface WeatherStatisticsResponse {
  location_id: number;
  city: string;
  country_code: string;
  from: string;
  to: string;
  data: WeatherStatisticsDto;
}

export interface ProblemDetail {
  type?: string;
  title?: string | null;
  status?: number;
  detail?: string | null;
  instance?: string | null;
  properties?: Record<string, unknown> | null;
}

export interface LocationSearchResult {
  geonames_id: number;
  city: string;
  country_code: string;
  country?: string | null;
  admin1?: string | null;
  latitude: number;
  longitude: number;
}

export interface LocationSearchResponse {
  source: string;
  attribution?: string | null;
  data: LocationSearchResult[];
}

export interface WeatherNearbyLocation {
  name: string;
  region?: string | null;
  country?: string | null;
  latitude: number;
  longitude: number;
}

export interface WeatherReverseLocationResponse {
  source: string;
  location?: WeatherNearbyLocation | null;
}

export interface WeatherMeta {
  last_synced_at?: string | null;
  last_success_at?: string | null;
  stale: boolean;
  status: string;
}

export interface WeatherLatestItemDto {
  location_id: number;
  city: string;
  country_code: string;
  latitude: number;
  longitude: number;
  id: number;
  source: string;
  occurred_at: string;
  ingested_at: string;
  temperature_c?: number | null;
  wind_speed_kmh?: number | null;
  weather_code?: number | null;
}

export interface WeatherLatestResponse {
  data: WeatherLatestItemDto[];
  meta: WeatherMeta;
}

export interface WeatherPage {
  next_cursor?: string | null;
}

export interface WeatherItemDto {
  id: number;
  source: string;
  external_id?: string | null;
  occurred_at: string;
  ingested_at: string;
  country_code?: string | null;
  latitude: number;
  longitude: number;
  temperature_c?: number | null;
  wind_speed_kmh?: number | null;
  weather_code?: number | null;
  version?: number;
}

export interface WeatherItemsResponse {
  data: WeatherItemDto[];
  page: WeatherPage;
  meta: WeatherMeta;
}

export interface ForecastHour {
  valid_at: string;
  temperature_c?: number | null;
  wind_speed_kmh?: number | null;
  weather_code?: number | null;
  precipitation_probability?: number | null;
  rain_probability?: number | null;
}

export interface WeatherForecastResponse {
  location_id: number;
  city: string;
  country_code: string;
  source: string;
  fetched_at: string;
  data: ForecastHour[];
}

export interface WeatherPointResponse {
  latitude: number;
  longitude: number;
  source: string;
  occurred_at: string;
  temperature_c?: number | null;
  wind_speed_kmh?: number | null;
  weather_code?: number | null;
}

export interface WeatherAlertDto {
  headline: string;
  event: string;
  severity?: string | null;
  urgency?: string | null;
  certainty?: string | null;
  areas?: string | null;
  effective?: string | null;
  expires?: string | null;
  description?: string | null;
  instruction?: string | null;
}

export interface WeatherAlertsResponse {
  location_id: number;
  city: string;
  country_code: string;
  source: string;
  fetched_at: string;
  data: WeatherAlertDto[];
}

export interface WeatherItemsParams {
  near?: string;
  radius_km?: number;
  bbox?: string;
  country?: string;
  source?: string;
  from?: string;
  to?: string;
  cursor?: string;
  limit?: number;
}

export interface WeatherLocationsParams {
  country?: string;
  enabled?: boolean;
}

export interface WeatherSearchParams {
  name: string;
  country?: string;
  limit?: number;
}

export interface WeatherStatisticsParams {
  location_id: number;
  from: string;
  to: string;
}
