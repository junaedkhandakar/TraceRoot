import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Leaf,
  Landmark,
  Truck,
  ChevronRight,
  BellRing,
  Hand,
  Wheat,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { formatNumber } from '@/utils/format';
import { VoiceButton } from '@/components/ui/MobileCard';

/**
 * Mobile-first farmer home. Mirrors the TraceRoot "Verdant Ledger" reference:
 * greeting card, urgent alert banner, 2x2 action grid and a voice-help CTA.
 */
export function FarmerHomePage() {
  const { user, db } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [listening, setListening] = React.useState(false);

  const { myCrops, myFarms, myInquiries, totalMyAcres, primaryFarmer, nextHarvestCrop } =
    useMemo(() => {
      if (!db || !user) {
        return {
          myCrops: [],
          myFarms: [],
          myInquiries: [],
          totalMyAcres: 0,
          primaryFarmer: undefined,
          nextHarvestCrop: undefined,
        };
      }
      const myFarmers = db.farmers.filter((f) => f.userId === user.id);
      const myFarmerIds = myFarmers.map((f) => f.id);
      const crops = db.crops.filter((c) => myFarmerIds.includes(c.farmerId));
      const upcoming = crops
        .filter((c) => c.status !== 'harvested' && c.status !== 'sold')
        .sort(
          (a, b) =>
            new Date(a.expectedHarvestDate).getTime() - new Date(b.expectedHarvestDate).getTime(),
        )[0];

      return {
        myCrops: crops,
        myFarms: db.farms.filter((f) => myFarmerIds.includes(f.farmerId)),
        myInquiries: db.inquiries.filter((i) => myFarmerIds.includes(i.farmerId)),
        totalMyAcres: db.farms
          .filter((f) => myFarmerIds.includes(f.farmerId))
          .reduce((s, f) => s + f.sizeAcres, 0),
        primaryFarmer: myFarmers[0],
        nextHarvestCrop: upcoming,
      };
    }, [db, user]);

  if (!db || !user) return null;

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 12) return t('goodMorning');
    if (hour < 18) return t('goodAfternoon');
    return t('goodEvening');
  })();

  const daysToHarvest = nextHarvestCrop
    ? Math.ceil(
        (new Date(nextHarvestCrop.expectedHarvestDate).getTime() - Date.now()) / 86_400_000,
      )
    : null;

  const toggleVoice = () => {
    const next = !listening;
    setListening(next);
    showToast(next ? t('listening') : t('voiceHelpStopped'));
  };

  const actions = [
    {
      to: '/farmers',
      label: t('myFarm'),
      icon: Sprout,
      card: 'bg-primary-fixed text-on-primary-fixed',
      iconWrap: 'bg-surface-container-lowest text-primary',
    },
    {
      to: '/crops',
      label: t('myCrops'),
      icon: Leaf,
      card: 'bg-secondary-fixed text-on-secondary-fixed',
      iconWrap: 'bg-surface-container-lowest text-tertiary',
    },
    {
      to: '/financing',
      label: t('loanMoney'),
      icon: Landmark,
      card: 'bg-info-container text-on-surface',
      iconWrap: 'bg-surface-container-lowest text-primary',
    },
    {
      to: '/marketplace',
      label: t('sellProduce'),
      icon: Truck,
      card: 'bg-primary text-white',
      iconWrap: 'bg-primary-container text-on-primary-container',
    },
  ];

  const snapshot = [
    { to: '/farmers', label: t('totalLand'), value: formatNumber(totalMyAcres) },
    { to: '/crops', label: t('activeCrops'), value: formatNumber(myCrops.length) },
    { to: '/farmers', label: t('registeredFarms'), value: formatNumber(myFarms.length) },
    { to: '/marketplace', label: t('myOrders'), value: formatNumber(myInquiries.length) },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Greeting */}
      <section className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface-container-lowest p-4 shadow-raised">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed">
            <Hand className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <span className="block text-xs leading-4 font-semibold tracking-[0.02em] text-on-surface-variant">
              {greeting}
            </span>
            <h1 className="truncate text-lg leading-6 font-semibold tracking-[-0.01em] text-on-surface">
              {t('welcome')}, {user.name}
            </h1>
          </div>
        </div>
        <VoiceButton
          label={t('voiceHelp')}
          onRead={toggleVoice}
          reading={listening}
          size="sm"
          tone="filled"
        />
      </section>

      {/* Urgent / harvest alert */}
      {nextHarvestCrop && daysToHarvest !== null && daysToHarvest <= 7 && (
        <Link
          to="/crops"
          className="flex items-center justify-between gap-3 rounded-2xl border border-tertiary-fixed-dim bg-secondary-fixed p-4 shadow-raised transition-transform active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed">
              <BellRing className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] leading-4 font-semibold tracking-[0.02em] text-on-secondary-fixed-variant">
                {t('urgentAlert')}
              </span>
              <p className="truncate text-base leading-6 font-semibold text-on-secondary-fixed">
                {daysToHarvest <= 0
                  ? t('harvestTimeReached')
                  : `${t('harvestIn')} ${daysToHarvest} ${t('dayUnit')}`}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-on-secondary-fixed-variant" aria-hidden="true" />
        </Link>
      )}

      {/* 2x2 action grid */}
      <div className="grid grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.to}
              to={action.to}
              className={`flex min-h-[156px] flex-col items-center justify-center gap-3 rounded-2xl border border-border p-4 text-center shadow-raised transition-transform active:scale-[0.98] ${action.card}`}
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-full shadow-inset ${action.iconWrap}`}
                aria-hidden="true"
              >
                <Icon className="h-9 w-9" />
              </div>
              <span className="text-base leading-6 font-semibold">{action.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Voice help CTA */}
      <button
        type="button"
        onClick={toggleVoice}
        aria-pressed={listening}
        className={`flex min-h-[72px] w-full items-center justify-center gap-3 rounded-2xl border px-6 py-3 shadow-float transition-transform active:scale-[0.98] ${
          listening
            ? 'border-primary bg-primary text-white'
            : 'border-tertiary bg-tertiary text-white hover:bg-tertiary-container'
        }`}
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tertiary-fixed text-on-tertiary-fixed">
          {listening ? (
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          ) : (
            <Wheat className="h-6 w-6" aria-hidden="true" />
          )}
        </span>
        <span className="text-xl leading-8 font-semibold tracking-[-0.01em]">
          {listening ? t('listening') : t('voiceHelp')}
        </span>
      </button>

      {/* Snapshot tiles */}
      <div className="grid grid-cols-2 gap-3">
        {snapshot.map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="rounded-2xl border border-border bg-surface-container-lowest p-3 text-center shadow-raised transition-transform active:scale-[0.98]"
          >
            <span className="block text-[11px] leading-4 font-semibold text-on-surface-variant">
              {item.label}
            </span>
            <span className="font-tabular mt-1 block text-xl leading-7 font-bold text-on-surface">
              {item.value}
            </span>
          </Link>
        ))}
      </div>

      {/* Recent crops */}
      {myCrops.length > 0 && (
        <section className="rounded-2xl border border-border bg-surface-container-lowest p-4 shadow-raised">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">{t('myCrops')}</h2>
            <Link
              to="/crops"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary"
            >
              {t('viewAll')}
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <ul className="space-y-2">
            {myCrops.slice(0, 3).map((crop) => (
              <li
                key={crop.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-on-surface">
                    {crop.cropName} ({crop.variety})
                  </p>
                  <p className="font-tabular text-xs text-on-surface-variant">
                    {formatNumber(crop.areaAcres)} {t('acres')} ·{' '}
                    {formatNumber(crop.availableForSaleKg)} {t('unitKg')}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-success-container px-2.5 py-1 text-[11px] font-semibold text-on-success-container">
                  {crop.status === 'planted'
                    ? t('statusPlanted')
                    : crop.status === 'growing'
                      ? t('statusGrowing')
                      : crop.status === 'planned'
                        ? t('statusPlanned')
                        : crop.status === 'harvested'
                          ? t('statusHarvested')
                          : t('statusSold')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Verification status */}
      {primaryFarmer && (
        <p className="pb-2 text-center text-xs text-on-surface-variant">
          {primaryFarmer.district} ·{' '}
          <span
            className={
              primaryFarmer.status === 'verified'
                ? 'font-semibold text-success'
                : 'font-semibold text-warning'
            }
          >
            {primaryFarmer.status === 'verified' ? t('verified') : t('pending')}
          </span>
        </p>
      )}
    </div>
  );
}
