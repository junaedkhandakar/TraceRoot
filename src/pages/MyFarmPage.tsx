import React, { useMemo, useState } from 'react';
import {
  MapPin,
  BadgeCheck,
  Plus,
  Sprout,
  Tractor,
  Wheat,
  Landmark,
  Loader2,
  Navigation,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createFarm } from '@/services/dataService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { MobileCard, Pill } from '@/components/ui/MobileCard';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { Farm } from '@/types/domain';
import { formatNumber } from '@/utils/format';

/**
 * Mobile-first "My Farm" screen. Mirrors the TraceRoot "Verdant Ledger"
 * reference: a highlighted profile card, a land-size card and a location card,
 * each with its own voice-read button.
 */
export function MyFarmPage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [farmModalOpen, setFarmModalOpen] = useState(false);
  const [readingId, setReadingId] = useState<string | null>(null);

  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmDistrict, setFarmDistrict] = useState('');
  const [sizeAcres, setSizeAcres] = useState('2.5');
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [irrigationType, setIrrigationType] = useState<Farm['irrigationType']>('Tube-well');
  const [ownershipType, setOwnershipType] = useState<Farm['ownershipType']>('Owned');
  const [coordinates, setCoordinates] = useState('');

  const primaryFarmer = useMemo(() => {
    if (!db || !user) return undefined;
    return db.farmers.find((f) => f.userId === user.id);
  }, [db, user]);

  const myFarms = useMemo(() => {
    if (!db || !primaryFarmer) return [];
    return db.farms.filter((f) => f.farmerId === primaryFarmer.id);
  }, [db, primaryFarmer]);

  const myCrops = useMemo(() => {
    if (!db || !primaryFarmer) return [];
    return db.crops.filter((c) => c.farmerId === primaryFarmer.id);
  }, [db, primaryFarmer]);

  if (!db || !user) {
    return <LoadingSpinner label="Loading farm records..." />;
  }

  if (!primaryFarmer) {
    return (
      <div className="flex flex-col gap-4">
        <MobileCard>
          <EmptyState
            title={t('noFarmProfileYet')}
            description="Register your farmer profile to start adding land parcels and crops."
          />
        </MobileCard>
      </div>
    );
  }

  const totalAcres = myFarms.reduce((sum, farm) => sum + farm.sizeAcres, 0);
  const isVerified = primaryFarmer.status === 'verified';

  /** Simulated voice read-out of a card's key facts. */
  const readOut = (id: string, text: string) => {
    setReadingId(id);
    showToast(text);
    window.setTimeout(() => setReadingId((current) => (current === id ? null : current)), 1600);
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createFarm({
        farmerId: primaryFarmer.id,
        name: farmName,
        location: farmLocation,
        district: farmDistrict || primaryFarmer.district,
        sizeAcres: Math.max(0.1, Number(sizeAcres) || 1),
        soilType,
        irrigationType,
        ownershipType,
        coordinates: coordinates || undefined,
      });
      await refreshDb();
      showToast(`Farm "${farmName}" added.`);
      setFarmModalOpen(false);
      setFarmName('');
      setFarmLocation('');
      setFarmDistrict('');
      setCoordinates('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to register farm.', 'error');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Profile card */}
      <MobileCard className="relative overflow-hidden bg-[#2E7D32] p-5 text-[#CBFFC2]">
        <div className="absolute -top-6 -right-6 h-32 w-32 rounded-full bg-[#A3F69C]/15" />
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EFF4FF] text-2xl font-bold text-[#121C2A] shadow-md">
              {primaryFarmer.fullName.slice(0, 2).toUpperCase()}
            </div>
            {isVerified && (
              <span className="absolute right-0 bottom-0 flex h-6 w-6 items-center justify-center rounded-full bg-[#A3F69C] text-[#002204] shadow-sm">
                <BadgeCheck className="h-4 w-4" />
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-2xl leading-8 font-semibold tracking-[-0.01em] text-[#CBFFC2]">
                {primaryFarmer.fullName}
              </h2>
              <button
                type="button"
                aria-label={t('listen')}
                onClick={() =>
                  readOut(
                    'profile',
                    `${primaryFarmer.fullName}, ${primaryFarmer.district}, ${primaryFarmer.village}`,
                  )
                }
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A3F69C] text-[#002204] shadow-sm transition-transform active:scale-95"
              >
                {readingId === 'profile' ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Tractor className="h-5 w-5" />
                )}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#CBFFC2]/15 px-3 py-1 text-xs font-semibold text-[#CBFFC2]">
                <BadgeCheck className="h-3.5 w-3.5" />
                {isVerified ? t('verifiedBadge') : t('pendingBadge')}
              </span>
              <span className="rounded-full bg-[#CBFFC2]/15 px-3 py-1 text-xs font-semibold text-[#CBFFC2]">
                {primaryFarmer.phone}
              </span>
            </div>
          </div>
        </div>
      </MobileCard>

      {/* Land area card */}
      <MobileCard className="flex items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#A3F69C] text-[#002204]">
            <Landmark className="h-7 w-7" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs leading-4 font-medium text-[#40493D]">
              {t('parcelCount')}
            </span>
            <span className="font-tabular truncate text-xl leading-7 font-semibold text-[#121C2A]">
              {formatNumber(totalAcres)} {t('acres')}
            </span>
          </div>
        </div>
        <button
          type="button"
          aria-label={`${t('parcelCount')} ${t('listen')}`}
          onClick={() =>
            readOut('land', `${t('parcelCount')} ${formatNumber(totalAcres)} ${t('acres')}`)
          }
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFF4FF] text-[#0D631B] transition-transform active:scale-95"
        >
          {readingId === 'land' ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <Wheat className="h-6 w-6" />
          )}
        </button>
      </MobileCard>

      {/* Location card */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FFDBCE] text-[#2B160F]">
              <MapPin className="h-7 w-7" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-xs leading-4 font-medium text-[#40493D]">
                {t('location')}
              </span>
              <span className="truncate text-xl leading-7 font-semibold text-[#121C2A]">
                {primaryFarmer.district}, {primaryFarmer.village}
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-label={`${t('location')} ${t('listen')}`}
            onClick={() =>
              readOut(
                'location',
                `${t('location')} ${primaryFarmer.district}, ${primaryFarmer.village}`,
              )
            }
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFF4FF] text-[#0D631B] transition-transform active:scale-95"
          >
            {readingId === 'location' ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Navigation className="h-6 w-6" />
            )}
          </button>
        </div>

        {myFarms.map((farm) => (
          <div
            key={farm.id}
            className="flex h-24 items-center justify-center rounded-xl bg-[#E6EEFF] bg-cover bg-center text-center"
          >
            <div className="rounded-lg bg-[#121C2A]/70 px-3 py-1.5 text-xs font-semibold text-white">
              {farm.name} · {farm.location}
            </div>
          </div>
        ))}
      </MobileCard>

      {/* Registered crops card */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFDCC3] text-[#2F1500]">
              <Sprout className="h-5 w-5" />
            </div>
            <h3 className="truncate text-lg leading-6 font-semibold text-[#121C2A]">
              {t('registeredCrops')} ({myCrops.length})
            </h3>
          </div>
          <button
            type="button"
            aria-label={`${t('registeredCrops')} ${t('listen')}`}
            onClick={() =>
              readOut(
                'crops',
                `${t('registeredCrops')}: ${myCrops.map((c) => c.cropName).join(', ') || '—'}`,
              )
            }
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EFF4FF] text-[#0D631B] transition-transform active:scale-95"
          >
            {readingId === 'crops' ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <Wheat className="h-6 w-6" />
            )}
          </button>
        </div>

        {myCrops.length === 0 ? (
          <p className="text-sm text-[#40493D]">{t('noCropsYet')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {myCrops.map((crop) => (
              <div
                key={crop.id}
                className="flex flex-col items-center justify-center gap-2 rounded-xl bg-[#EFF4FF] p-4 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#A3F69C] text-[#002204] shadow-sm">
                  <Sprout className="h-7 w-7" />
                </div>
                <span className="text-lg leading-6 font-semibold text-[#121C2A]">
                  {crop.cropName}
                </span>
                <Pill tone="secondary">{crop.variety}</Pill>
              </div>
            ))}
          </div>
        )}
      </MobileCard>

      {/* Land parcels */}
      <MobileCard className="flex flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg leading-6 font-semibold text-[#121C2A]">
            {t('registeredFarms')} ({myFarms.length})
          </h3>
          <Button
            size="sm"
            onClick={() => {
              setFarmDistrict(primaryFarmer.district);
              setFarmModalOpen(true);
            }}
            className="min-h-[44px] rounded-full px-4"
          >
            <Plus className="h-4 w-4" /> {t('addFarm')}
          </Button>
        </div>

        {myFarms.length === 0 ? (
          <p className="text-sm text-[#40493D]">{t('noFarmsYet')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {myFarms.map((farm) => (
              <li
                key={farm.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#EFF4FF] px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Tractor className="h-5 w-5 shrink-0 text-[#0D631B]" />
                  <div className="min-w-0">
                    <span className="block truncate font-semibold text-[#121C2A]">
                      {farm.name}
                    </span>
                    <span className="block truncate text-xs text-[#40493D]">
                      {farm.location} · {farm.soilType} · {farm.irrigationType}
                    </span>
                  </div>
                </div>
                <span className="font-tabular shrink-0 text-sm font-semibold text-[#121C2A]">
                  {formatNumber(farm.sizeAcres)} ac
                </span>
              </li>
            ))}
          </ul>
        )}
      </MobileCard>

      <Modal open={farmModalOpen} onClose={() => setFarmModalOpen(false)} title="Register Farm Parcel">
        <form onSubmit={handleCreateFarm} className="space-y-4">
          <Input
            label="Farm / Plot Name"
            required
            value={farmName}
            onChange={(e) => setFarmName(e.target.value)}
            placeholder="e.g., East Canal Plot"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Location"
              required
              value={farmLocation}
              onChange={(e) => setFarmLocation(e.target.value)}
              placeholder="Union / Area"
            />
            <Input
              label="District"
              required
              value={farmDistrict}
              onChange={(e) => setFarmDistrict(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Land Size (Acres)"
              type="number"
              step="0.1"
              min="0.1"
              required
              value={sizeAcres}
              onChange={(e) => setSizeAcres(e.target.value)}
            />
            <Input
              label="Soil Type"
              required
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Irrigation"
              value={irrigationType}
              onChange={(e) => setIrrigationType(e.target.value as Farm['irrigationType'])}
              options={[
                { value: 'Tube-well', label: 'Tube-well' },
                { value: 'Canal', label: 'Canal' },
                { value: 'Drip', label: 'Drip' },
                { value: 'Rain-fed', label: 'Rain-fed' },
                { value: 'Mixed', label: 'Mixed' },
              ]}
            />
            <Select
              label="Ownership"
              value={ownershipType}
              onChange={(e) => setOwnershipType(e.target.value as Farm['ownershipType'])}
              options={[
                { value: 'Owned', label: 'Owned' },
                { value: 'Leased', label: 'Leased' },
                { value: 'Shared', label: 'Shared' },
              ]}
            />
          </div>
          <Input
            label="GPS Coordinates (Optional)"
            value={coordinates}
            onChange={(e) => setCoordinates(e.target.value)}
            placeholder="e.g., 24.6712, 89.4190"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setFarmModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Farm</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
