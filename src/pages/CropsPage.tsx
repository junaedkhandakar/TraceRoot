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
import { formatNumber, toTitleLabel } from '@/utils/format';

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
    return <LoadingSpinner label="Loading crop records..." />;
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

  const handleCreateCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedFarmId = farmId || availableFarms[0]?.id;
    const farm = db.farms.find((f) => f.id === selectedFarmId);
    if (!farm) {
      showToast('Please register a farm first before adding crops.', 'error');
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
    showToast(`Crop status updated to ${toTitleLabel(status)}.`);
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
            className="min-h-[44px] shrink-0 rounded-full px-4 text-sm"
          >
            <Plus className="h-4 w-4" /> {t('addCrop')}
          </Button>
        }
      />

      {visibleCrops.length === 0 ? (
        <EmptyState
          title="No crop records found"
          description="Register a crop on one of your farms to start tracking cultivation activities."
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
                <div className="relative bg-[#E6EEFF] px-4 py-5">
                  <div className="absolute top-3 right-3">
                    <Pill tone="primary">
                      <span className="h-2 w-2 rounded-full bg-[#0D631B]" />
                      {isHarvested ? toTitleLabel(crop.status) : t('activeCropsCount')}
                    </Pill>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1 pr-24">
                    <h2 className="truncate text-2xl leading-8 font-semibold tracking-[-0.01em] text-[#121C2A]">
                      {crop.cropName}
                    </h2>
                    <span className="text-sm leading-5 text-[#40493D]">
                      {crop.variety} · {crop.season}
                    </span>
                    <span className="mt-1 w-fit rounded-lg bg-[#121C2A]/70 px-2 py-1 text-xs font-semibold text-white">
                      {t('landParcel')}: {formatNumber(crop.areaAcres)} {t('acres')}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-4 p-4">
                  {/* 3-up stat tiles */}
                  <div className="grid grid-cols-3 gap-2">
                    <StatTile
                      icon={<Sprout className="h-5 w-5" />}
                      iconClass="bg-[#A3F69C]/60 text-[#002204]"
                      label={t('plantedOn')}
                      value={new Date(crop.plantingDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    />
                    <StatTile
                      icon={<Wheat className="h-5 w-5" />}
                      iconClass="bg-[#FFDCC3]/70 text-[#2F1500]"
                      label={t('harvestOn')}
                      value={new Date(crop.expectedHarvestDate).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    />
                    <StatTile
                      icon={<Package className="h-5 w-5" />}
                      iconClass="bg-[#FFDBCE] text-[#2B160F]"
                      label={t('estimatedYield')}
                      value={`${formatNumber(crop.estimatedYieldKg / KG_PER_MAN)} m`}
                    />
                  </div>

                  {/* Voice tip button */}
                  <button
                    type="button"
                    onClick={() => readTip(crop.id, tip)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-2 rounded-xl bg-[#FFDCC3] px-4 py-2 text-left transition-transform active:scale-[0.98]"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#844500] text-white">
                        {readingTip === crop.id ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Wheat className="h-5 w-5" />
                        )}
                      </span>
                      <span className="truncate text-lg leading-6 font-semibold text-[#2F1500]">
                        {tip}
                      </span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-[#6E3900]" />
                  </button>

                  {/* Secondary metadata */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#40493D]">
                    <span className="rounded-full bg-[#EFF4FF] px-2.5 py-1 font-semibold">
                      {farm?.name ?? 'Farm'}
                    </span>
                    {crop.pricePerKgUsd ? (
                      <span className="rounded-full bg-[#EFF4FF] px-2.5 py-1 font-semibold">
                        ${crop.pricePerKgUsd}/kg
                      </span>
                    ) : null}
                    {crop.isListedInMarket && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5E9] px-2.5 py-1 font-semibold text-[#2E7D32]">
                        <Store className="h-3 w-3" /> {t('sellProduce')}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 border-t border-[#EFF4FF] pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActivityCropId(crop.id)}
                    >
                      <ClipboardList className="h-3.5 w-3.5" /> {t('logActivity')}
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
                        <CheckSquare className="h-3.5 w-3.5" /> {t('recordHarvest')}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleToggleMarket(crop.id, crop.isListedInMarket)}
                    >
                      {crop.isListedInMarket ? t('unlistFromMarket') : t('listInMarket')}
                    </Button>
                    <div className="ml-auto w-36">
                      <Select
                        aria-label={`Change status for ${crop.cropName}`}
                        value={crop.status}
                        onChange={(e) =>
                          handleStatusChange(crop.id, e.target.value as CropStatus)
                        }
                        options={[
                          { value: 'planned', label: 'Planned' },
                          { value: 'planted', label: 'Planted' },
                          { value: 'growing', label: 'Growing' },
                          { value: 'harvested', label: 'Harvested' },
                          { value: 'sold', label: 'Sold' },
                        ]}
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
        title="Register New Crop"
      >
        <form onSubmit={handleCreateCrop} className="space-y-4">
          <Select
            label="Farm Parcel"
            value={farmId || availableFarms[0]?.id || ''}
            onChange={(e) => setFarmId(e.target.value)}
            options={availableFarms.map((f) => ({
              value: f.id,
              label: `${f.name} (${f.district}, ${f.sizeAcres} ac)`,
            }))}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Crop Name"
              required
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              placeholder="e.g., Aromatic Rice"
            />
            <Input
              label="Variety"
              required
              value={variety}
              onChange={(e) => setVariety(e.target.value)}
              placeholder="e.g., Chinigura"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Season"
              required
              value={season}
              onChange={(e) => setSeason(e.target.value)}
            />
            <Input
              label="Area (Acres)"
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
              label="Planting Date"
              type="date"
              required
              value={plantingDate}
              onChange={(e) => setPlantingDate(e.target.value)}
            />
            <Input
              label="Expected Harvest Date"
              type="date"
              required
              value={expectedHarvestDate}
              onChange={(e) => setExpectedHarvestDate(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Estimated Yield (kg)"
              type="number"
              min="1"
              required
              value={estimatedYieldKg}
              onChange={(e) => setEstimatedYieldKg(e.target.value)}
            />
            <Input
              label="Indicative Price (USD/kg)"
              type="number"
              step="0.01"
              min="0"
              value={pricePerKgUsd}
              onChange={(e) => setPricePerKgUsd(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#0B1C30]">
            <input
              type="checkbox"
              checked={isListedInMarket}
              onChange={(e) => setIsListedInMarket(e.target.checked)}
              className="rounded border-[#E7E5E0] text-[#0D2818]"
            />
            List produce in Corporate Buyer Marketplace
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCropModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Crop</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(activityCropId)}
        onClose={() => setActivityCropId(null)}
        title="Log Agricultural Activity"
      >
        <form onSubmit={handleAddActivity} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Activity Type"
              value={activityType}
              onChange={(e) => setActivityType(e.target.value as ActivityType)}
              options={[
                { value: 'land_prep', label: 'Land Preparation' },
                { value: 'planting', label: 'Planting' },
                { value: 'irrigation', label: 'Irrigation' },
                { value: 'fertilization', label: 'Fertilization' },
                { value: 'pest_control', label: 'Pest Control' },
                { value: 'inspection', label: 'Field Inspection' },
                { value: 'harvest', label: 'Harvest' },
              ]}
            />
            <Input
              label="Activity Date"
              type="date"
              required
              value={activityDate}
              onChange={(e) => setActivityDate(e.target.value)}
            />
          </div>
          <Textarea
            label="Description"
            required
            value={activityDesc}
            onChange={(e) => setActivityDesc(e.target.value)}
            placeholder="Describe what was applied or observed..."
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Quantity / Input Used"
              value={quantityUsed}
              onChange={(e) => setQuantityUsed(e.target.value)}
              placeholder="e.g., 50 kg Urea"
            />
            <Input
              label="Cost (USD)"
              type="number"
              step="0.01"
              min="0"
              value={costUsd}
              onChange={(e) => setCostUsd(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setActivityCropId(null)}>
              Cancel
            </Button>
            <Button type="submit">Log Activity</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(harvestCropId)}
        onClose={() => setHarvestCropId(null)}
        title="Record Harvest Output"
      >
        <form onSubmit={handleRecordHarvest} className="space-y-4">
          <Input
            label="Actual Harvested Quantity (kg)"
            type="number"
            min="1"
            required
            value={actualYieldKg}
            onChange={(e) => setActualYieldKg(e.target.value)}
          />
          <Input
            label="Harvest Date"
            type="date"
            required
            value={actualHarvestDate}
            onChange={(e) => setActualHarvestDate(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setHarvestCropId(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Harvest</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
