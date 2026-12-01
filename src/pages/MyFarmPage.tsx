import React, { useMemo, useState } from 'react';
import {
  MapPin,
  BadgeCheck,
  Plus,
  Sprout,
  Tractor,
  Landmark,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createFarm } from '@/services/dataService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { MobileCard, Pill, VoiceButton } from '@/components/ui/MobileCard';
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
    return <LoadingSpinner label={t('loading')} />;
  }

  if (!primaryFarmer) {
    return (
      <div className="flex flex-col gap-4">
        <MobileCard>
          <EmptyState
            title={t('noFarmProfileYet')}
            description={t('noFarmProfileDescription')}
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
      showToast(t('farmAdded'));
      setFarmModalOpen(false);
      setFarmName('');
      setFarmLocation('');
      setFarmDistrict('');
      setCoordinates('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : t('farmAddFailed'), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Profile card */}
      <MobileCard className="relative overflow-hidden bg-primary p-5 text-on-primary-container">
        <div
          className="absolute -top-6 -right-6 h-32 w-32 rounded-full bg-primary-fixed/15"
          aria-hidden="true"
        />
        <div className="relative flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-container-lowest text-2xl font-bold text-on-surface shadow-raised">
              {primaryFarmer.fullName.slice(0, 2).toUpperCase()}
            </div>
            {isVerified && (
              <span className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed shadow-raised">
                <BadgeCheck className="h-4 w-4" aria-label={t('verified')} />
              </span>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="truncate text-2xl leading-8 font-semibold tracking-[-0.01em] text-on-primary-container">
                {primaryFarmer.fullName}
              </h2>
              <VoiceButton
                label={`${t('myFarm')} ${t('listen')}`}
                onRead={() =>
                  readOut(
                    'profile',
                    `${primaryFarmer.fullName}, ${primaryFarmer.district}, ${primaryFarmer.village}`,
                  )
                }
                reading={readingId === 'profile'}
                tone="light"
                size="md"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-on-primary-container/15 px-3 py-1 text-xs font-semibold text-on-primary-container">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {isVerified ? t('verifiedBadge') : t('pendingBadge')}
              </span>
              <span className="rounded-full bg-on-primary-container/15 px-3 py-1 text-xs font-semibold text-on-primary-container">
                {primaryFarmer.phone}
              </span>
            </div>
          </div>
        </div>
      </MobileCard>

      {/* Land area card */}
      <MobileCard className="flex items-center justify-between gap-4 p-5">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-on-primary-fixed">
            <Landmark className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs leading-4 font-medium text-on-surface-variant">
              {t('parcelCount')}
            </span>
            <span className="font-tabular truncate text-xl leading-7 font-semibold text-on-surface">
              {formatNumber(totalAcres)} {t('acres')}
            </span>
          </div>
        </div>
        <VoiceButton
          label={`${t('parcelCount')} ${t('listen')}`}
          onRead={() =>
            readOut('land', `${t('parcelCount')} ${formatNumber(totalAcres)} ${t('acres')}`)
          }
          reading={readingId === 'land'}
          tone="light"
        />
      </MobileCard>

      {/* Location card */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed text-on-secondary-fixed">
              <MapPin className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="text-xs leading-4 font-medium text-on-surface-variant">
                {t('location')}
              </span>
              <span className="truncate text-xl leading-7 font-semibold text-on-surface">
                {primaryFarmer.district}, {primaryFarmer.village}
              </span>
            </div>
          </div>
          <VoiceButton
            label={`${t('location')} ${t('listen')}`}
            onRead={() =>
              readOut(
                'location',
                `${t('location')} ${primaryFarmer.district}, ${primaryFarmer.village}`,
              )
            }
            reading={readingId === 'location'}
            tone="light"
          />
        </div>

        {myFarms.map((farm) => (
          <div
            key={farm.id}
            className="flex h-24 items-center justify-center rounded-xl bg-surface-container bg-cover bg-center text-center"
          >
            <div className="rounded-lg bg-on-surface/70 px-3 py-1.5 text-xs font-semibold text-white">
              {farm.name} · {farm.location}
            </div>
          </div>
        ))}
      </MobileCard>

      {/* Registered crops card */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tertiary-fixed text-on-tertiary-fixed">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="truncate text-lg leading-6 font-semibold text-on-surface">
              {t('registeredCrops')} ({myCrops.length})
            </h3>
          </div>
          <VoiceButton
            label={`${t('registeredCrops')} ${t('listen')}`}
            onRead={() =>
              readOut(
                'crops',
                `${t('registeredCrops')}: ${myCrops.map((c) => c.cropName).join(', ') || '—'}`,
              )
            }
            reading={readingId === 'crops'}
            tone="light"
          />
        </div>

        {myCrops.length === 0 ? (
          <p className="text-sm text-on-surface-variant">{t('noCropsYet')}</p>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {myCrops.map((crop) => (
              <div
                key={crop.id}
                className="flex flex-col items-center justify-center gap-2 rounded-xl bg-surface-container-low p-4 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed shadow-raised">
                  <Sprout className="h-7 w-7" aria-hidden="true" />
                </div>
                <span className="text-lg leading-6 font-semibold text-on-surface">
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
          <h3 className="text-lg leading-6 font-semibold text-on-surface">
            {t('registeredFarms')} ({myFarms.length})
          </h3>
          <Button
            size="sm"
            onClick={() => {
              setFarmDistrict(primaryFarmer.district);
              setFarmModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('addFarm')}
          </Button>
        </div>

        {myFarms.length === 0 ? (
          <p className="text-sm text-on-surface-variant">{t('noFarmsYet')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {myFarms.map((farm) => (
              <li
                key={farm.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Tractor className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <div className="min-w-0">
                    <span className="block truncate font-semibold text-on-surface">
                      {farm.name}
                    </span>
                    <span className="block truncate text-xs text-on-surface-variant">
                      {farm.location} · {farm.soilType} · {farm.irrigationType}
                    </span>
                  </div>
                </div>
                <span className="font-tabular shrink-0 text-sm font-semibold text-on-surface">
                  {formatNumber(farm.sizeAcres)} ac
                </span>
              </li>
            ))}
          </ul>
        )}
      </MobileCard>

      <Modal
        open={farmModalOpen}
        onClose={() => setFarmModalOpen(false)}
        title={t('registerFarmParcel')}
      >
        <form onSubmit={handleCreateFarm} className="space-y-4">
          <Input
            label={t('farmNameLabel')}
            required
            value={farmName}
            onChange={(e) => setFarmName(e.target.value)}
            placeholder={t('farmNamePlaceholder')}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('farmLocationLabel')}
              required
              value={farmLocation}
              onChange={(e) => setFarmLocation(e.target.value)}
              placeholder={t('farmLocationPlaceholder')}
            />
            <Input
              label={t('districtLabel')}
              required
              value={farmDistrict}
              onChange={(e) => setFarmDistrict(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('landSizeLabel')}
              type="number"
              step="0.1"
              min="0.1"
              required
              value={sizeAcres}
              onChange={(e) => setSizeAcres(e.target.value)}
            />
            <Input
              label={t('soilTypeLabel')}
              required
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label={t('irrigationLabel')}
              value={irrigationType}
              onChange={(e) => setIrrigationType(e.target.value as Farm['irrigationType'])}
              options={[
                { value: 'Tube-well', label: t('irrigationTubeWell') },
                { value: 'Canal', label: t('irrigationCanal') },
                { value: 'Drip', label: t('irrigationDrip') },
                { value: 'Rain-fed', label: t('irrigationRainFed') },
                { value: 'Mixed', label: t('irrigationMixed') },
              ]}
            />
            <Select
              label={t('ownershipLabel')}
              value={ownershipType}
              onChange={(e) => setOwnershipType(e.target.value as Farm['ownershipType'])}
              options={[
                { value: 'Owned', label: t('ownershipOwned') },
                { value: 'Leased', label: t('ownershipLeased') },
                { value: 'Shared', label: t('ownershipShared') },
              ]}
            />
          </div>
          <Input
            label={t('gpsCoordinatesLabel')}
            value={coordinates}
            onChange={(e) => setCoordinates(e.target.value)}
            placeholder={t('gpsCoordinatesPlaceholder')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setFarmModalOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit">{t('addFarm')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
