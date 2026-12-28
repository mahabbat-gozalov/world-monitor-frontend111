import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, BarChart2, MapPin, Power, Wind } from 'lucide-react';
import { getTemperatureColor, getWeatherCodeInfo } from '../../config/services';
import { useTranslation } from '../../i18n/useTranslation';
import {
  fetchWeatherAlerts,
  fetchWeatherForecast,
  fetchWeatherLocationById,
  fetchWeatherStatistics,
  setWeatherLocationEnabled,
} from '../../services/weatherApi';
import { useMonitorStore } from '../../store/useMonitorStore';
import type { WeatherLatestItemDto } from '../../types/weather';
import { cn, formatCoords, formatShortTime } from '../../utils/format';

interface WeatherDetailProps {
  locationId: number;
  latest?: WeatherLatestItemDto;
}

export function WeatherDetail({ locationId, latest }: WeatherDetailProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const flyTo = useMonitorStore((s) => s.flyTo);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const [statDays, setStatDays] = useState<1 | 7 | 30>(1);

  const locQuery = useQuery({
    queryKey: ['weather', 'location', locationId],
    queryFn: ({ signal }) => fetchWeatherLocationById(locationId, signal),
  });
  const forecastQuery = useQuery({
    queryKey: ['weather', 'forecast', locationId],
    queryFn: ({ signal }) => fetchWeatherForecast(locationId, signal),
  });
  const alertsQuery = useQuery({
    queryKey: ['weather', 'alerts', locationId],
    queryFn: ({ signal }) => fetchWeatherAlerts(locationId, signal),
  });

  const statRange = useMemo(() => {
    const to = new Date();
    const from = new Date(to.getTime() - statDays * 86_400_000);
    return { from: from.toISOString(), to: to.toISOString() };
  }, [statDays]);

  const statsQuery = useQuery({
    queryKey: ['weather', 'statistics', locationId, statDays],
    queryFn: ({ signal }) =>
      fetchWeatherStatistics({ location_id: locationId, from: statRange.from, to: statRange.to }, signal),
  });

  const toggleMutation = useMutation({
    mutationFn: (enabled: boolean) => setWeatherLocationEnabled(locationId, enabled),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['weather'] });
    },
  });

  const loc = locQuery.data;
  const city = latest?.city ?? loc?.city ?? forecastQuery.data?.city ?? `#${locationId}`;
  const cc = latest?.country_code ?? loc?.country_code ?? forecastQuery.data?.country_code ?? '';
  const lat = latest?.latitude ?? loc?.latitude;
  const lon = latest?.longitude ?? loc?.longitude;
  const enabled = loc?.enabled ?? true;
  const wc = getWeatherCodeInfo(latest?.weather_code);
  const tempColor = getTemperatureColor(latest?.temperature_c);

  const forecastChart = useMemo(() => {
    return (forecastQuery.data?.data ?? []).map((h) => ({
      time: formatShortTime(h.valid_at),
      temp: h.temperature_c,
      wind: h.wind_speed_kmh,
      precip: h.precipitation_probability ?? h.rain_probability ?? 0,
    }));
  }, [forecastQuery.data]);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xl">{wc.emoji}</span>
            <h2 className="text-base font-bold">{city}</h2>
            {cc && (
              <span className="rounded border px-1.5 py-0.5 font-mono-data text-[10px]" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                {cc}
              </span>
            )}
          </div>
          <div className="mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
            {t.weather.conditions[wc.key]} · {formatCoords(lat, lon)}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono-data text-2xl font-bold leading-none" style={{ color: tempColor }}>
            {latest?.temperature_c !== null && latest?.temperature_c !== undefined ? `${latest.temperature_c > 0 ? '+' : ''}${latest.temperature_c.toFixed(1)}°` : '—'}
          </div>
          <div className="mt-1 flex items-center justify-end gap-1 font-mono-data text-[10px]" style={{ color: 'var(--text-secondary)' }}>
            <Wind className="h-3 w-3 text-sky-400" />
            {latest?.wind_speed_kmh?.toFixed(1) ?? '—'} {t.weather.units.kmh}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {lat !== undefined && lon !== undefined && (
          <button
            type="button"
            onClick={() => {
              setActiveView('map');
              flyTo(lon, lat, 7);
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-medium text-white hover:bg-sky-600 transition-colors cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5" />
            {t.drawer.flyTo}
          </button>
        )}
        <button
          type="button"
          disabled={toggleMutation.isPending}
          onClick={() => toggleMutation.mutate(!enabled)}
          className={cn(
            'wm-card inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
            enabled ? 'text-emerald-400 border-emerald-500/30' : 'text-slate-400',
          )}
        >
          <Power className="h-3.5 w-3.5" />
          {enabled ? t.weather.disable : t.weather.enable}
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
          <span>{t.weather.activeAlerts}</span>
        </div>
        {alertsQuery.isLoading ? (
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>
        ) : alertsQuery.data && alertsQuery.data.data.length > 0 ? (
          <div className="space-y-2">
            {alertsQuery.data.data.map((al, i) => (
              <div key={i} className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-amber-400">{al.event}</span>
                  {al.severity && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300">{al.severity}</span>
                  )}
                </div>
                <div className="font-medium">{al.headline}</div>
                {al.description && (
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{al.description}</p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="wm-card rounded-lg p-2.5 text-[11px]" style={{ color: 'var(--text-muted)' }}>{t.weather.noAlerts}</div>
        )}
      </div>

      <div className="wm-card rounded-lg p-3 space-y-2">
        <div className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>{t.weather.forecast24h}</div>
        {forecastQuery.isLoading ? (
          <div className="h-44 flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>{t.drawer.loading}</div>
        ) : forecastChart.length > 0 ? (
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={forecastChart} margin={{ top: 4, right: 6, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.14)" />
                <XAxis dataKey="time" tick={{ fontSize: 9, fill: '#94a3b8' }} interval={3} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-panel-solid)', borderColor: 'var(--border-strong)', borderRadius: 8, fontSize: 11 }} />
                <Area type="monotone" dataKey="temp" name="°C" stroke="#10b981" strokeWidth={2} fill="url(#tempGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{t.weather.noForecast}</div>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            <BarChart2 className="h-3.5 w-3.5" />
            <span>{t.weather.statistics}</span>
          </div>
          <div className="flex gap-1">
            {([1, 7, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setStatDays(d)}
                className={cn(
                  'rounded border px-1.5 py-0.5 font-mono-data text-[10px] cursor-pointer',
                  statDays === d ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' : '',
                )}
                style={statDays !== d ? { borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' } : undefined}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
        {statsQuery.data && (
          <div className="grid grid-cols-3 gap-1.5 text-center">
            <div className="wm-card rounded-lg p-2">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.weather.minTemp}</div>
              <div className="font-mono-data text-xs font-bold text-cyan-400">{statsQuery.data.data.min_temperature_c?.toFixed(1) ?? '—'}°</div>
            </div>
            <div className="wm-card rounded-lg p-2">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.weather.avgTemp}</div>
              <div className="font-mono-data text-xs font-bold">{statsQuery.data.data.avg_temperature_c?.toFixed(1) ?? '—'}°</div>
            </div>
            <div className="wm-card rounded-lg p-2">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.weather.maxTemp}</div>
              <div className="font-mono-data text-xs font-bold text-amber-400">{statsQuery.data.data.max_temperature_c?.toFixed(1) ?? '—'}°</div>
            </div>
            <div className="wm-card rounded-lg p-2">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.weather.minWind}</div>
              <div className="font-mono-data text-xs font-bold">{statsQuery.data.data.min_wind_speed_kmh?.toFixed(1) ?? '—'}</div>
            </div>
            <div className="wm-card rounded-lg p-2">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.weather.avgWind}</div>
              <div className="font-mono-data text-xs font-bold text-sky-400">{statsQuery.data.data.avg_wind_speed_kmh?.toFixed(1) ?? '—'}</div>
            </div>
            <div className="wm-card rounded-lg p-2">
              <div className="text-[9px]" style={{ color: 'var(--text-muted)' }}>{t.weather.maxWind}</div>
              <div className="font-mono-data text-xs font-bold text-rose-400">{statsQuery.data.data.max_wind_speed_kmh?.toFixed(1) ?? '—'}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
