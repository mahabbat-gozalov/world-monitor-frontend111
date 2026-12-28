export const DISASTER_EVENT_TYPES = [
  'EARTHQUAKE',
  'DROUGHT',
  'DUST_HAZE',
  'FLOODS',
  'LANDSLIDES',
  'MANMADE',
  'SEA_LAKE_ICE',
  'SEVERE_STORMS',
  'SNOW',
  'TEMP_EXTREMES',
  'VOLCANOES',
  'WATER_COLOR',
  'WILDFIRES',
  'UNKNOWN',
] as const;

export type DisasterEventType = (typeof DISASTER_EVENT_TYPES)[number];

export const DISASTER_STATUSES = ['OPEN', 'CLOSED', 'DELETED'] as const;

export type DisasterStatus = (typeof DISASTER_STATUSES)[number];

export type JsonNode = unknown;

export interface DisasterSummaryResponse {
  id: number;
  externalId: string;
  source: string;
  title: string;
  eventType: DisasterEventType | string;
  status: DisasterStatus | string;
  severity?: string | null;
  magnitude?: number | null;
  magnitudeUnit?: string | null;
  latitude: number;
  longitude: number;
  depth?: number | null;
  occurredAt: string;
  closedAt?: string | null;
  sourceUrl?: string | null;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export type PageResponseDisasterSummaryResponse = PageResponse<DisasterSummaryResponse>;

export interface DisasterDetailResponse {
  id: number;
  externalId: string;
  source: string;
  title: string;
  description?: string | null;
  eventType: DisasterEventType | string;
  status: DisasterStatus | string;
  severity?: string | null;
  magnitude?: number | null;
  magnitudeUnit?: string | null;
  latitude: number;
  longitude: number;
  depth?: number | null;
  sourceUrl?: string | null;
  occurredAt: string;
  closedAt?: string | null;
  sourceUpdatedAt?: string | null;
  ingestedAt?: string | null;
  version: number;
  areaGeometry?: JsonNode | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface DisasterArchiveResponse {
  id: number;
  itemId: number;
  version: number;
  externalId: string;
  title: string;
  description?: string | null;
  eventType: DisasterEventType | string;
  status: DisasterStatus | string;
  severity?: string | null;
  magnitude?: number | null;
  magnitudeUnit?: string | null;
  latitude: number;
  longitude: number;
  depth?: number | null;
  sourceUrl?: string | null;
  occurredAt: string;
  closedAt?: string | null;
  sourceUpdatedAt?: string | null;
  ingestedAt?: string | null;
  areaGeometry?: JsonNode | null;
  archivedAt: string;
}

export type PageResponseDisasterArchiveResponse = PageResponse<DisasterArchiveResponse>;

export interface DisasterStatsResponse {
  totalCount: number;
  openCount: number;
  closedCount: number;
  maxMagnitude?: number | null;
  byEventType: Record<string, number>;
  bySource: Record<string, number>;
}

export interface GeoJsonPointGeometry {
  type: 'Point' | string;
  coordinates: [number, number] | number[];
}

export interface GeoJsonFeatureProperties {
  id: number;
  externalId: string;
  source: string;
  title: string;
  description?: string | null;
  eventType: DisasterEventType | string;
  status: DisasterStatus | string;
  severity?: string | null;
  magnitude?: number | null;
  magnitudeUnit?: string | null;
  depth?: number | null;
  sourceUrl?: string | null;
  occurredAt: string;
  closedAt?: string | null;
  areaGeometry?: JsonNode | null;
}

export interface GeoJsonFeatureResponse {
  type: 'Feature';
  id: number;
  geometry: GeoJsonPointGeometry;
  properties: GeoJsonFeatureProperties;
}

export interface GeoJsonFeatureCollectionResponse {
  type: 'FeatureCollection';
  count: number;
  features: GeoJsonFeatureResponse[];
}

export interface DisasterListParams {
  eventType?: DisasterEventType[];
  status?: DisasterStatus;
  source?: string;
  severity?: string;
  minMagnitude?: number;
  maxMagnitude?: number;
  from?: string;
  to?: string;
  bbox?: string;
  lat?: number;
  lon?: number;
  radiusKm?: number;
  q?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface DisasterGeoJsonParams {
  eventType?: DisasterEventType[];
  status?: DisasterStatus;
  source?: string;
  severity?: string;
  minMagnitude?: number;
  maxMagnitude?: number;
  from?: string;
  to?: string;
  bbox?: string;
  lat?: number;
  lon?: number;
  radiusKm?: number;
  q?: string;
  limit?: number;
}

export interface DisasterStatsParams {
  eventType?: DisasterEventType[];
  status?: DisasterStatus;
  source?: string;
  from?: string;
  to?: string;
  bbox?: string;
}
