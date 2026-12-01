import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Sprout,
  Store,
  LifeBuoy,
  Volume2,
  LogOut,
  RotateCcw,
  Languages,
  Leaf,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';

/**
 * Mobile app chrome for farmers: frosted header with language toggle, a
 * 4-tab bottom bar (Home / My Farm / Sell / Help) and a floating voice-help
 * button. Admin and buyer roles use `AppShell` instead.
 */
export function FarmerMobileShell({ children }: { children: React.ReactNode }) {
  const { user, logout, resetDemo } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);

  const handleLogout = () => {
    logout();
    showToast(t('signedOut'));
    navigate('/login');
  };

  const handleResetDemo = async () => {
    await resetDemo();
    showToast(t('demoResetDone'));
  };

  const toggleVoice = () => {
    const next = !listening;
    setListening(next);
    showToast(next ? t('listening') : t('voiceHelpStopped'));
  };

  // Reference design uses a 4-tab bar: Home / My Farm / Sell / Help.
  // Crops and Financing stay reachable from the Home action grid.
  const tabs = [
    { to: '/dashboard', label: t('home'), icon: Home },
    { to: '/farmers', label: t('farm'), icon: Sprout },
    { to: '/marketplace', label: t('sell'), icon: Store },
    { to: '/help', label: t('support'), icon: LifeBuoy },
  ];

  const desktopTabs = [
    { to: '/dashboard', label: t('navDashboard'), icon: Home },
    { to: '/farmers', label: t('navFarmsMobile'), icon: Sprout },
    { to: '/crops', label: t('navCropsMobile'), icon: Sprout },
    { to: '/marketplace', label: t('navMarketMobile'), icon: Store },
    { to: '/financing', label: t('navLoansMobile'), icon: Leaf },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-surface" lang={lang}>
      {/* Frosted app header */}
      <header className="glass-surface sticky top-0 z-30 border-b border-border pt-safe shadow-raised">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success-container text-primary">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="truncate text-lg font-semibold tracking-[-0.01em] text-on-surface">
              {t('appName')}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'bn' ? t('switchToEnglish') : t('switchToBangla')}
              className="touch-target flex items-center justify-center rounded-full border border-border-strong bg-surface-container-lowest px-3 text-xs font-semibold text-primary"
            >
              <Languages className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              title={t('resetDemo')}
              aria-label={t('resetDemo')}
              className="touch-target flex items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title={t('signOut')}
              aria-label={t('signOut')}
              className="touch-target flex items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white"
              aria-hidden="true"
            >
              {user?.name.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      {/* Desktop top navigation */}
      <nav
        aria-label={t('farmerDesktopNav')}
        className="hidden border-b border-border bg-surface-container-lowest lg:block"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-8 py-2">
          {desktopTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-success-container text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Page content */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-4 pb-28 lg:max-w-7xl lg:px-8 lg:pb-10">
        {children}
      </main>

      {/* Floating voice-help button (mobile) */}
      <button
        type="button"
        onClick={toggleVoice}
        aria-label={t('voiceHelp')}
        aria-pressed={listening}
        className={`fixed right-4 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-float transition-transform active:scale-95 lg:hidden ${
          listening ? 'bg-primary text-white' : 'bg-primary-container text-white'
        }`}
      >
        {listening ? (
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        ) : (
          <Volume2 className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      {/* Fixed 4-tab bottom bar */}
      <nav
        aria-label={t('farmerMobileNav')}
        className="glass-surface fixed right-0 bottom-0 left-0 z-30 border-t border-border pb-safe lg:hidden"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  `flex min-h-[60px] flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] leading-4 font-semibold transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-on-surface-variant hover:bg-surface-container-low'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="max-w-full truncate">{tab.label}</span>
                    {isActive && <span className="sr-only">(current page)</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
