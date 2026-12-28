import { useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  BarChart3,
  CloudSun,
  Coins,
  Globe2,
  Map as MapIcon,
  Menu,
  Moon,
  RefreshCw,
  Sun,
  Table2,
} from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import {
  useMonitorStore,
  type ActiveView,
  type ServiceStatus,
} from '../../store/useMonitorStore';
import { cn } from '../../utils/format';

function statusColor(status: ServiceStatus): string {
  switch (status) {
    case 'live':
      return 'bg-emerald-500';
    case 'offline':
      return 'bg-rose-500';
    default:
      return 'bg-slate-400';
  }
}

export function TopBar() {
  const { t, language, setLanguage } = useTranslation();
  const queryClient = useQueryClient();

  const theme = useMonitorStore((s) => s.theme);
  const toggleTheme = useMonitorStore((s) => s.toggleTheme);
  const activeView = useMonitorStore((s) => s.activeView);
  const setActiveView = useMonitorStore((s) => s.setActiveView);
  const sidebarOpen = useMonitorStore((s) => s.sidebarOpen);
  const setSidebarOpen = useMonitorStore((s) => s.setSidebarOpen);
  const autoRefresh = useMonitorStore((s) => s.layers.autoRefresh);
  const toggleLayer = useMonitorStore((s) => s.toggleLayer);
  const serviceHealth = useMonitorStore((s) => s.serviceHealth);

  const navItems: Array<{ id: ActiveView; label: string; icon: typeof MapIcon }> = [
    { id: 'map', label: t.nav.map, icon: MapIcon },
    { id: 'feed', label: t.nav.feed, icon: Table2 },
    { id: 'weather', label: t.nav.weather, icon: CloudSun },
    { id: 'economy', label: t.nav.economy, icon: Coins },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
  ];

  const services: Array<{
    key: 'disasters' | 'transport' | 'weather' | 'economy';
    label: string;
    port: string;
  }> = [
    { key: 'disasters', label: t.serviceStatus.disasters, port: '192.168.1.69:8082' },
    { key: 'transport', label: t.serviceStatus.transport, port: '192.168.1.45:8081' },
    { key: 'weather', label: t.serviceStatus.weather, port: '192.168.1.44:8080' },
    { key: 'economy', label: t.serviceStatus.economy, port: '192.168.1.54:8085' },
  ];

  const handleRefresh = () => {
    void queryClient.invalidateQueries();
  };

  return (
    <header
      className="relative z-30 flex h-13 shrink-0 items-center justify-between gap-2 border-b px-2.5 sm:px-3.5"
      style={{
        backgroundColor: 'var(--bg-panel-solid)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          title={t.controls.toggleSidebar}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:opacity-90 cursor-pointer"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-secondary)',
          }}
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 border border-sky-500/30">
            <Globe2 className="h-4.5 w-4.5" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 animate-pulse-dot" />
          </div>
          <div className="hidden sm:flex flex-col leading-tight min-w-0">
            <span className="text-xs font-bold tracking-[0.14em] truncate" style={{ color: 'var(--text-primary)' }}>
              {t.appName}
            </span>
            <span className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
              {t.appSubtitle}
            </span>
          </div>
        </div>
      </div>

      <nav
        className="flex items-center gap-0.5 rounded-lg p-0.5 border overflow-x-auto max-w-[46vw] sm:max-w-none"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              className={cn(
                'flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer',
                active
                  ? 'bg-sky-500/20 text-sky-400 shadow-xs border border-sky-500/30'
                  : 'border border-transparent hover:opacity-90',
              )}
              style={!active ? { color: 'var(--text-secondary)' } : undefined}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <div
          className="hidden xl:flex items-center gap-1 rounded-lg border px-2 py-1"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {services.map((svc) => {
            const st = serviceHealth[svc.key];
            return (
              <div
                key={svc.key}
                title={`${svc.label} (${svc.port}) — ${t.serviceStatus[st]}`}
                className="flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium"
                style={{ color: 'var(--text-secondary)' }}
              >
                <span className={cn('h-1.5 w-1.5 rounded-full', statusColor(st), st === 'live' && 'animate-pulse-dot')} />
                <span>{svc.label}</span>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => toggleLayer('autoRefresh')}
          title={t.controls.autoRefresh}
          className={cn(
            'hidden lg:inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-[10px] font-medium transition-colors cursor-pointer',
            autoRefresh ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400' : '',
          )}
          style={
            !autoRefresh
              ? {
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--text-muted)',
                }
              : undefined
          }
        >
          <Activity className={cn('h-3.5 w-3.5', autoRefresh && 'animate-pulse')} />
          <span className="hidden 2xl:inline">{t.controls.autoRefresh}</span>
        </button>

        <button
          type="button"
          onClick={handleRefresh}
          title={t.controls.refreshNow}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:border-sky-500/50 cursor-pointer"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-secondary)',
          }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => setLanguage(language === 'az' ? 'en' : 'az')}
          className="inline-flex h-8 items-center justify-center rounded-lg border px-2 text-[11px] font-bold tracking-wider transition-colors hover:border-sky-500/50 cursor-pointer"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-primary)',
          }}
        >
          {language.toUpperCase()}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? t.controls.themeLight : t.controls.themeDark}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:border-sky-500/50 cursor-pointer"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-secondary)',
          }}
        >
          {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-sky-600" />}
        </button>
      </div>
    </header>
  );
}
