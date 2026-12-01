import React, { useMemo, useState } from 'react';
import {
  Plus,
  Sprout,
  ClipboardList,
  CheckSquare,
  Wheat,
  Package,
  ChevronRight,
  Loader2,
  Store,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createActivity, createCrop, updateCrop } from '@/services/dataService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { MobileCard, MobileCardHeader, Pill, StatTile } from '@/components/ui/MobileCard';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { ActivityType, CropRecord, CropStatus } from '@/types/domain';
import { formatNumber } from '@/utils/format';

const KG_PER_MAN = 37.5;

/**
 * Mobile-first crop list. Mirrors the TraceRoot "Verdant Ledger" reference:
 * a hero header row, one card per crop and a 3-up stat tile strip.
 */
export function CropsPage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [activityCropId, setActivityCropId] = useState<string | null>(null);
  const [harvestCropId, setHarvestCropId] = useState<string | null>(null);
  const [readingTip, setReadingTip] = useState<string | null>(null);

  const [farmId, setFarmId] = useState('');
  const [cropName, setCropName] = useState('');
  const [variety, setVariety] = useState('');
  const [season, setSeason] = useState('Rabi 2026');
  const [areaAcres, setAreaAcres] = useState('2.0');
  const [plantingDate, setPlantingDate] = useState('2026-11-15');
  const [expectedHarvestDate, setExpectedHarvestDate] = useState('2027-02-20');
  const [estimatedYieldKg, setEstimatedYieldKg] = useState('4500');
  const [pricePerKgUsd, setPricePerKgUsd] = useState('0.45');
  const [isListedInMarket, setIsListedInMarket] = useState(true);

  const [activityType, setActivityType] = useState<ActivityType>('irrigation');
  const [activityDate, setActivityDate] = useState('2026-12-01');
  const [activityDesc, setActivityDesc] = useState('');
  const [quantityUsed, setQuantityUsed] = useState('');
  const [costUsd, setCostUsd] = useState('0');

  const [actualYieldKg, setActualYieldKg] = useState('');
  const [actualHarvestDate, setActualHarvestDate] = useState('2026-12-01');

  const availableFarms = useMemo(() => {
    if (!db || !user) return [];
    if (user.role === 'admin') return db.farms;
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.farms.filter((f) => myFarmerIds.includes(f.farmerId));
  }, [db, user]);

  const visibleCrops = useMemo(() => {
    if (!db || !user) return [];
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.crops.filter((crop) => {
      if (user.role === 'farmer' && !myFarmerIds.includes(crop.farmerId)) return false;
      return true;
    });
  }, [db, user]);

  if (!db || !user) {
    return <LoadingSpinner label={t('loading')} />;
  }

  const activeCrops = visibleCrops.filter((c) => c.status !== 'sold').length;

  /** Reads a short agronomy tip aloud (simulated voice feedback). */
  const readTip = (cropId: string, text: string) => {
    setReadingTip(cropId);
    showToast(text);
    window.setTimeout(() => setReadingTip((current) => (current === cropId ? null : current)), 1800);
  };

  const tipForCrop = (crop: CropRecord): string => {
    const daysToHarvest = Math.ceil(
      (new Date(crop.expectedHarvestDate).getTime() - Date.now()) / 86_400_000,
    );
    if (daysToHarvest <= 3) return `${t('harvestOn')}: ${t('todayAfternoon')}`;
    if (daysToHarvest <= 14) return `${t('fertiliserTip')} - ${daysToHarvest} ${t('inDays')}`;
    return `${t('irrigationTip')} - ${t('todayAfternoon')}`;
  };

  const statusLabel = (status: CropStatus): string => {
    switch (status) {
      case 'planned':
        return t('statusPlanned');
      case 'planted':
        return t('statusPlanted');
      case 'growing':
        return t('statusGrowing');
      case 'harvested':
        return t('statusHarvested');
      case 'sold':
        return t('statusSold');
    }
  };

  const handleCreateCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedFarmId = farmId || availableFarms[0]?.id;
    const farm = db.farms.find((f) => f.id === selectedFarmId);
    if (!farm) {
      showToast(t('registerFarmFirst'), 'error');
      return;
    }
    const estYield = Math.max(1, Number(estimatedYieldKg) || 1000);
    await createCrop({
      farmId: farm.id,
      farmerId: farm.farmerId,
      cropName,
      variety,
      season,
      areaAcres: Math.max(0.1, Number(areaAcres) || 1),
      plantingDate,
      expectedHarvestDate,
      estimatedYieldKg: estYield,
      availableForSaleKg: estYield,
      pricePerKgUsd: Number(pricePerKgUsd) || undefined,
      status: 'planted',
      isListedInMarket,
    });
    await refreshDb();
    showToast(t('addCropSuccess'));
    setCropModalOpen(false);
    setCropName('');
    setVariety('');
  };

  const handleStatusChange = async (cropId: string, status: CropStatus) => {
    await updateCrop(cropId, { status });
    await refreshDb();
    showToast(t('cropStatusUpdated'));
  };

  const handleToggleMarket = async (cropId: string, current: boolean) => {
    await updateCrop(cropId, { isListedInMarket: !current });
    await refreshDb();
    showToast(t('marketToggled'));
  };

  const handleAddActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityCropId) return;
    const crop = db.crops.find((c) => c.id === activityCropId);
    if (!crop) return;

    await createActivity({
      cropId: crop.id,
      farmId: crop.farmId,
      farmerId: crop.farmerId,
      activityType,
      date: activityDate,
      description: activityDesc,
      quantityUsed: quantityUsed || undefined,
      costUsd: Number(costUsd) || 0,
      recordedBy: user.name,
    });
    await refreshDb();
    showToast(t('activityLogged'));
    setActivityCropId(null);
    setActivityDesc('');
    setQuantityUsed('');
    setCostUsd('0');
  };

  const handleRecordHarvest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!harvestCropId) return;
    const yieldVal = Math.max(0, Number(actualYieldKg) || 0);
    await updateCrop(harvestCropId, {
      status: 'harvested',
      actualYieldKg: yieldVal,
      availableForSaleKg: yieldVal,
      actualHarvestDate,
    });
    await refreshDb();
    showToast(t('harvestSaved'));
    setHarvestCropId(null);
    setActualYieldKg('');
  };

  const activityOptions: { value: ActivityType; label: string }[] = [
    { value: 'land_prep', label: t('activityLandPrep') },
    { value: 'planting', label: t('activityPlanting') },
    { value: 'irrigation', label: t('activityIrrigation') },
    { value: 'fertilization', label: t('activityFertilization') },
    { value: 'pest_control', label: t('activityPestControl') },
    { value: 'inspection', label: t('activityInspection') },
    { value: 'harvest', label: t('activityHarvest') },
  ];

  const statusOptions: { value: CropStatus; label: string }[] = [
    { value: 'planned', label: t('statusPlanned') },
    { value: 'planted', label: t('statusPlanted') },
    { value: 'growing', label: t('statusGrowing') },
    { value: 'harvested', label: t('statusHarvested') },
    { value: 'sold', label: t('statusSold') },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Hero header row */}
      <MobileCardHeader
        icon={<Sprout className="h-6 w-6" />}
        title={t('myCrops')}
        subtitle={`${activeCrops} ${t('activeCropsCount')}`}
        action={
          <Button
            onClick={() => setCropModalOpen(true)}
            disabled={availableFarms.length === 0}
            className="shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> {t('addCrop')}
          </Button>
        }
      />

      {visibleCrops.length === 0 ? (
        <EmptyState
          title={t('noCropsTitle')}
          description={t('noCropsDescription')}
          action={
            <Button onClick={() => setCropModalOpen(true)} disabled={availableFarms.length === 0}>
              <Plus className="h-4 w-4" aria-hidden="true" /> {t('addCrop')}
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {visibleCrops.map((crop) => {
            const farm = db.farms.find((f) => f.id === crop.farmId);
            const isHarvested = crop.status === 'harvested' || crop.status === 'sold';
            const tip = tipForCrop(crop);

            return (
              <MobileCard key={crop.id} className="overflow-hidden">
                {/* Crop banner */}
                <div className="relative bg-surface-container px-4 py-5">
                  <div className="absolute top-3 right-3">
                    <Pill tone={isHarvested ? 'neutral' : 'primary'}>
                      <span
                        className={`h-2 w-2 rounded-full ${isHarvested ? 'bg-on-surface-muted' : 'bg-primary'}`}
                        aria-hidden="true"
                      />
                      {isHarvested ? statusLabel(crop.status) : t('activeCropsCount')}
                    </Pill>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1 pr-28">
                    <h2 className="truncate text-2xl leading-8 font-semibold tracking-[-0.01em] text-on-surface">
                      {crop.cropName}
                    </h2>
                    <span className="text-sm leading-5 text-on-surface-variant">
                      {crop.variety} · {crop.season}
                    </span>
                    <span className="font-tabular mt-1 w-fit rounded-lg bg-on-surface/70 px-2 py-1 text-xs font-semibold text-white">
                      {t('landParcel')}: {formatNumber(crop.areaAcres)} {t('acres')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-4 p-4">
                  {/* 3-up stat tiles */}
                  <div className="grid grid-cols-3 gap-2">
                    <StatTile
                      icon={<Sprout className="h-5 w-5" />}
                      iconClass="bg-primary-fixed text-on-primary-fixed"
                      label={t('plantedOn')}
                      value={new Date(crop.plantingDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    />
                    <StatTile
                      icon={<Wheat className="h-5 w-5" />}
                      iconClass="bg-tertiary-fixed text-on-tertiary-fixed"
                      label={t('harvestOn')}
                      value={new Date(crop.expectedHarvestDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    />
                    <StatTile
                      icon={<Package className="h-5 w-5" />}
                      iconClass="bg-secondary-fixed text-on-secondary-fixed"
                      label={t('estimatedYield')}
                      value={`${formatNumber(crop.estimatedYieldKg / KG_PER_MAN)} m`}
                    />
                  </div>

                  {/* Voice tip button */}
                  <button
                    type="button"
                    onClick={() => readTip(crop.id, tip)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-2 rounded-xl bg-secondary-fixed px-4 py-2 text-left transition-transform active:scale-[0.98]"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tertiary text-white">
                        {readingTip === crop.id ? (
                          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Wheat className="h-5 w-5" aria-hidden="true" />
                        )}
                      </span>
                      <span className="truncate text-base leading-6 font-semibold text-on-secondary-fixed">
                        {tip}
                      </span>
                    </span>
                    <ChevronRight
                      className="h-5 w-5 shrink-0 text-on-secondary-fixed-variant"
                      aria-hidden="true"
                    />
                  </button>

                  {/* Secondary metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                    <span className="rounded-full bg-surface-container px-2.5 py-1 font-semibold">
                      {farm?.name ?? t('myFarm')}
                    </span>
                    {crop.pricePerKgUsd ? (
                      <span className="font-tabular rounded-full bg-surface-container px-2.5 py-1 font-semibold">
                        ${crop.pricePerKgUsd}/kg
                      </span>
                    ) : null}
                    {crop.isListedInMarket && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-container px-2.5 py-1 font-semibold text-on-success-container">
                        <Store className="h-3 w-3" aria-hidden="true" /> {t('sellProduce')}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActivityCropId(crop.id)}
                    >
                      <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" /> {t('logActivity')}
                    </Button>
                    {!isHarvested && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setHarvestCropId(crop.id);
                          setActualYieldKg(String(crop.estimatedYieldKg));
                        }}
                      >
                        <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />{' '}
                        {t('recordHarvest')}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleMarket(crop.id, crop.isListedInMarket)}
                    >
                      {crop.isListedInMarket ? t('unlistFromMarket') : t('listInMarket')}
                    </Button>
                    <div className="ml-auto w-40">
                      <Select
                        aria-label={`${t('changeStatusFor')} ${crop.cropName}`}
                        value={crop.status}
                        onChange={(e) =>
                          handleStatusChange(crop.id, e.target.value as CropStatus)
                        }
                        options={statusOptions}
                      />
                    </div>
                  </div>
                </div>
              </MobileCard>
            );
          })}
        </div>
      )}

      <Modal
        open={cropModalOpen}
        onClose={() => setCropModalOpen(false)}
        title={t('registerNewCrop')}
      >
        <form onSubmit={handleCreateCrop} className="space-y-4">
          <Select
            label={t('farmParcelLabel')}
            value={farmId || availableFarms[0]?.id || ''}
            onChange={(e) => setFarmId(e.target.value)}
            options={availableFarms.map((f) => ({
              value: f.id,
              label: `${f.name} (${f.district}, ${f.sizeAcres} ac)`,
            }))}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('cropNameLabel')}
              required
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder={t('cropNamePlaceholder')}
            />
            <Input
              label={t('varietyLabel')}
              required
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              placeholder={t('varietyPlaceholder')}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('seasonLabel')}
              required
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            />
            <Input
              label={t('areaAcresLabel')}
              type="number"
              step="0.1"
              min="0.1"
              required
              value={areaAcres}
              onChange={(e) => setAreaAcres(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('plantingDateLabel')}
              type="date"
              required
              value={plantingDate}
              onChange={(e) => setPlantingDate(e.target.value)}
            />
            <Input
              label={t('expectedHarvestLabel')}
              type="date"
              required
              value={expectedHarvestDate}
              onChange={(e) => setExpectedHarvestDate(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('estimatedYieldLabel')}
              type="number"
              min="1"
              required
              value={estimatedYieldKg}
              onChange={(e) => setEstimatedYieldKg(e.target.value)}
            />
            <Input
              label={t('pricePerKgLabel')}
              type="number"
              step="0.01"
              min="0"
              value={pricePerKgUsd}
              onChange={(e) => setPricePerKgUsd(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2.5 text-sm text-on-surface">
            <input
              type="checkbox"
              checked={isListedInMarket}
              onChange={(e) => setIsListedInMarket(e.target.checked)}
              className="h-5 w-5 rounded border-border-strong text-primary accent-primary"
            />
            {t('listInMarketplace')}
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCropModalOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit">{t('saveCrop')}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(activityCropId)}
        onClose={() => setActivityCropId(null)}
        title={t('logActivityTitle')}
      >
        <form onSubmit={handleAddActivity} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label={t('activityTypeLabel')}
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as ActivityType)}
              options={activityOptions}
            />
            <Input
              label={t('activityDateLabel')}
              type="date"
              required
              value={activityDate}
              onChange={(e) => setActivityDate(e.target.value)}
            />
          </div>
          <Textarea
            label={t('descriptionLabel')}
            required
            value={activityDesc}
            onChange={(e) => setActivityDesc(e.target.value)}
            placeholder={t('descriptionPlaceholder')}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('quantityUsedLabel')}
              value={quantityUsed}
              onChange={(e) => setQuantityUsed(e.target.value)}
              placeholder={t('quantityPlaceholder')}
            />
            <Input
              label={t('costUsdLabel')}
              type="number"
              step="0.01"
              min="0"
              value={costUsd}
              onChange={(e) => setCostUsd(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setActivityCropId(null)}>
              {t('cancel')}
            </Button>
            <Button type="submit">{t('logActivityBtn')}</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(harvestCropId)}
        onClose={() => setHarvestCropId(null)}
        title={t('recordHarvestTitle')}
      >
        <form onSubmit={handleRecordHarvest} className="space-y-4">
          <Input
            label={t('actualYieldLabel')}
            type="number"
            min="1"
            required
            value={actualYieldKg}
            onChange={(e) => setActualYieldKg(e.target.value)}
          />
          <Input
            label={t('harvestDateLabel')}
            type="date"
            required
            value={actualHarvestDate}
            onChange={(e) => setActualHarvestDate(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setHarvestCropId(null)}>
              {t('cancel')}
            </Button>
            <Button type="submit">{t('saveHarvest')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
