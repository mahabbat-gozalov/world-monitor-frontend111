import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapboxOverlay } from '@deck.gl/mapbox';
import {
  GeoJsonLayer,
  IconLayer,
  PathLayer,
  ScatterplotLayer,
  TextLayer,
} from '@deck.gl/layers';
import type { Layer, PickingInfo } from '@deck.gl/core';
import maplibregl, { type Map as MapLibreMap } from 'maplibre-gl';
import { Box, Check, Coins, Plus, Thermometer, Wind, X } from 'lucide-react';
import {
  getDisasterColor,
  getTemperatureColor,
  getVesselColor,
  getWeatherCodeInfo,
  hexToRgba,
  isValidHeading,
  MAP_STYLES,
  OPENFREEMAP_STYLES,
} from '../../config/services';
import { createVesselIconAtlas, getVesselIconKey } from './vesselIcons';
import type { WeeklyVesselTrackItem } from '../../hooks/useWeeklyVesselTracks';
import { useTranslation } from '../../i18n/useTranslation';
import {
  createWeatherLocation,
  fetchWeatherCurrent,
  reverseWeatherLocation,
} from '../../services/weatherApi';
import { useMonitorStore, type MapStyleOverride } from '../../store/useMonitorStore';
import type { GeoJsonFeatureCollectionResponse, GeoJsonFeatureResponse } from '../../types/disasters';
import type { ExchangeRate } from '../../types/economy';
import type { FeatureCollectionMapVessel, FeatureMapVessel, FeatureTrackInfo } from '../../types/vessels';
import type { WeatherLatestItemDto, WeatherLatestResponse } from '../../types/weather';
import { cn, formatCoords, formatDateTime, formatRate } from '../../utils/format';
import { filterVesselFeatures } from '../../utils/vesselFilter';

function createCirclePolygon(lon: number, lat: number, radiusKm: number, steps = 64) {
  const coords: [number, number][] = [];
  const dLat = radiusKm / 111.32;
  const cosLat = Math.max(0.15, Math.cos((lat * Math.PI) / 180));
  const dLon = radiusKm / (111.32 * cosLat);
  for (let i = 0; i <= steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    coords.push([lon + Math.cos(angle) * dLon, lat + Math.sin(angle) * dLat]);
  }
  return {
    type: 'FeatureCollection' as const,
    features: [
      {
        type: 'Feature' as const,
        properties: {},
        geometry: { type: 'Polygon' as const, coordinates: [coords] },
      },
    ],
  };
}

function normalizeAreaGeometry(node: unknown): GeoJSON.GeoJSON | null {
  if (!node || typeof node !== 'object') return null;
  const obj = node as Record<string, unknown>;
  if (obj.type === 'FeatureCollection' && Array.isArray(obj.features)) return node as GeoJSON.GeoJSON;
  if (obj.type === 'Feature' && obj.geometry) {
    return { type: 'FeatureCollection', features: [node as GeoJSON.Feature] };
  }
  if (
    typeof obj.type === 'string' &&
    ['Polygon', 'MultiPolygon', 'LineString', 'MultiLineString'].includes(obj.type) &&
    Array.isArray(obj.coordinates)
  ) {
    return {
      type: 'FeatureCollection',
      features: [{ type: 'Feature', properties: {}, geometry: node as GeoJSON.Geometry }],
    };
  }
  return null;
}

type HoverTooltipState =
  | { x: number; y: number; kind: 'disaster'; data: GeoJsonFeatureResponse }
  | { x: number; y: number; kind: 'vessel'; data: FeatureMapVessel }
  | { x: number; y: number; kind: 'weather'; data: WeatherLatestItemDto }
  | null;

interface WorldMapProps {
  disastersData?: GeoJsonFeatureCollectionResponse;
  vesselsData?: FeatureCollectionMapVessel;
  weatherData?: WeatherLatestResponse;
  selectedAreaGeometry?: unknown;
  vesselTrack?: FeatureTrackInfo | null;
  weeklyVesselTracks?: WeeklyVesselTrackItem[];
  fxRates?: ExchangeRate[];
}

