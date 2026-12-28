import { SERVICE_URLS } from '../config/services';
import { useMonitorStore } from '../store/useMonitorStore';
import type {
  LocationSearchResponse,
  ManagedWeatherLocation,
  WeatherAlertsResponse,
  WeatherForecastResponse,
  WeatherItemsParams,
  WeatherItemsResponse,
  WeatherLatestResponse,
  WeatherLocationRequest,
  WeatherLocationsParams,
  WeatherPointResponse,
  WeatherReverseLocationResponse,
  WeatherSearchParams,
  WeatherStatisticsParams,
  WeatherStatisticsResponse,
} from '../types/weather';
import { buildQueryString, HttpError, requestJson, requestJsonWithHeaders } from './http';

const BASE = `${SERVICE_URLS.weather}/weather/v1`;

async function requestLive<T>(liveFn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  const { setServiceHealth } = useMonitorStore.getState();
  try {
    const result = await liveFn();
    setServiceHealth('weather', 'live');
    return result;
  } catch (err) {
    if (!signal?.aborted && (!(err instanceof HttpError) || err.status >= 500)) {
      setServiceHealth('weather', 'offline');
    }
    throw err;
  }
}

export function fetchWeatherLatest(
  country?: string,
  signal?: AbortSignal,
): Promise<WeatherLatestResponse> {
  const qs = buildQueryString({ country: country?.trim() || undefined });
  return requestLive(async () => {
    const { data, headers } = await requestJsonWithHeaders<WeatherLatestResponse>(
      `${BASE}/latest${qs}`,
      { signal },
    );
    if (headers.get('X-Data-Stale') === 'true' && data.meta) {
      data.meta.stale = true;
    }
    return data;
  }, signal);
}

export function fetchWeatherItems(
  params: WeatherItemsParams = {},
  signal?: AbortSignal,
): Promise<WeatherItemsResponse> {
  const qs = buildQueryString({ ...params });
  return requestLive(async () => {
    const { data, headers } = await requestJsonWithHeaders<WeatherItemsResponse>(
      `${BASE}/items${qs}`,
      { signal },
    );
    if (headers.get('X-Data-Stale') === 'true' && data.meta) {
      data.meta.stale = true;
    }
    return data;
  }, signal);
}

export function fetchWeatherCurrent(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherPointResponse> {
  const qs = buildQueryString({ latitude, longitude });
  return requestLive(
    () => requestJson<WeatherPointResponse>(`${BASE}/current${qs}`, { signal }),
    signal,
  );
}

export function fetchWeatherForecast(
  locationId: number,
  signal?: AbortSignal,
): Promise<WeatherForecastResponse> {
  const qs = buildQueryString({ location_id: locationId });
  return requestLive(
    () => requestJson<WeatherForecastResponse>(`${BASE}/forecast${qs}`, { signal }),
    signal,
  );
}

export function fetchWeatherAlerts(
  locationId: number,
  signal?: AbortSignal,
): Promise<WeatherAlertsResponse> {
  const qs = buildQueryString({ location_id: locationId });
  return requestLive(
    () => requestJson<WeatherAlertsResponse>(`${BASE}/alerts/active${qs}`, { signal }),
    signal,
  );
}

export function fetchWeatherStatistics(
  params: WeatherStatisticsParams,
  signal?: AbortSignal,
): Promise<WeatherStatisticsResponse> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<WeatherStatisticsResponse>(`${BASE}/statistics${qs}`, { signal }),
    signal,
  );
}

export function fetchWeatherLocations(
  params: WeatherLocationsParams = {},
  signal?: AbortSignal,
): Promise<ManagedWeatherLocation[]> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<ManagedWeatherLocation[]>(`${BASE}/locations${qs}`, { signal }),
    signal,
  );
}

export function fetchWeatherLocationById(
  id: number,
  signal?: AbortSignal,
): Promise<ManagedWeatherLocation> {
  return requestLive(
    () => requestJson<ManagedWeatherLocation>(`${BASE}/locations/${id}`, { signal }),
    signal,
  );
}

export function createWeatherLocation(
  body: WeatherLocationRequest,
): Promise<ManagedWeatherLocation> {
  return requestLive(() =>
    requestJson<ManagedWeatherLocation>(`${BASE}/locations`, {
      method: 'POST',
      body,
    }),
  );
}

export function updateWeatherLocation(
  id: number,
  body: WeatherLocationRequest,
): Promise<ManagedWeatherLocation> {
  return requestLive(() =>
    requestJson<ManagedWeatherLocation>(`${BASE}/locations/${id}`, {
      method: 'PUT',
      body,
    }),
  );
}

export function setWeatherLocationEnabled(
  id: number,
  enabled: boolean,
): Promise<ManagedWeatherLocation> {
  return requestLive(() =>
    requestJson<ManagedWeatherLocation>(`${BASE}/locations/${id}/enabled`, {
      method: 'PATCH',
      body: { enabled },
    }),
  );
}

export function addWeatherGlobalPreset(): Promise<Record<string, number>> {
  return requestLive(() =>
    requestJson<Record<string, number>>(`${BASE}/locations/presets/global`, {
      method: 'POST',
    }),
  );
}

export function searchWeatherLocations(
  params: WeatherSearchParams,
  signal?: AbortSignal,
): Promise<LocationSearchResponse> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<LocationSearchResponse>(`${BASE}/locations/search${qs}`, { signal }),
    signal,
  );
}

export function reverseWeatherLocation(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherReverseLocationResponse> {
  const qs = buildQueryString({ latitude, longitude });
  return requestLive(
    () => requestJson<WeatherReverseLocationResponse>(`${BASE}/locations/reverse${qs}`, { signal }),
    signal,
  );
}
