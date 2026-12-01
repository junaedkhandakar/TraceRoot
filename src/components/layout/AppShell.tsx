import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sprout,
  Store,
  QrCode,
  Landmark,
  LogOut,
  Menu,
  X,
  RotateCcw,
  Leaf,
  ChevronRight,
  Languages,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { Badge } from '@/components/ui/Badge';
import { FarmerMobileShell } from '@/components/layout/FarmerMobileShell';
import { UserRole } from '@/types/domain';
import { TranslationKey } from '@/i18n/translations';

interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { to: '/dashboard', labelKey: 'navDashboard', icon: LayoutDashboard, roles: ['admin', 'farmer', 'buyer'] },
  { to: '/farmers', labelKey: 'navFarmers', icon: Users, roles: ['admin', 'farmer'] },
  { to: '/crops', labelKey: 'navCrops', icon: Sprout, roles: ['admin', 'farmer'] },
  { to: '/marketplace', labelKey: 'navMarketplace', icon: Store, roles: ['admin', 'farmer', 'buyer'] },
  { to: '/traceability', labelKey: 'navTraceability', icon: QrCode, roles: ['admin', 'farmer', 'buyer'] },
  { to: '/financing', labelKey: 'navFinancing', icon: Landmark, roles: ['admin', 'farmer'] },
];

/**
 * Admin and buyer chrome: a dark-green sidebar plus a frosted top bar.
 * Farmers are redirected to `FarmerMobileShell`.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, db, logout, resetDemo } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (user?.role === 'farmer') {
    return <FarmerMobileShell>{children}</FarmerMobileShell>;
  }

  const visibleNav = navItems.filter((item) => (user ? item.roles.includes(user.role) : false));
  const activeItem = visibleNav.find((item) => location.pathname.startsWith(item.to));

  const totalRecords = db
    ? db.farmers.length + db.farms.length + db.crops.length + db.batches.length
    : 0;

  const handleLogout = () => {
    logout();
    showToast(t('signedOut'));
    navigate('/login');
  };

  const handleResetDemo = async () => {
    await resetDemo();
    showToast(t('demoResetDone'));
  };

  return (
    <div className="min-h-dvh bg-surface lg:flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-on-surface/45 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col justify-between border-r border-primary-active bg-primary-active transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          <div className="flex h-16 items-center justify-between border-b border-primary px-5">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-container text-white">
                <Leaf className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <span className="block text-base font-bold tracking-tight text-white">
                  {t('appName')}
                </span>
                <span className="block text-[10px] font-semibold tracking-wider text-primary-fixed uppercase">
                  {t('mvpTag')}
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="touch-target -mr-2 flex items-center justify-center rounded-lg text-primary-fixed lg:hidden"
              aria-label={t('closeNavigation')}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5 pt-5 pb-2">
            <span className="text-[10px] font-semibold tracking-widest text-primary-fixed-dim uppercase">
              {t('operations')}
            </span>
          </div>

          <nav className="space-y-1 px-3" aria-label={t('mainNavigation')}>
            {visibleNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? 'bg-primary-container/20 font-semibold text-primary-fixed'
                        : 'text-primary-fixed-dim hover:bg-primary hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(item.labelKey)}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 p-4">
          <div className="rounded-xl border border-primary p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-primary-fixed">{t('browserLocalMvp')}</span>
              <span className="h-2 w-2 animate-pulse rounded-full bg-primary-fixed-dim" />
            </div>
            <p className="font-tabular mt-1 text-[11px] text-primary-fixed-dim">
              {t('localStoreRecords')} {totalRecords}
            </p>
            <div className="mt-3 flex items-center gap-2 border-t border-primary pt-2.5">
              <button
                type="button"
                onClick={handleResetDemo}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-tertiary/50 bg-tertiary px-2.5 py-1.5 text-[11px] font-semibold text-on-tertiary-container transition-colors hover:bg-tertiary-container"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {t('resetDemo')}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title={t('signOut')}
                aria-label={t('signOut')}
                className="touch-target flex items-center justify-center rounded-md text-primary-fixed-dim transition-colors hover:bg-primary hover:text-white"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="glass-surface sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="touch-target -ml-2 flex items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-low lg:hidden"
              aria-label={t('openNavigation')}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="hidden items-center gap-1.5 text-xs font-medium text-on-surface-variant sm:flex">
              <span>{t('operations')}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-semibold text-on-surface">
                {activeItem ? t(activeItem.labelKey) : t('workspace')}
              </span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleLang}
                aria-label={lang === 'bn' ? t('switchToEnglish') : t('switchToBangla')}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-surface-container-low"
              >
                <Languages className="h-3.5 w-3.5 text-primary-container" aria-hidden="true" />
                {lang === 'bn' ? 'EN' : 'বাংলা'}
              </button>
              <div className="hidden items-center gap-1.5 rounded-full border border-warning/30 bg-warning-container px-2.5 py-1 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-warning" />
                <span className="text-[11px] font-semibold text-on-warning-container">
                  {t('demoMode')}
                </span>
              </div>
              <div className="hidden h-5 w-px bg-border sm:block" />
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-xs font-semibold leading-tight text-on-surface">{user.name}</p>
                  <p className="text-[11px] text-on-surface-variant">
                    {user.organization || user.email}
                  </p>
                </div>
                <Badge variant="success">{t(`role_${user.role}` as TranslationKey)}</Badge>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
