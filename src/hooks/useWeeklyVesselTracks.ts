import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchVesselTracksBatch,
  MAX_BULK_TRACK_VESSELS,
  WEEKLY_TRACK_HOURS,
} from '../services/vesselsApi';
import type { FeatureMapVessel, FeatureTrackInfo } from '../types/vessels';

export interface WeeklyVesselTrackItem {
  mmsi: number;
  category: string;
  name?: string | null;
  track: FeatureTrackInfo;
}

export interface WeeklyTracksStatus {
  isLoading: boolean;
  loadedCount: number;
  totalCount: number;
  activeTrackCount: number;
  totalFiltered: number;
}

export function useWeeklyVesselTracks(
  filteredVessels: FeatureMapVessel[],
  enabled: boolean,
): { tracks: WeeklyVesselTrackItem[]; status: WeeklyTracksStatus } {
  const [tracks, setTracks] = useState<WeeklyVesselTrackItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);

  const selectedVessels = useMemo(() => {
    const seen = new Set<number>();
    const unique: FeatureMapVessel[] = [];
    for (const v of filteredVessels) {
      const mmsi = v.properties.mmsi;
      if (!seen.has(mmsi)) {
        seen.add(mmsi);
        unique.push(v);
      }
    }
    unique.sort((a, b) => (b.properties.speedKnots ?? -1) - (a.properties.speedKnots ?? -1));
    return unique.slice(0, MAX_BULK_TRACK_VESSELS);
  }, [filteredVessels]);

  const vesselsMetaRef = useRef<Map<number, { category: string; name?: string | null }>>(new Map());
  useEffect(() => {
    const meta = new Map<number, { category: string; name?: string | null }>();
    for (const v of selectedVessels) {
      meta.set(v.properties.mmsi, {
        category: v.properties.category,
        name: v.properties.name,
      });
    }
    vesselsMetaRef.current = meta;
  }, [selectedVessels]);

  const batchKey = useMemo(() => {
    if (!enabled || selectedVessels.length === 0) return '';
    return selectedVessels
      .map((v) => v.properties.mmsi)
      .sort((a, b) => a - b)
      .join(',');
  }, [enabled, selectedVessels]);

  useEffect(() => {
    if (!enabled || !batchKey) {
      setTracks([]);
      setIsLoading(false);
      setLoadedCount(0);
      return;
    }

    const mmsis = batchKey.split(',').map(Number);
    const controller = new AbortController();

    setIsLoading(true);
    setLoadedCount(0);

    fetchVesselTracksBatch(
      mmsis,
      WEEKLY_TRACK_HOURS,
      controller.signal,
      (done, _total, trackMap) => {
        if (controller.signal.aborted) return;
        const list: WeeklyVesselTrackItem[] = [];
        for (const [mmsi, track] of trackMap.entries()) {
          const meta = vesselsMetaRef.current.get(mmsi);
          list.push({
            mmsi,
            category: meta?.category ?? 'UNKNOWN',
            name: meta?.name,
            track,
          });
        }
        setLoadedCount(done);
        setTracks(list);
      },
    )
      .catch(() => {
        // individual failures are already swallowed in fetchVesselTracksBatch
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [enabled, batchKey]);

  const status = useMemo<WeeklyTracksStatus>(
    () => ({
      isLoading,
      loadedCount,
      totalCount: enabled ? selectedVessels.length : 0,
      activeTrackCount: tracks.length,
      totalFiltered: filteredVessels.length,
    }),
    [isLoading, loadedCount, enabled, selectedVessels.length, tracks.length, filteredVessels.length],
  );

  return { tracks, status };
}
