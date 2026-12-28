import type { VesselFilterState } from '../store/useMonitorStore';
import type { FeatureMapVessel, VesselCategory } from '../types/vessels';

export function filterVesselFeatures(
  features: FeatureMapVessel[],
  filters: VesselFilterState,
): FeatureMapVessel[] {
  const query = filters.search.trim().toLowerCase();
  return features.filter((f) => {
    const p = f.properties;
    if (filters.movingOnly && (p.speedKnots ?? 0) < 0.5) {
      return false;
    }
    if (
      filters.categories.length > 0 &&
      !filters.categories.includes(p.category as VesselCategory)
    ) {
      return false;
    }
    if (query) {
      const hay = `${p.name ?? ''} ${p.mmsi} ${p.destination ?? ''}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}
