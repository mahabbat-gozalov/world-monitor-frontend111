import { SERVICE_URLS } from '../config/services';
import { useMonitorStore } from '../store/useMonitorStore';
import type {
  ArchivedExchangeRatesResponse,
  ArchiveRatesParams,
  ExchangeRate,
  ExchangeRateInput,
  SuccessResponse,
} from '../types/economy';
import { buildQueryString, HttpError, requestJson } from './http';

const BASE = `${SERVICE_URLS.economy}/api/v1/exchange-rates`;

async function requestLive<T>(liveFn: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  const { setServiceHealth } = useMonitorStore.getState();
  try {
    const result = await liveFn();
    setServiceHealth('economy', 'live');
    return result;
  } catch (err) {
    if (!signal?.aborted && (!(err instanceof HttpError) || err.status >= 500)) {
      setServiceHealth('economy', 'offline');
    }
    throw err;
  }
}

export function fetchAllExchangeRates(
  base = 'USD',
  signal?: AbortSignal,
): Promise<ExchangeRate[]> {
  const qs = buildQueryString({ base: base.toUpperCase() });
  return requestLive(
    () => requestJson<ExchangeRate[]>(`${BASE}${qs}`, { signal }),
    signal,
  );
}

export function fetchLatestExchangeRates(
  base = 'USD',
  signal?: AbortSignal,
): Promise<ExchangeRate[]> {
  const qs = buildQueryString({ base: base.toUpperCase() });
  return requestLive(
    () => requestJson<ExchangeRate[]>(`${BASE}/latest${qs}`, { signal }),
    signal,
  );
}

export function fetchArchivedExchangeRates(
  params: ArchiveRatesParams = {},
  signal?: AbortSignal,
): Promise<ArchivedExchangeRatesResponse> {
  const qs = buildQueryString({ ...params });
  return requestLive(
    () => requestJson<ArchivedExchangeRatesResponse>(`${BASE}/archive${qs}`, { signal }),
    signal,
  );
}

export function createExchangeRates(
  inputs: ExchangeRateInput[],
): Promise<SuccessResponse> {
  return requestLive(() =>
    requestJson<SuccessResponse>(`${BASE}`, {
      method: 'POST',
      body: inputs,
    }),
  );
}
