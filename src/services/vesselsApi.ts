import { SERVICE_URLS } from '../config/services';
import { useMonitorStore } from '../store/useMonitorStore';
import type {
  FeatureCollectionMapVessel,
  FeatureTrackInfo,
  VesselDetails,
  VesselListParams,
  VesselTrackParams,
} from '../types/vessels';
import { buildQueryString, HttpError, requestJson } from './http';

const BASE = `${SERVICE_URLS.transport}/api/v1/vessels`;

async function requestLive<T>(liveFn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  const { setServiceHealth } = useMonitorStore.getState();
  try {
    const result = await liveFn();
    setServiceHealth('transport', 'live');
    return result;
  } catch (err) {
    if (!signal?.aborted && (!(err instanceof HttpError) || err.status >= 500)) {
      setServiceHealth('transport', 'offline');
    }
    throw err;
  }
}

export function fetchVesselsGeoJson(
  params: VesselListParams = {},
  signal?: AbortSignal,
): Promise<FeatureCollectionMapVessel> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<FeatureCollectionMapVessel>(`${BASE}${qs}`, { signal }),
    signal,
  );
}

export function fetchVesselDetails(
  mmsi: number,
  signal?: AbortSignal,
): Promise<VesselDetails> {
  return requestLive(
    () => requestJson<VesselDetails>(`${BASE}/${mmsi}`, { signal }),
    signal,
  );
}

export const WEEKLY_TRACK_HOURS = 168;
export const MAX_BULK_TRACK_VESSELS = 60;

const TRACK_CACHE_TTL_MS = 5 * 60_000;
const TRACK_BATCH_CONCURRENCY = 6;

const trackCache = new Map<string, { data: FeatureTrackInfo | null; fetchedAt: number }>();

function hasValidTrackGeometry(track: FeatureTrackInfo | null | undefined): track is FeatureTrackInfo {
  const geom = track?.geometry as { type?: string; coordinates?: unknown } | undefined;
  if (!geom || !Array.isArray(geom.coordinates)) return false;
  if (geom.type === 'LineString') {
    return geom.coordinates.length > 1;
  }
  if (geom.type === 'MultiLineString') {
    return geom.coordinates.some((seg) => Array.isArray(seg) && seg.length > 1);
  }
  return false;
}

export function fetchVesselTrack(
  mmsi: number,
  params: VesselTrackParams = {},
  signal?: AbortSignal,
): Promise<FeatureTrackInfo> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<FeatureTrackInfo>(`${BASE}/${mmsi}/track${qs}`, { signal }),
    signal,
  );
}

export async function fetchVesselTracksBatch(
  mmsis: number[],
  hours: number,
  signal?: AbortSignal,
  onProgress?: (done: number, total: number, tracks: Map<number, FeatureTrackInfo>) => void,
): Promise<Map<number, FeatureTrackInfo>> {
  const total = mmsis.length;
  const results = new Map<number, FeatureTrackInfo>();
  if (total === 0) {
    onProgress?.(0, 0, results);
    return results;
  }

  const now = Date.now();
  const toIso = new Date(now).toISOString();
  const fromIso = new Date(now - hours * 3600_000).toISOString();
  const qs = buildQueryString({ from: fromIso, to: toIso });

  const pending: number[] = [];
  let done = 0;

  for (const mmsi of mmsis) {
    const cacheKey = `${mmsi}:${hours}`;
    const cached = trackCache.get(cacheKey);
    if (cached && now - cached.fetchedAt < TRACK_CACHE_TTL_MS) {
      if (cached.data) {
        results.set(mmsi, cached.data);
      }
      done += 1;
    } else {
      pending.push(mmsi);
    }
  }

  onProgress?.(done, total, new Map(results));

  if (pending.length === 0 || signal?.aborted) {
    return results;
  }

  let cursor = 0;
  let markedLive = false;

  const worker = async () => {
    while (!signal?.aborted) {
      const idx = cursor;
      cursor += 1;
      if (idx >= pending.length) break;

      const mmsi = pending[idx];
      const cacheKey = `${mmsi}:${hours}`;
      try {
        const track = await requestJson<FeatureTrackInfo>(`${BASE}/${mmsi}/track${qs}`, { signal });
        if (!markedLive) {
          markedLive = true;
          useMonitorStore.getState().setServiceHealth('transport', 'live');
        }
        const valid = hasValidTrackGeometry(track) ? track : null;
        trackCache.set(cacheKey, { data: valid, fetchedAt: Date.now() });
        if (valid) {
          results.set(mmsi, valid);
        }
      } catch {
        if (!signal?.aborted) {
          trackCache.set(cacheKey, { data: null, fetchedAt: Date.now() });
        }
      }

      if (!signal?.aborted) {
        done += 1;
        onProgress?.(done, total, new Map(results));
      }
    }
  };

  const workerCount = Math.min(TRACK_BATCH_CONCURRENCY, pending.length);
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}
