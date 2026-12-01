import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  Leaf,
  Landmark,
  Truck,
  Volume2,
  ChevronRight,
  BellRing,
  Hand,
  Wheat,
  Loader2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { formatNumber, toTitleLabel } from '@/utils/format';

/**
 * Mobile-first farmer home. Mirrors the TraceRoot "Verdant Ledger" reference:
 * greeting card, urgent alert banner, 2x2 action grid and a voice-help CTA.
 */
export function FarmerHomePage() {
  const { user, db } = useAuth();
  const { lang, t } = useLanguage();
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
    setListening((prev) => {
      const next = !prev;
      showToast(
        next
          ? lang === 'bn'
            ? 'শুনছি... বলুন।'
            : 'Listening... speak now.'
          : lang === 'bn'
            ? 'ভয়েস সাহায্য বন্ধ করা হয়েছে।'
            : 'Voice help stopped.',
      );
      return next;
    });
  };

  const actions = [
    {
      to: '/farmers',
      label: t('myFarm'),
      icon: Sprout,
      card: 'bg-[#A3F69C] text-[#002204]',
      iconWrap: 'bg-white/80 text-[#0D631B]',
    },
    {
      to: '/crops',
      label: t('myCrops'),
      icon: Leaf,
      card: 'bg-[#FED7CA] text-[#2B160F]',
      iconWrap: 'bg-white/80 text-[#844500]',
    },
    {
      to: '/financing',
      label: t('loanMoney'),
      icon: Landmark,
      card: 'bg-[#DEE9FC] text-[#121C2A]',
      iconWrap: 'bg-white text-[#0D631B]',
    },
    {
      to: '/marketplace',
      label: t('sellProduce'),
      icon: Truck,
      card: 'bg-[#0D631B] text-white',
      iconWrap: 'bg-[#2E7D32] text-[#CBFFC2]',
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Greeting */}
      <section className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 shadow-[0_4px_16px_rgba(31,41,55,0.06)]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#A3F69C] text-[#002204]">
            <Hand className="h-7 w-7" />
          </div>
          <div className="min-w-0">
            <span className="block text-xs leading-4 font-semibold tracking-[0.02em] text-[#40493D]">
              {greeting}
            </span>
            <h1 className="truncate text-lg leading-6 font-semibold tracking-[-0.01em] text-[#121C2A]">
              {t('welcome')}, {user.name}
            </h1>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleVoice}
          aria-label={t('listen')}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A3F69C] text-[#002204] shadow-sm transition-transform active:scale-95"
        >
          {listening ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Volume2 className="h-5 w-5" />
          )}
        </button>
      </section>

      {/* Urgent / harvest alert */}
      {nextHarvestCrop && daysToHarvest !== null && daysToHarvest <= 7 && (
        <Link
          to="/crops"
          className="flex items-center justify-between gap-3 rounded-2xl bg-[#FED7CA] p-4 shadow-[0_4px_16px_rgba(31,41,55,0.06)]"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFDCC3] text-[#2F1500]">
              <BellRing className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] leading-4 font-semibold tracking-[0.02em] text-[#5B4137]">
                {t('urgentAlert')}
              </span>
              <p className="truncate text-base leading-6 font-semibold text-[#2B160F]">
                {daysToHarvest <= 0
                  ? t('harvestTimeReached')
                  : `${t('harvestIn')} ${daysToHarvest} ${t('dayUnit')}`}
              </p>
            </div>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#5B4137]" />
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
              className={`flex min-h-[156px] flex-col items-center justify-center gap-3 rounded-2xl p-4 text-center shadow-[0_4px_16px_rgba(31,41,55,0.10)] transition-transform active:scale-95 ${action.card}`}
            >
              <div
                className={`flex h-16 w-16 items-center justify-center rounded-full shadow-sm ${action.iconWrap}`}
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
        className={`flex min-h-[72px] w-full items-center justify-center gap-3 rounded-full px-6 py-3 shadow-[0_8px_24px_rgba(31,41,55,0.14)] transition-transform active:scale-95 ${
          listening ? 'bg-[#0D631B] text-white' : 'bg-[#844500] text-white'
        }`}
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FFDCC3] text-[#2F1500]">
          {listening ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Wheat className="h-6 w-6" />
          )}
        </span>
        <span className="text-xl leading-8 font-semibold tracking-[-0.01em]">
          {listening ? t('listening') : t('voiceHelp')}
        </span>
      </button>

      {/* Snapshot tiles */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/farmers"
          className="rounded-2xl bg-white p-3 text-center shadow-[0_4px_16px_rgba(31,41,55,0.06)]"
        >
          <span className="block text-[11px] leading-4 font-semibold text-[#40493D]">
            {t('totalLand')}
          </span>
          <span className="font-tabular mt-1 block text-xl leading-7 font-bold text-[#121C2A]">
            {formatNumber(totalMyAcres)}
          </span>
        </Link>
        <Link
          to="/crops"
          className="rounded-2xl bg-white p-3 text-center shadow-[0_4px_16px_rgba(31,41,55,0.06)]"
        >
          <span className="block text-[11px] leading-4 font-semibold text-[#40493D]">
            {t('activeCrops')}
          </span>
          <span className="font-tabular mt-1 block text-xl leading-7 font-bold text-[#121C2A]">
            {myCrops.length}
          </span>
        </Link>
        <Link
          to="/farmers"
          className="rounded-2xl bg-white p-3 text-center shadow-[0_4px_16px_rgba(31,41,55,0.06)]"
        >
          <span className="block text-[11px] leading-4 font-semibold text-[#40493D]">
            {t('registeredFarms')}
          </span>
          <span className="font-tabular mt-1 block text-xl leading-7 font-bold text-[#121C2A]">
            {myFarms.length}
          </span>
        </Link>
        <Link
          to="/marketplace"
          className="rounded-2xl bg-white p-3 text-center shadow-[0_4px_16px_rgba(31,41,55,0.06)]"
        >
          <span className="block text-[11px] leading-4 font-semibold text-[#40493D]">
            {t('myOrders')}
          </span>
          <span className="font-tabular mt-1 block text-xl leading-7 font-bold text-[#121C2A]">
            {myInquiries.length}
          </span>
        </Link>
      </div>

      {/* Recent crops */}
      {myCrops.length > 0 && (
        <section className="rounded-2xl bg-white p-4 shadow-[0_4px_16px_rgba(31,41,55,0.06)]">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base leading-6 font-semibold text-[#121C2A]">{t('myCrops')}</h2>
            <Link to="/crops" className="text-xs font-semibold text-[#0D631B]">
              {t('viewAll')} →
            </Link>
          </div>
          <ul className="space-y-2">
            {myCrops.slice(0, 3).map((crop) => (
              <li
                key={crop.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#EFF4FF] px-3.5 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#121C2A]">
                    {crop.cropName} ({crop.variety})
                  </p>
                  <p className="font-tabular text-xs text-[#40493D]">
                    {formatNumber(crop.areaAcres)} {t('acres')} ·{' '}
                    {formatNumber(crop.availableForSaleKg)} {t('unitKg')}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-[#E8F5E9] px-2.5 py-1 text-[11px] font-semibold text-[#2E7D32]">
                  {toTitleLabel(crop.status)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Verification status */}
      {primaryFarmer && (
        <p className="pb-2 text-center text-xs text-[#40493D]">
          {primaryFarmer.district} ·{' '}
          <span
            className={
              primaryFarmer.status === 'verified' ? 'font-semibold text-[#2E7D32]' : 'font-semibold text-[#D97706]'
            }
          >
            {primaryFarmer.status === 'verified' ? t('verified') : t('pending')}
          </span>
        </p>
      )}
    </div>
  );
}
