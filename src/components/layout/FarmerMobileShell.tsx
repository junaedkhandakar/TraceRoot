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

export function FarmerMobileShell({ children }: { children: React.ReactNode }) {
  const { user, logout, resetDemo } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);

  const handleLogout = () => {
    logout();
    showToast(lang === 'bn' ? 'লগ আউট সম্পন্ন হয়েছে।' : 'Signed out of TraceRoot.');
    navigate('/login');
  };

  const handleResetDemo = async () => {
    await resetDemo();
    showToast(lang === 'bn' ? 'ডেমো তথ্য রিসেট হয়েছে।' : 'Demo dataset restored.');
  };

  const toggleVoice = () => {
    setListening((prev) => !prev);
    showToast(
      listening
        ? lang === 'bn'
          ? 'ভয়েস সাহায্য বন্ধ করা হয়েছে।'
          : 'Voice help stopped.'
        : lang === 'bn'
          ? 'শুনছি... বলুন।'
          : 'Listening... speak now.',
    );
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
    <div className="flex min-h-dvh flex-col bg-[#F8F9FF]" lang={lang}>
      {/* Frosted app header */}
      <header className="glass-surface sticky top-0 z-30 pt-safe shadow-[0_1px_8px_rgba(31,41,55,0.04)]">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F5E9] text-[#2E7D32]">
              <Leaf className="h-5 w-5" />
            </div>
            <span className="truncate text-lg font-semibold tracking-[-0.01em] text-[#121C2A]">
              {t('appName')}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'bn' ? 'Switch to English' : 'Switch to Bangla'}
              className="touch-target flex items-center justify-center rounded-full border border-[rgba(31,41,55,0.10)] bg-white px-3 text-xs font-semibold text-[#0D631B]"
            >
              <Languages className="mr-1 h-3.5 w-3.5" />
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              title={t('resetDemo')}
              aria-label={t('resetDemo')}
              className="touch-target flex items-center justify-center rounded-full text-[#40493D] hover:bg-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title={t('signOut')}
              aria-label={t('signOut')}
              className="touch-target flex items-center justify-center rounded-full text-[#40493D] hover:bg-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0D631B] text-xs font-bold text-white">
              {user?.name.slice(0, 2).toUpperCase()}
            </div>
          </div>
        </div>
      </header>

      {/* Desktop top navigation */}
      <nav
        aria-label="Farmer desktop navigation"
        className="hidden border-b border-[rgba(31,41,55,0.08)] bg-white lg:block"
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
                      ? 'bg-[#E8F5E9] text-[#0D631B]'
                      : 'text-[#40493D] hover:bg-[#EFF4FF] hover:text-[#121C2A]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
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
        className={`fixed right-4 bottom-24 z-40 flex h-14 w-14 items-center justify-center rounded-full shadow-[0_8px_24px_rgba(31,41,55,0.18)] transition-transform active:scale-95 lg:hidden ${
          listening ? 'bg-[#0D631B] text-white' : 'bg-[#2E7D32] text-white'
        }`}
      >
        {listening ? (
          <Loader2 className="h-6 w-6 animate-spin" />
        ) : (
          <Volume2 className="h-6 w-6" />
        )}
      </button>

      {/* Fixed 4-tab bottom bar */}
      <nav
        aria-label="Farmer mobile navigation"
        className="glass-surface fixed right-0 bottom-0 left-0 z-30 border-t border-[rgba(31,41,55,0.08)] shadow-[0_-1px_12px_rgba(31,41,55,0.05)] pb-safe lg:hidden"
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
                      ? 'bg-[#0D631B] text-white'
                      : 'text-[#40493D] hover:bg-[#EFF4FF]'
                  }`
                }
              >
                <Icon className="h-6 w-6" />
                <span className="max-w-full truncate">{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
