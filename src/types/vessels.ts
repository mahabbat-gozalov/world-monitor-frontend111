export const VESSEL_CATEGORIES = [
  'CARGO',
  'TANKER',
  'PASSENGER',
  'FISHING',
  'OTHER',
  'UNKNOWN',
] as const;

export type VesselCategory = (typeof VESSEL_CATEGORIES)[number];

export interface Geometry {
  type: string;
  coordinates: unknown;
}

export interface MapVessel {
  mmsi: number;
  name?: string | null;
  category: VesselCategory | string;
  destination?: string | null;
  positionTime: string;
  speedKnots?: number | null;
  course?: number | null;
  heading?: number | null;
}

export interface FeatureMapVessel {
  type: 'Feature';
  id?: unknown;
  geometry: Geometry;
  properties: MapVessel;
}

export interface FeatureCollectionMapVessel {
  type: 'FeatureCollection';
  attribution?: string | null;
  features: FeatureMapVessel[];
}

export interface Position {
  time: string;
  latitude: number;
  longitude: number;
  speedKnots?: number | null;
  course?: number | null;
  heading?: number | null;
  navStatus?: number | null;
}

export interface VesselDetails {
  mmsi: number;
  imo?: number | null;
  name?: string | null;
  callSign?: string | null;
  shipType?: number | null;
  category: VesselCategory | string;
  destination?: string | null;
  eta?: string | null;
  draughtMetres?: number | null;
  lengthMetres?: number | null;
  widthMetres?: number | null;
  metadataUpdatedAt?: string | null;
  lastPosition?: Position | null;
}

export interface TrackInfo {
  mmsi: number;
  from?: string | null;
  to?: string | null;
  times: string[];
  speedsKnots: (number | null)[];
}

export interface FeatureTrackInfo {
  type: 'Feature';
  id?: unknown;
  geometry: Geometry;
  properties: TrackInfo;
}

export interface VesselListParams {
  bbox?: string;
  maxAgeMinutes?: number;
}

export interface VesselTrackParams {
  from?: string;
  to?: string;
}
