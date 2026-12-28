import { AlertTriangle, CloudSun, Ship, X } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { DisasterDetailResponse } from '../../types/disasters';
import type { FeatureTrackInfo } from '../../types/vessels';
import type { WeatherLatestItemDto } from '../../types/weather';
import { DisasterDetail } from './DisasterDetail';
import { VesselDetail } from './VesselDetail';
import { WeatherDetail } from './WeatherDetail';

interface DetailDrawerProps {
  disasterDetail?: DisasterDetailResponse | null;
  disasterLoading?: boolean;
  disasterError?: boolean;
  vesselTrack?: FeatureTrackInfo | null;
  vesselTrackLoading?: boolean;
  weatherLatestMap?: Map<number, WeatherLatestItemDto>;
}

export function DetailDrawer({
  disasterDetail,
  disasterLoading,
  disasterError,
  vesselTrack,
  vesselTrackLoading,
  weatherLatestMap,
}: DetailDrawerProps) {
  const { t } = useTranslation();
  const selected = useMonitorStore((s) => s.selected);
  const setSelected = useMonitorStore((s) => s.setSelected);

  if (!selected) return null;

  const headerMeta =
    selected.type === 'disaster'
      ? { title: t.drawer.disasterTitle, icon: AlertTriangle, color: 'text-red-400' }
      : selected.type === 'vessel'
        ? { title: t.drawer.vesselTitle, icon: Ship, color: 'text-sky-400' }
        : { title: t.drawer.weatherTitle, icon: CloudSun, color: 'text-emerald-400' };

  const Icon = headerMeta.icon;

  return (
    <aside
      className="wm-panel absolute inset-y-0 right-0 z-25 flex w-[360px] max-w-[94vw] flex-col border-l lg:w-[390px]"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div
        className="flex items-center justify-between border-b px-4 py-3 shrink-0"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${headerMeta.color}`} />
          <span className="text-xs font-semibold tracking-wide uppercase">
            {headerMeta.title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSelected(null)}
          title={t.controls.close}
          className="rounded-md p-1 transition-colors hover:bg-white/10 cursor-pointer"
          style={{ color: 'var(--text-secondary)' }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {selected.type === 'disaster' && (
          <DisasterDetail
            id={selected.id}
            detail={disasterDetail}
            isLoading={disasterLoading}
            isError={disasterError}
          />
        )}
        {selected.type === 'vessel' && (
          <VesselDetail
            mmsi={selected.mmsi}
            track={vesselTrack}
            trackLoading={vesselTrackLoading}
          />
        )}
        {selected.type === 'weather' && (
          <WeatherDetail
            locationId={selected.locationId}
            latest={weatherLatestMap?.get(selected.locationId)}
          />
        )}
      </div>
    </aside>
  );
}
