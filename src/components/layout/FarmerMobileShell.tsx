import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  MapPin,
  Sprout,
  Store,
  Landmark,
  QrCode,
  LogOut,
  RotateCcw,
  Leaf,
  Languages,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';

export function FarmerMobileShell({ children }: { children: React.ReactNode }) {
  const { user, logout, resetDemo } = useAuth();
  const { lang, toggleLang, t } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast(lang === 'bn' ? 'লগ আউট সম্পন্ন হয়েছে।' : 'Signed out of TraceRoot.');
    navigate('/login');
  };

  const handleResetDemo = async () => {
    await resetDemo();
    showToast(lang === 'bn' ? 'ডেমো তথ্য রিসেট হয়েছে।' : 'Demo dataset restored.');
  };

  const tabs = [
    { to: '/dashboard', label: t('navDashboard'), icon: Home },
    { to: '/farmers', label: t('navFarmsMobile'), icon: MapPin },
    { to: '/crops', label: t('navCropsMobile'), icon: Sprout },
    { to: '/marketplace', label: t('navMarketMobile'), icon: Store },
    { to: '/financing', label: t('navLoansMobile'), icon: Landmark },
  ];

  const desktopTabs = [
    ...tabs.slice(0, 4),
    { to: '/traceability', label: t('navTraceability'), icon: QrCode },
    tabs[4]!,
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5]">
      {/* Top Bar: Native Mobile Header on small screens, Full Top Nav on PC */}
      <header className="sticky top-0 z-30 border-b border-[#1B432B] bg-[#0D2818] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#10B981] text-white">
              <Leaf className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight">{t('appName')}</span>
              <span className="block text-[11px] text-[#AFCEB6]">
                {user?.name} · {t('role_farmer')}
              </span>
            </div>
          </div>

          {/* Desktop Horizontal Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Farmer desktop navigation">
            {desktopTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'bg-[#10B981]/20 text-[#6FFBBE]'
                        : 'text-[#AFCEB6] hover:bg-[#1B432B] hover:text-white'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              to="/traceability"
              title={t('navTraceability')}
              aria-label={t('navTraceability')}
              className="rounded-lg bg-[#133522] p-1.5 text-[#6FFBBE] hover:bg-[#1B432B] lg:hidden"
            >
              <QrCode className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1 rounded-full border border-[#1E4D31] bg-[#133522] px-2.5 py-1 text-[11px] font-semibold text-[#6FFBBE] hover:bg-[#1B432B]"
            >
              <Languages className="h-3.5 w-3.5" />
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={handleResetDemo}
              title={t('resetDemo')}
              aria-label={t('resetDemo')}
              className="rounded-lg p-1.5 text-[#FFDCC3] hover:bg-[#1B432B]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              title={t('signOut')}
              aria-label={t('signOut')}
              className="rounded-lg p-1.5 text-[#AFCEB6] hover:bg-[#1B432B] hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-10">
        {children}
      </main>

      {/* Fixed 5-Tab Bottom Bar on Mobile Only */}
      <nav
        aria-label="Farmer mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-5 border-t border-[#E7E5E0] bg-white px-1 py-1.5 shadow-[0_-2px_10px_rgba(13,40,24,0.06)] lg:hidden"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#10B981]/12 text-[#047857]'
                    : 'text-[#64748B] hover:text-[#0D2818]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span className="max-w-full truncate px-1">{tab.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
