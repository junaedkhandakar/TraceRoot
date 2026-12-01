import React, { useMemo, useState } from 'react';
import { Plus, Sprout, ClipboardList, CheckSquare } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createActivity, createCrop, updateCrop } from '@/services/dataService';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { ActivityType, CropStatus } from '@/types/domain';
import { formatCurrency, formatDate, formatNumber, toTitleLabel } from '@/utils/format';

export function CropsPage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [statusFilter, setStatusFilter] = useState('all');
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [activityCropId, setActivityCropId] = useState<string | null>(null);
  const [harvestCropId, setHarvestCropId] = useState<string | null>(null);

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
      if (statusFilter !== 'all' && crop.status !== statusFilter) return false;
      return true;
    });
  }, [db, user, statusFilter]);

  if (!db || !user) {
    return <LoadingSpinner label="Loading crop records..." />;
  }

  const totalEstYield = visibleCrops.reduce((s, c) => s + c.estimatedYieldKg, 0);
  const totalActualYield = visibleCrops.reduce((s, c) => s + (c.actualYieldKg ?? 0), 0);
  const totalAcres = visibleCrops.reduce((s, c) => s + c.areaAcres, 0);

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
    showToast(`Crop "${cropName} (${variety})" registered.`);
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
    showToast(!current ? 'Listed in buyer marketplace.' : 'Removed from marketplace.');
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
    showToast('Agricultural activity logged.');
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
    showToast('Harvest yield recorded.');
    setHarvestCropId(null);
    setActualYieldKg('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1C30]">
            {t('cropsTitle')}
          </h1>
          <p className="text-sm text-[#64748B]">{t('cropsSub')}</p>
        </div>
        <Button onClick={() => setCropModalOpen(true)} disabled={availableFarms.length === 0}>
          <Plus className="h-4 w-4" /> {t('addCrop')}
        </Button>
      </div>

      {/* Productivity Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-xs font-semibold text-[#64748B]">{t('cultivatedArea')}</p>
            <p className="font-tabular mt-1.5 text-3xl font-bold text-[#0B1C30]">
              {formatNumber(totalAcres)}{' '}
              <span className="text-sm font-semibold text-[#64748B]">{t('acres')}</span>
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs font-semibold text-[#64748B]">{t('estYield')}</p>
            <p className="font-tabular mt-1.5 text-3xl font-bold text-[#0B1C30]">
              {formatNumber(totalEstYield)}{' '}
              <span className="text-sm font-semibold text-[#64748B]">kg</span>
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-xs font-semibold text-[#64748B]">{t('actualYield')}</p>
            <p className="font-tabular mt-1.5 text-3xl font-bold text-[#047857]">
              {formatNumber(totalActualYield)}{' '}
              <span className="text-sm font-semibold text-[#64748B]">kg</span>
            </p>
          </CardBody>
        </Card>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-60">
          <Select
            aria-label="Filter crops by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Crop Statuses' },
              { value: 'planned', label: 'Planned' },
              { value: 'planted', label: 'Planted' },
              { value: 'growing', label: 'Growing' },
              { value: 'harvested', label: 'Harvested' },
              { value: 'sold', label: 'Sold' },
            ]}
          />
        </div>
      </div>

      {visibleCrops.length === 0 ? (
        <EmptyState
          title="No crop records found"
          description="Register a crop on one of your farms to start tracking cultivation activities."
        />
      ) : (
        <div className="space-y-4">
          {visibleCrops.map((crop) => {
            const farm = db.farms.find((f) => f.id === crop.farmId);
            const farmer = db.farmers.find((f) => f.id === crop.farmerId);
            const activities = db.activities.filter((a) => a.cropId === crop.id);
            const totalCost = activities.reduce((s, a) => s + (a.costUsd ?? 0), 0);

            return (
              <Card key={crop.id}>
                <CardHeader
                  title={`${crop.cropName} — ${crop.variety}`}
                  subtitle={`${farm?.name ?? 'Farm'} (${farmer?.fullName ?? 'Farmer'}) · Season: ${crop.season}`}
                  action={
                    <div className="flex flex-wrap items-center gap-2">
                      <DemoBadge show={crop.isDemo} />
                      <Badge
                        variant={
                          crop.status === 'harvested' || crop.status === 'sold'
                            ? 'success'
                            : 'info'
                        }
                      >
                        {toTitleLabel(crop.status)}
                      </Badge>
                    </div>
                  }
                />
                <CardBody className="space-y-4">
                  <div className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3">
                      <span className="text-[#64748B]">Area & Planting</span>
                      <p className="font-tabular mt-1 font-semibold text-[#0B1C30]">
                        {formatNumber(crop.areaAcres)} ac · {formatDate(crop.plantingDate)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3">
                      <span className="text-[#64748B]">Estimated vs Actual Yield</span>
                      <p className="font-tabular mt-1 font-semibold text-[#0B1C30]">
                        {formatNumber(crop.estimatedYieldKg)} kg est. /{' '}
                        {crop.actualYieldKg ? `${formatNumber(crop.actualYieldKg)} kg` : 'Pending'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3">
                      <span className="text-[#64748B]">Market Availability</span>
                      <p className="font-tabular mt-1 font-semibold text-[#0B1C30]">
                        {formatNumber(crop.availableForSaleKg)} kg{' '}
                        {crop.pricePerKgUsd ? `@ ${formatCurrency(crop.pricePerKgUsd)}/kg` : ''}
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3">
                      <span className="text-[#64748B]">Recorded Input Costs</span>
                      <p className="font-tabular mt-1 font-semibold text-[#0B1C30]">
                        {formatCurrency(totalCost)} ({activities.length} logs)
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E7E5E0]/80 pt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActivityCropId(crop.id)}
                    >
                      <ClipboardList className="h-3.5 w-3.5" /> {t('logActivity')}
                    </Button>
                    {crop.status !== 'harvested' && crop.status !== 'sold' && (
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
                      <Sprout className="h-3.5 w-3.5" />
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

                  {activities.length > 0 && (
                    <div className="space-y-1.5 border-t border-[#E7E5E0]/80 pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Cultivation History
                      </p>
                      {activities.map((act) => (
                        <div
                          key={act.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E7E5E0]/60 bg-[#FAF8F5] px-3 py-2 text-xs"
                        >
                          <div>
                            <span className="font-semibold text-[#047857]">
                              {toTitleLabel(act.activityType)}
                            </span>
                            <span className="font-tabular text-[#64748B]">
                              {' '}
                              · {formatDate(act.date)} ·{' '}
                            </span>
                            <span className="text-[#0B1C30]">{act.description}</span>
                          </div>
                          <span className="font-tabular text-[#64748B]">
                            {act.quantityUsed ? `${act.quantityUsed} · ` : ''}
                            {act.costUsd ? formatCurrency(act.costUsd) : ''}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardBody>
              </Card>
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