export function WorldMap({
  disastersData,
  vesselsData,
  weatherData,
  selectedAreaGeometry,
  vesselTrack,
  weeklyVesselTracks,
  fxRates,
}: WorldMapProps) {
  const { t, language } = useTranslation();
  const queryClient = useQueryClient();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const overlayRef = useRef<MapboxOverlay | null>(null);
  const activeStyleUrlRef = useRef<string | null>(null);
  const lastFlySeqRef = useRef(0);
  const bboxTimerRef = useRef<number | null>(null);

  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [zoom, setZoom] = useState(2.1);
  const [is3D, setIs3D] = useState(false);
  const [trackedAdded, setTrackedAdded] = useState(false);
  const [hoverTooltip, setHoverTooltip] = useState<HoverTooltipState>(null);

  const theme = useMonitorStore((s) => s.theme);
  const mapStyleOverride = useMonitorStore((s) => s.mapStyleOverride);
  const setMapStyleOverride = useMonitorStore((s) => s.setMapStyleOverride);
  const layers = useMonitorStore((s) => s.layers);
  const selected = useMonitorStore((s) => s.selected);
  const setSelected = useMonitorStore((s) => s.setSelected);
  const setMapBbox = useMonitorStore((s) => s.setMapBbox);
  const flyToTarget = useMonitorStore((s) => s.flyToTarget);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const disasterFilters = useMonitorStore((s) => s.disasterFilters);
  const updateDisasterFilters = useMonitorStore((s) => s.updateDisasterFilters);
  const vesselFilters = useMonitorStore((s) => s.vesselFilters);
  const mapInteractionMode = useMonitorStore((s) => s.mapInteractionMode);
  const setMapInteractionMode = useMonitorStore((s) => s.setMapInteractionMode);
  const pointWeatherCoord = useMonitorStore((s) => s.pointWeatherCoord);
  const setPointWeatherCoord = useMonitorStore((s) => s.setPointWeatherCoord);
  const showVesselTrack = useMonitorStore((s) => s.showVesselTrack);

  const vesselAtlas = useMemo(() => createVesselIconAtlas(), []);

  const resolvedStyleUrl = useMemo(() => {
    if (mapStyleOverride === 'auto') return MAP_STYLES[theme];
    return OPENFREEMAP_STYLES[mapStyleOverride];
  }, [mapStyleOverride, theme]);

  const isLightBasemap =
    mapStyleOverride === 'positron' ||
    mapStyleOverride === 'liberty' ||
    (mapStyleOverride === 'auto' && theme === 'light');

  const disasterFeatures = useMemo<GeoJsonFeatureResponse[]>(() => {
    if (!layers.disasters || !disastersData?.features) return [];
    return disastersData.features.filter(
      (f) => f.geometry?.type === 'Point' && Array.isArray(f.geometry.coordinates) && f.geometry.coordinates.length >= 2,
    );
  }, [layers.disasters, disastersData]);

  const vesselFeatures = useMemo<FeatureMapVessel[]>(() => {
    if (!layers.vessels || !vesselsData?.features) return [];
    const withCoords = vesselsData.features.filter((f) => {
      const coords = (f.geometry as { coordinates?: unknown })?.coordinates;
      return Array.isArray(coords) && coords.length >= 2;
    });
    return filterVesselFeatures(withCoords, vesselFilters);
  }, [layers.vessels, vesselsData, vesselFilters]);

  const weatherStations = useMemo<WeatherLatestItemDto[]>(() => {
    if (!layers.weather || !weatherData?.data) return [];
    return weatherData.data.filter(
      (st) => typeof st.longitude === 'number' && typeof st.latitude === 'number' && !Number.isNaN(st.longitude) && !Number.isNaN(st.latitude),
    );
  }, [layers.weather, weatherData]);

  const radiusGeoJson = useMemo(() => {
    if (!layers.disasters) return null;
    const lat = Number(disasterFilters.lat);
    const lon = Number(disasterFilters.lon);
    const r = Number(disasterFilters.radiusKm);
    if (disasterFilters.lat && disasterFilters.lon && disasterFilters.radiusKm && !Number.isNaN(lat) && !Number.isNaN(lon) && !Number.isNaN(r) && r > 0) {
      return createCirclePolygon(lon, lat, Math.min(r, 8000));
    }
    return null;
  }, [layers.disasters, disasterFilters.lat, disasterFilters.lon, disasterFilters.radiusKm]);

  const areaGeoJson = useMemo(() => {
    if (!layers.disasters || selected?.type !== 'disaster' || !selectedAreaGeometry) return null;
    return normalizeAreaGeometry(selectedAreaGeometry);
  }, [layers.disasters, selected, selectedAreaGeometry]);

  const weeklyTrackPaths = useMemo<
    Array<{ mmsi: number; category: string; path: [number, number][] }>
  >(() => {
    if (!layers.vessels || !weeklyVesselTracks || weeklyVesselTracks.length === 0) return [];
    const selectedMmsi = showVesselTrack && selected?.type === 'vessel' ? selected.mmsi : null;
    const segments: Array<{ mmsi: number; category: string; path: [number, number][] }> = [];
    for (const item of weeklyVesselTracks) {
      if (selectedMmsi !== null && item.mmsi === selectedMmsi) continue;
      const geom = item.track.geometry as { type?: string; coordinates?: unknown };
      if (geom?.type === 'LineString' && Array.isArray(geom.coordinates) && geom.coordinates.length > 1) {
        segments.push({
          mmsi: item.mmsi,
          category: item.category,
          path: geom.coordinates as [number, number][],
        });
      } else if (geom?.type === 'MultiLineString' && Array.isArray(geom.coordinates)) {
        for (const seg of geom.coordinates) {
          if (Array.isArray(seg) && seg.length > 1) {
            segments.push({
              mmsi: item.mmsi,
              category: item.category,
              path: seg as [number, number][],
            });
          }
        }
      }
    }
    return segments;
  }, [layers.vessels, weeklyVesselTracks, showVesselTrack, selected]);

  const trackPaths = useMemo<Array<{ path: [number, number][] }>>(() => {
    if (!layers.vessels || !showVesselTrack || !vesselTrack || selected?.type !== 'vessel') return [];
    const geom = vesselTrack.geometry as { type?: string; coordinates?: unknown };
    if (geom?.type === 'LineString' && Array.isArray(geom.coordinates) && geom.coordinates.length > 1) {
      return [{ path: geom.coordinates as [number, number][] }];
    }
    return [];
  }, [layers.vessels, showVesselTrack, vesselTrack, selected]);

  const selectedVesselList = useMemo(() => {
    if (!layers.vessels || selected?.type !== 'vessel') return [];
    return vesselFeatures.filter((f) => f.properties.mmsi === selected.mmsi);
  }, [layers.vessels, selected, vesselFeatures]);

  const deckLayers = useMemo<Layer[]>(() => {
    const list: Layer[] = [];
    const selectedDisasterId = selected?.type === 'disaster' ? selected.id : null;
    const selectedWeatherId = selected?.type === 'weather' ? selected.locationId : null;

    if (radiusGeoJson) {
      list.push(
        new GeoJsonLayer({
          id: 'search-radius-layer',
          data: radiusGeoJson,
          filled: true,
          stroked: true,
          getFillColor: [56, 189, 248, 24],
          getLineColor: [56, 189, 248, 200],
          getLineWidth: 2,
          lineWidthUnits: 'pixels',
          pickable: false,
        }),
      );
    }

    if (areaGeoJson) {
      list.push(
        new GeoJsonLayer({
          id: 'disaster-area-layer',
          data: areaGeoJson,
          filled: true,
          stroked: true,
          getFillColor: [249, 115, 22, 48],
          getLineColor: [251, 146, 60, 230],
          getLineWidth: 2,
          lineWidthUnits: 'pixels',
          pickable: false,
        }),
      );
    }

    if (weeklyTrackPaths.length > 0) {
      list.push(
        new PathLayer<{ mmsi: number; category: string; path: [number, number][] }>({
          id: 'vessels-weekly-tracks-layer',
          data: weeklyTrackPaths,
          getPath: (d) => d.path,
          getColor: (d) => hexToRgba(getVesselColor(d.category), 165),
          getWidth: 2,
          widthUnits: 'pixels',
          capRounded: true,
          jointRounded: true,
          pickable: true,
          autoHighlight: true,
          highlightColor: [255, 255, 255, 160],
          onClick: (info: PickingInfo<{ mmsi: number; category: string; path: [number, number][] }>) => {
            if (mapInteractionMode !== 'normal' || !info.object) return;
            setSelected({ type: 'vessel', mmsi: info.object.mmsi });
          },
        }),
      );
    }

    if (trackPaths.length > 0) {
      list.push(
        new PathLayer<{ path: [number, number][] }>({
          id: 'vessel-track-glow-layer',
          data: trackPaths,
          getPath: (d) => d.path,
          getColor: [56, 189, 248, 70],
          getWidth: 7,
          widthUnits: 'pixels',
          capRounded: true,
          jointRounded: true,
          pickable: false,
        }),
        new PathLayer<{ path: [number, number][] }>({
          id: 'vessel-track-layer',
          data: trackPaths,
          getPath: (d) => d.path,
          getColor: [56, 189, 248, 255],
          getWidth: 2.5,
          widthUnits: 'pixels',
          capRounded: true,
          jointRounded: true,
          pickable: false,
        }),
      );
    }

    if (disasterFeatures.length > 0) {
      list.push(
        new ScatterplotLayer<GeoJsonFeatureResponse>({
          id: 'disasters-pulse-layer',
          data: disasterFeatures,
          getPosition: (d) => d.geometry.coordinates as [number, number],
          getRadius: (d) => {
            const base = d.properties.magnitude ? Math.max(5.5, Math.min(18, 4 + d.properties.magnitude * 1.9)) : 6.5;
            return base + (d.properties.id === selectedDisasterId ? 10 : 6);
          },
          radiusUnits: 'pixels',
          getFillColor: (d) => hexToRgba(getDisasterColor(d.properties.eventType), d.properties.id === selectedDisasterId ? 110 : 58),
          stroked: false,
          pickable: false,
          updateTriggers: { getRadius: [selectedDisasterId], getFillColor: [selectedDisasterId] },
        }),
        new ScatterplotLayer<GeoJsonFeatureResponse>({
          id: 'disasters-layer',
          data: disasterFeatures,
          getPosition: (d) => d.geometry.coordinates as [number, number],
          getRadius: (d) => (d.properties.magnitude ? Math.max(5.5, Math.min(18, 4 + d.properties.magnitude * 1.9)) : 6.5),
          radiusUnits: 'pixels',
          getFillColor: (d) => hexToRgba(getDisasterColor(d.properties.eventType), 235),
          getLineColor: [255, 255, 255, 255],
          getLineWidth: (d) => (d.properties.id === selectedDisasterId ? 3 : 1.4),
          lineWidthUnits: 'pixels',
          stroked: true,
          pickable: true,
          autoHighlight: true,
          highlightColor: [255, 255, 255, 90],
          onHover: (info: PickingInfo<GeoJsonFeatureResponse>) => {
            if (info.object && mapInteractionMode === 'normal') {
              setHoverTooltip({ x: info.x, y: info.y, kind: 'disaster', data: info.object });
            } else {
              setHoverTooltip((prev) => (prev?.kind === 'disaster' ? null : prev));
            }
          },
          onClick: (info: PickingInfo<GeoJsonFeatureResponse>) => {
            if (mapInteractionMode !== 'normal' || !info.object) return;
            setSelected({ type: 'disaster', id: info.object.properties.id });
          },
          updateTriggers: { getLineWidth: [selectedDisasterId] },
        }),
      );
    }

    if (selectedVesselList.length > 0) {
      list.push(
        new ScatterplotLayer<FeatureMapVessel>({
          id: 'vessels-selected-ring-layer',
          data: selectedVesselList,
          getPosition: (d) => (d.geometry as { coordinates: [number, number] }).coordinates,
          getRadius: Math.max(10, Math.min(20, 8 + zoom * 1.1)),
          radiusUnits: 'pixels',
          getFillColor: (d) => hexToRgba(getVesselColor(d.properties.category), 62),
          getLineColor: [255, 255, 255, 255],
          getLineWidth: 2.2,
          lineWidthUnits: 'pixels',
          stroked: true,
          pickable: false,
          updateTriggers: { getRadius: [zoom] },
        }),
      );
    }

    if (vesselFeatures.length > 0) {
      const shipPixelSize = Math.max(15, Math.min(30, 12 + zoom * 1.8));
      list.push(
        new IconLayer<FeatureMapVessel>({
          id: 'vessels-icon-layer',
          data: vesselFeatures,
          iconAtlas: vesselAtlas.iconAtlas,
          iconMapping: vesselAtlas.iconMapping,
          getIcon: (d) => getVesselIconKey(d.properties.category),
          getPosition: (d) => (d.geometry as { coordinates: [number, number] }).coordinates,
          getSize: shipPixelSize,
          sizeUnits: 'pixels',
          getAngle: 0,
          billboard: true,
          pickable: true,
          autoHighlight: true,
          highlightColor: [255, 255, 255, 70],
          onHover: (info: PickingInfo<FeatureMapVessel>) => {
            if (info.object && mapInteractionMode === 'normal') {
              setHoverTooltip({ x: info.x, y: info.y, kind: 'vessel', data: info.object });
            } else {
              setHoverTooltip((prev) => (prev?.kind === 'vessel' ? null : prev));
            }
          },
          onClick: (info: PickingInfo<FeatureMapVessel>) => {
            if (mapInteractionMode !== 'normal' || !info.object) return;
            setSelected({ type: 'vessel', mmsi: info.object.properties.mmsi });
          },
          updateTriggers: { getSize: [shipPixelSize] },
        }),
      );
    }

    if (weatherStations.length > 0) {
      list.push(
        new ScatterplotLayer<WeatherLatestItemDto>({
          id: 'weather-bg-layer',
          data: weatherStations,
          getPosition: (d) => [d.longitude, d.latitude],
          getRadius: (d) => (d.location_id === selectedWeatherId ? 17 : 13.5),
          radiusUnits: 'pixels',
          getFillColor: (d) => hexToRgba(getTemperatureColor(d.temperature_c), 72),
          getLineColor: (d) => hexToRgba(getTemperatureColor(d.temperature_c), 245),
          getLineWidth: (d) => (d.location_id === selectedWeatherId ? 2.6 : 1.5),
          lineWidthUnits: 'pixels',
          stroked: true,
          pickable: true,
          autoHighlight: true,
          highlightColor: [255, 255, 255, 70],
          onHover: (info: PickingInfo<WeatherLatestItemDto>) => {
            if (info.object && mapInteractionMode === 'normal') {
              setHoverTooltip({ x: info.x, y: info.y, kind: 'weather', data: info.object });
            } else {
              setHoverTooltip((prev) => (prev?.kind === 'weather' ? null : prev));
            }
          },
          onClick: (info: PickingInfo<WeatherLatestItemDto>) => {
            if (mapInteractionMode !== 'normal' || !info.object) return;
            setSelected({ type: 'weather', locationId: info.object.location_id });
          },
          updateTriggers: { getRadius: [selectedWeatherId], getLineWidth: [selectedWeatherId] },
        }),
        new TextLayer<WeatherLatestItemDto>({
          id: 'weather-text-layer',
          data: weatherStations,
          getPosition: (d) => [d.longitude, d.latitude],
          getText: (d) => (d.temperature_c !== null && d.temperature_c !== undefined ? `${Math.round(d.temperature_c)}°` : '—'),
          getSize: 11,
          sizeUnits: 'pixels',
          getColor: isLightBasemap ? [15, 23, 42, 255] : [248, 250, 252, 255],
          fontFamily: 'JetBrains Mono, Inter, sans-serif',
          fontWeight: 700,
          getTextAnchor: 'middle',
          getAlignmentBaseline: 'center',
          outlineWidth: 2,
          outlineColor: isLightBasemap ? [255, 255, 255, 235] : [7, 11, 20, 235],
          fontSettings: { sdf: true },
          pickable: false,
          updateTriggers: { getColor: [isLightBasemap], outlineColor: [isLightBasemap] },
        }),
      );
    }

    if (pointWeatherCoord) {
      const pinData = [pointWeatherCoord];
      list.push(
        new ScatterplotLayer<{ lat: number; lon: number }>({
          id: 'point-weather-pin-halo',
          data: pinData,
          getPosition: (d) => [d.lon, d.lat],
          getRadius: 16,
          radiusUnits: 'pixels',
          getFillColor: [16, 185, 129, 70],
          stroked: false,
          pickable: false,
        }),
        new ScatterplotLayer<{ lat: number; lon: number }>({
          id: 'point-weather-pin-core',
          data: pinData,
          getPosition: (d) => [d.lon, d.lat],
          getRadius: 6.5,
          radiusUnits: 'pixels',
          getFillColor: [16, 185, 129, 245],
          getLineColor: [255, 255, 255, 255],
          getLineWidth: 2,
          lineWidthUnits: 'pixels',
          stroked: true,
          pickable: false,
        }),
      );
    }

    return list;
  }, [
    radiusGeoJson,
    areaGeoJson,
    weeklyTrackPaths,
    trackPaths,
    disasterFeatures,
    selectedVesselList,
    vesselFeatures,
    weatherStations,
    pointWeatherCoord,
    vesselAtlas,
    selected,
    zoom,
    isLightBasemap,
    mapInteractionMode,
    setSelected,
  ]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: resolvedStyleUrl,
      center: [18, 28],
      zoom: 2.1,
      pitch: 0,
      attributionControl: false,
    });

    activeStyleUrlRef.current = resolvedStyleUrl;

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');
    map.addControl(new maplibregl.ScaleControl({ maxWidth: 100, unit: 'metric' }), 'bottom-right');

    const overlay = new MapboxOverlay({
      interleaved: false,
      layers: [],
      getCursor: ({ isHovering }) => {
        if (useMonitorStore.getState().mapInteractionMode !== 'normal') return 'crosshair';
        return isHovering ? 'pointer' : 'grab';
      },
    });
    map.addControl(overlay as unknown as maplibregl.IControl);
    overlayRef.current = overlay;

    const handleMoveEnd = () => {
      setZoom(Number(map.getZoom().toFixed(2)));
      if (bboxTimerRef.current) window.clearTimeout(bboxTimerRef.current);
      bboxTimerRef.current = window.setTimeout(() => {
        const b = map.getBounds();
        const bboxStr = [
          b.getWest().toFixed(4),
          b.getSouth().toFixed(4),
          b.getEast().toFixed(4),
          b.getNorth().toFixed(4),
        ].join(',');
        setMapBbox(bboxStr);
      }, 300);
    };

    map.on('load', handleMoveEnd);
    map.on('moveend', handleMoveEnd);
    map.on('mousemove', (e) => {
      setCursorCoords({ lat: e.lngLat.lat, lon: e.lngLat.lng });
    });
    map.on('mouseleave', () => setHoverTooltip(null));

    map.on('click', (e) => {
      const mode = useMonitorStore.getState().mapInteractionMode;
      if (mode === 'pick-radius') {
        updateDisasterFilters({
          lat: e.lngLat.lat.toFixed(3),
          lon: e.lngLat.lng.toFixed(3),
          radiusKm: useMonitorStore.getState().disasterFilters.radiusKm || '500',
        });
        setMapInteractionMode('normal');
        return;
      }

      if (mode === 'normal') {
        try {
          const picked = overlayRef.current?.pickObject({
            x: e.point.x,
            y: e.point.y,
            radius: 4,
          });
          if (picked?.object) return;
        } catch {
          // ignore picking errors
        }
      }

      const lat = Number(Math.max(-90, Math.min(90, e.lngLat.lat)).toFixed(4));
      const lon = Number((((((e.lngLat.lng + 180) % 360) + 360) % 360) - 180).toFixed(4));
      setTrackedAdded(false);
      setPointWeatherCoord({ lat, lon });
      if (mode === 'inspect-weather') {
        setMapInteractionMode('normal');
      }
    });

    mapRef.current = map;

    return () => {
      if (bboxTimerRef.current) window.clearTimeout(bboxTimerRef.current);
      if (overlayRef.current) {
        map.removeControl(overlayRef.current as unknown as maplibregl.IControl);
        overlayRef.current = null;
      }
      map.remove();
      mapRef.current = null;
      activeStyleUrlRef.current = null;
    };
  }, []);

  useEffect(() => {
    overlayRef.current?.setProps({ layers: deckLayers });
  }, [deckLayers]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || activeStyleUrlRef.current === resolvedStyleUrl) return;
    activeStyleUrlRef.current = resolvedStyleUrl;
    map.setStyle(resolvedStyleUrl);
  }, [resolvedStyleUrl]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ pitch: is3D ? 48 : 0, duration: 550 });
  }, [is3D]);

  useEffect(() => {
    const map = mapRef.current;
    if (map) map.getCanvas().style.cursor = mapInteractionMode === 'normal' ? '' : 'crosshair';
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        if (mapInteractionMode !== 'normal') {
          setMapInteractionMode('normal');
        } else if (useMonitorStore.getState().pointWeatherCoord) {
          setPointWeatherCoord(null);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mapInteractionMode, setMapInteractionMode, setPointWeatherCoord]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !flyToTarget || flyToTarget.seq === lastFlySeqRef.current) return;
    lastFlySeqRef.current = flyToTarget.seq;
    map.flyTo({
      center: [flyToTarget.lon, flyToTarget.lat],
      zoom: flyToTarget.zoom ?? Math.max(map.getZoom(), 5),
      duration: 950,
    });
  }, [flyToTarget]);

  const pointWeatherQuery = useQuery({
    queryKey: ['weather', 'current', pointWeatherCoord?.lat, pointWeatherCoord?.lon],
    queryFn: ({ signal }) => fetchWeatherCurrent(pointWeatherCoord!.lat, pointWeatherCoord!.lon, signal),
    enabled: Boolean(pointWeatherCoord),
    retry: false,
  });

  const reverseGeoQuery = useQuery({
    queryKey: ['weather', 'reverse', pointWeatherCoord?.lat, pointWeatherCoord?.lon],
    queryFn: ({ signal }) => reverseWeatherLocation(pointWeatherCoord!.lat, pointWeatherCoord!.lon, signal),
    enabled: Boolean(pointWeatherCoord),
    retry: false,
  });

  const trackCityMutation = useMutation({
    mutationFn: () => {
      const loc = reverseGeoQuery.data?.location;
      const city = loc?.name || `Point ${pointWeatherCoord!.lat.toFixed(2)}`;
      const cc = (loc?.country && loc.country.length === 2 ? loc.country : 'XX').toUpperCase();
      return createWeatherLocation({
        city,
        country_code: cc,
        latitude: pointWeatherCoord!.lat,
        longitude: pointWeatherCoord!.lon,
        enabled: true,
      });
    },
    onSuccess: () => {
      setTrackedAdded(true);
      void queryClient.invalidateQueries({ queryKey: ['weather'] });
    },
  });

  const topFx = useMemo(() => {
    if (!fxRates) return [];
    return ['AZN', 'EUR', 'GBP', 'TRY']
      .map((code) => fxRates.find((r) => r.quote_currency === code))
      .filter((r): r is ExchangeRate => Boolean(r));
  }, [fxRates]);

  const styleOptions: Array<{ id: MapStyleOverride; label: string }> = [
    { id: 'auto', label: 'Auto' },
    { id: 'dark', label: 'Dark' },
    { id: 'fiord', label: 'Fiord' },
    { id: 'positron', label: 'Light' },
    { id: 'liberty', label: 'Liberty' },
  ];

  return (
    <div className="relative flex-1 h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" />

      <div className="wm-panel absolute left-3 top-3 z-10 flex items-center gap-1 rounded-lg border p-1">
        {styleOptions.map((opt) => {
          const active = mapStyleOverride === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMapStyleOverride(opt.id)}
              className={cn(
                'rounded px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer',
                active ? 'bg-sky-500 text-white' : 'hover:opacity-90',
              )}
              style={!active ? { color: 'var(--text-secondary)' } : undefined}
            >
              {opt.label}
            </button>
          );
        })}
        <div className="mx-0.5 h-4 w-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
        <button
          type="button"
          onClick={() => setIs3D((v) => !v)}
          className={cn(
            'inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold transition-colors cursor-pointer',
            is3D ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : '',
          )}
          style={!is3D ? { color: 'var(--text-secondary)' } : undefined}
        >
          <Box className="h-3 w-3" />
          {is3D ? '3D' : '2D'}
        </button>
      </div>

      {hoverTooltip && (
        <div
          className="wm-panel pointer-events-none absolute z-30 min-w-[165px] max-w-[260px] rounded-lg border px-2.5 py-2 text-[11px]"
          style={{
            left: Math.min(hoverTooltip.x + 14, window.innerWidth - 280),
            top: Math.max(12, hoverTooltip.y + 14),
          }}
        >
          {hoverTooltip.kind === 'disaster' && (
            <div className="space-y-0.5">
              <div className="font-semibold leading-snug">{hoverTooltip.data.properties.title}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {hoverTooltip.data.properties.source} · {hoverTooltip.data.properties.status}
              </div>
              {hoverTooltip.data.properties.magnitude !== null &&
                hoverTooltip.data.properties.magnitude !== undefined && (
                  <div className="font-mono-data text-[11px] font-bold" style={{ color: getDisasterColor(hoverTooltip.data.properties.eventType) }}>
                    {hoverTooltip.data.properties.magnitude} {hoverTooltip.data.properties.magnitudeUnit ?? ''}
                  </div>
                )}
            </div>
          )}

          {hoverTooltip.kind === 'vessel' && (
            <div className="space-y-0.5">
              <div className="font-semibold leading-snug">
                {hoverTooltip.data.properties.name || `MMSI ${hoverTooltip.data.properties.mmsi}`}
              </div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {hoverTooltip.data.properties.category} → {hoverTooltip.data.properties.destination || '—'}
              </div>
              <div className="font-mono-data text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                SOG: <b>{hoverTooltip.data.properties.speedKnots !== null && hoverTooltip.data.properties.speedKnots !== undefined ? `${hoverTooltip.data.properties.speedKnots.toFixed(1)} kn` : '—'}</b> · HDG: <b>{isValidHeading(hoverTooltip.data.properties.heading) ? `${hoverTooltip.data.properties.heading}°` : '—'}</b>
              </div>
            </div>
          )}

          {hoverTooltip.kind === 'weather' && (
            <div className="space-y-0.5">
              <div className="font-semibold">
                {getWeatherCodeInfo(hoverTooltip.data.weather_code).emoji} {hoverTooltip.data.city} ({hoverTooltip.data.country_code})
              </div>
              <div className="font-mono-data text-[11px]">
                <b style={{ color: getTemperatureColor(hoverTooltip.data.temperature_c) }}>
                  {hoverTooltip.data.temperature_c !== null && hoverTooltip.data.temperature_c !== undefined ? `${hoverTooltip.data.temperature_c.toFixed(1)}°C` : '—'}
                </b>{' '}
                · <span style={{ color: 'var(--text-secondary)' }}>{hoverTooltip.data.wind_speed_kmh !== null && hoverTooltip.data.wind_speed_kmh !== undefined ? `${hoverTooltip.data.wind_speed_kmh.toFixed(1)} km/h` : '—'}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {mapInteractionMode !== 'normal' && (
        <div className="pointer-events-none absolute left-1/2 top-14 z-20 -translate-x-1/2">
          <div className="wm-panel flex items-center gap-2 rounded-full border border-sky-400/50 px-4 py-1.5 text-xs font-medium text-sky-400">
            <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse-dot" />
            {mapInteractionMode === 'pick-radius' ? t.map.pickingHint : t.weather.inspectHint}
          </div>
        </div>
      )}

      {pointWeatherCoord && (
        <div className="wm-panel absolute left-3 top-14 z-20 w-72 rounded-xl border p-3.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                {t.weather.pointTitle}
              </div>
              <div className="text-sm font-semibold">
                {reverseGeoQuery.data?.location?.name || formatCoords(pointWeatherCoord.lat, pointWeatherCoord.lon)}
              </div>
              {reverseGeoQuery.data?.location?.name && (
                <div className="font-mono-data text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  {formatCoords(pointWeatherCoord.lat, pointWeatherCoord.lon)}
                </div>
              )}
              {reverseGeoQuery.data?.location?.country && (
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {[reverseGeoQuery.data.location.region, reverseGeoQuery.data.location.country].filter(Boolean).join(', ')}
                </div>
              )}
            </div>
            <button type="button" onClick={() => setPointWeatherCoord(null)} className="rounded p-1 hover:bg-white/10 cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {pointWeatherQuery.isLoading ? (
            <div className="py-3 text-center text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>
          ) : pointWeatherQuery.data ? (
            <>
              <div className="flex items-center justify-between wm-card rounded-lg px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getWeatherCodeInfo(pointWeatherQuery.data.weather_code).emoji}</span>
                  <div>
                    <div className="font-mono-data text-lg font-bold leading-none" style={{ color: getTemperatureColor(pointWeatherQuery.data.temperature_c) }}>
                      {pointWeatherQuery.data.temperature_c !== null && pointWeatherQuery.data.temperature_c !== undefined ? `${pointWeatherQuery.data.temperature_c.toFixed(1)}°C` : '—'}
                    </div>
                    <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {t.weather.conditions[getWeatherCodeInfo(pointWeatherQuery.data.weather_code).key]}
                    </div>
                  </div>
                </div>
                <div className="text-right text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                  <div className="flex items-center justify-end gap-1 font-mono-data">
                    <Wind className="h-3 w-3 text-sky-400" />
                    {pointWeatherQuery.data.wind_speed_kmh?.toFixed(1) ?? '—'} {t.weather.units.kmh}
                  </div>
                  <div className="mt-0.5 flex items-center justify-end gap-1 font-mono-data" style={{ color: 'var(--text-muted)' }}>
                    <Thermometer className="h-3 w-3" />
                    {pointWeatherQuery.data.source}
                  </div>
                </div>
              </div>
              {pointWeatherQuery.data.occurred_at && (
                <div className="font-mono-data text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  {formatDateTime(pointWeatherQuery.data.occurred_at, language)}
                </div>
              )}
              <button
                type="button"
                disabled={trackCityMutation.isPending || trackedAdded}
                onClick={() => trackCityMutation.mutate()}
                className={cn(
                  'flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer',
                  trackedAdded ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-sky-500 text-white hover:bg-sky-600',
                )}
              >
                {trackedAdded ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                {trackedAdded ? t.weather.tracked : t.weather.trackCity}
              </button>
            </>
          ) : (
            <div className="text-xs text-rose-400">{t.drawer.error}</div>
          )}
        </div>
      )}

      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-col gap-1.5 max-w-[calc(100vw-24px)]">
        <div className="wm-panel pointer-events-auto flex flex-wrap items-center gap-3 rounded-lg border px-3 py-1.5 text-[10px]">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span style={{ color: 'var(--text-muted)' }}>{t.map.disastersCount}:</span>
            <span className="font-mono-data font-semibold">{disasterFeatures.length}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            <span style={{ color: 'var(--text-muted)' }}>{t.map.vesselsCount}:</span>
            <span className="font-mono-data font-semibold">{vesselFeatures.length}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span style={{ color: 'var(--text-muted)' }}>{t.map.weatherCount}:</span>
            <span className="font-mono-data font-semibold">{weatherStations.length}</span>
          </div>
          <div className="hidden sm:block h-3 w-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
          <div className="hidden sm:flex items-center gap-1.5 font-mono-data" style={{ color: 'var(--text-secondary)' }}>
            {cursorCoords ? formatCoords(cursorCoords.lat, cursorCoords.lon) : '—'}
          </div>
          <div className="hidden md:flex items-center gap-1 font-mono-data" style={{ color: 'var(--text-muted)' }}>
            Z{zoom}
          </div>
          <div className="hidden lg:block h-3 w-px" style={{ backgroundColor: 'var(--border-subtle)' }} />
          <div className="hidden lg:flex items-center gap-1 font-mono-data text-[9px] text-sky-400">
            MapLibre · deck.gl · OpenFreeMap
          </div>
        </div>
        <div className="px-1 text-[9px] opacity-75" style={{ color: 'var(--text-muted)' }}>
          {t.map.attribution} · © OpenStreetMap © OpenFreeMap
        </div>
      </div>

      {topFx.length > 0 && (
        <button
          type="button"
          onClick={() => setActiveView('economy')}
          title={t.economy.fxTickerTitle}
          className="wm-panel hidden md:flex absolute bottom-9 right-3 z-10 items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-[10px] hover:border-amber-400/50 transition-colors cursor-pointer"
        >
          <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          {topFx.map((fx) => (
            <span key={fx.quote_currency} className="font-mono-data flex items-center gap-1">
              <span style={{ color: 'var(--text-muted)' }}>{fx.base_currency}/{fx.quote_currency}</span>
              <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatRate(fx.rate)}</span>
            </span>
          ))}
        </button>
      )}
    </div>
  );
}
