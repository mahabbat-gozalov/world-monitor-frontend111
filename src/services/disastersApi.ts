import { SERVICE_URLS } from '../config/services';
import { useMonitorStore } from '../store/useMonitorStore';
import type {
  DisasterArchiveResponse,
  DisasterDetailResponse,
  DisasterGeoJsonParams,
  DisasterListParams,
  DisasterStatsParams,
  DisasterStatsResponse,
  DisasterSummaryResponse,
  GeoJsonFeatureCollectionResponse,
  PageResponse,
} from '../types/disasters';
import { buildQueryString, HttpError, requestJson } from './http';

const BASE = `${SERVICE_URLS.disasters}/api/v1/disasters`;

async function requestLive<T>(liveFn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  const { setServiceHealth } = useMonitorStore.getState();
  try {
    const result = await liveFn();
    setServiceHealth('disasters', 'live');
    return result;
  } catch (err) {
    if (!signal?.aborted && (!(err instanceof HttpError) || err.status >= 500)) {
      setServiceHealth('disasters', 'offline');
    }
    throw err;
  }
}

export function fetchDisastersGeoJson(
  params: DisasterGeoJsonParams = {},
  signal?: AbortSignal,
): Promise<GeoJsonFeatureCollectionResponse> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<GeoJsonFeatureCollectionResponse>(`${BASE}/geojson${qs}`, { signal }),
    signal,
  );
}

export function fetchDisastersList(
  params: DisasterListParams = {},
  signal?: AbortSignal,
): Promise<PageResponse<DisasterSummaryResponse>> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<PageResponse<DisasterSummaryResponse>>(`${BASE}${qs}`, { signal }),
    signal,
  );
}

export function fetchDisasterById(
  id: number,
  signal?: AbortSignal,
): Promise<DisasterDetailResponse> {
  return requestLive(
    () => requestJson<DisasterDetailResponse>(`${BASE}/${id}`, { signal }),
    signal,
  );
}

export function fetchDisasterHistory(
  id: number,
  page = 0,
  size = 10,
  signal?: AbortSignal,
): Promise<PageResponse<DisasterArchiveResponse>> {
  const qs = buildQueryString({ page, size });
  return requestLive(
    () => requestJson<PageResponse<DisasterArchiveResponse>>(`${BASE}/${id}/history${qs}`, { signal }),
    signal,
  );
}

export function fetchDisasterStats(
  params: DisasterStatsParams = {},
  signal?: AbortSignal,
): Promise<DisasterStatsResponse> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<DisasterStatsResponse>(`${BASE}/stats${qs}`, { signal }),
    signal,
  );
}
