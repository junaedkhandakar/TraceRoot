import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, ExternalLink, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createBatch, updateBatchQuality } from '@/services/dataService';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { QualityGrade } from '@/types/domain';
import { formatDate, formatNumber } from '@/utils/format';

export function TraceabilityPage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [verifyBatchId, setVerifyBatchId] = useState<string | null>(null);

  const [cropId, setCropId] = useState('');
  const [quantityKg, setQuantityKg] = useState('1000');
  const [harvestDate, setHarvestDate] = useState('2026-11-25');
  const [storageLocation, setStorageLocation] = useState('');

  const [qualityGrade, setQualityGrade] = useState<QualityGrade>('Grade A');
  const [qualityNotes, setQualityNotes] = useState('');

  const eligibleCrops = useMemo(() => {
    if (!db || !user) return [];
    if (user.role === 'admin') return db.crops;
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.crops.filter((c) => myFarmerIds.includes(c.farmerId));
  }, [db, user]);

  if (!db || !user) {
    return <LoadingSpinner label="Loading traceability records..." />;
  }

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCrop = db.crops.find((c) => c.id === (cropId || eligibleCrops[0]?.id));
    if (!selectedCrop) {
      showToast('Select a valid crop first.', 'error');
      return;
    }
    const created = await createBatch({
      cropId: selectedCrop.id,
      farmId: selectedCrop.farmId,
      farmerId: selectedCrop.farmerId,
      cropName: selectedCrop.cropName,
      variety: selectedCrop.variety,
      quantityKg: Math.max(1, Number(quantityKg) || 500),
      harvestDate,
      qualityGrade: 'Unverified',
      storageLocation: storageLocation || 'On-farm storage',
    });
    await refreshDb();
    showToast(`Batch ${created.batchCode} created with QR code.`);
    setBatchModalOpen(false);
    setStorageLocation('');
  };

  const handleVerifyQuality = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyBatchId) return;
    await updateBatchQuality(verifyBatchId, qualityGrade, user.name, qualityNotes);
    await refreshDb();
    showToast('Quality verification recorded.');
    setVerifyBatchId(null);
    setQualityNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">
            {t('traceTitle')}
          </h1>
          <p className="text-sm text-on-surface-variant">{t('traceSub')}</p>
        </div>
        {(user.role === 'admin' || user.role === 'farmer') && (
          <Button onClick={() => setBatchModalOpen(true)} disabled={eligibleCrops.length === 0}>
            <Plus className="h-4 w-4" /> {t('createBatch')}
          </Button>
        )}
      </div>

      {db.batches.length === 0 ? (
        <EmptyState
          title="No traceable batches yet"
          description="Create a produce batch from a registered crop to generate a QR traceability code."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {db.batches.map((batch) => {
            const farmer = db.farmers.find((f) => f.id === batch.farmerId);
            const farm = db.farms.find((f) => f.id === batch.farmId);
            const traceUrl = `${window.location.origin}/trace/${batch.batchCode}`;

            return (
              <Card key={batch.id}>
                <CardHeader
                  title={batch.batchCode}
                  subtitle={`${batch.cropName} (${batch.variety}) · ${formatNumber(batch.quantityKg)} kg`}
                  action={
                    <div className="flex items-center gap-2">
                      <DemoBadge show={batch.isDemo} />
                      <Badge variant={batch.qualityGrade === 'Unverified' ? 'warning' : 'success'}>
                        {batch.qualityGrade}
                      </Badge>
                    </div>
                  }
                />
                <CardBody className="flex flex-col gap-5 sm:flex-row">
                  <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface p-3.5">
                    <div className="rounded-lg bg-surface-container-lowest p-2 shadow-xs">
                      <QRCodeSVG value={traceUrl} size={112} level="M" />
                    </div>
                    <span className="font-tabular mt-2 text-[11px] font-semibold text-primary-active">
                      {batch.batchCode}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-3 text-xs">
                    <div className="space-y-1.5 rounded-lg border border-border/70 bg-surface p-3 text-on-surface-variant">
                      <p>
                        <strong className="text-on-surface">Producer:</strong>{' '}
                        {farmer?.fullName ?? 'Unknown'}
                      </p>
                      <p>
                        <strong className="text-on-surface">Origin Farm:</strong>{' '}
                        {farm?.name ?? 'Unknown'} ({farm?.district})
                      </p>
                      <p>
                        <strong className="text-on-surface">Harvest Date:</strong>{' '}
                        <span className="font-tabular">{formatDate(batch.harvestDate)}</span>
                      </p>
                      <p>
                        <strong className="text-on-surface">Storage:</strong> {batch.storageLocation}
                      </p>
                      {batch.qualityNotes && (
                        <p className="pt-1 text-primary">
                          <strong>QA Notes:</strong> {batch.qualityNotes} (by{' '}
                          {batch.qualityVerifiedBy})
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/trace/${batch.batchCode}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-primary-active hover:bg-surface"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> {t('publicTraceView')}
                      </Link>
                      {user.role === 'admin' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setVerifyBatchId(batch.id);
                            setQualityGrade(batch.qualityGrade);
                            setQualityNotes(batch.qualityNotes ?? '');
                          }}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> {t('recordQa')}
                        </Button>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title="Create Traceable Produce Batch"
      >
        <form onSubmit={handleCreateBatch} className="space-y-4">
          <Select
            label="Source Crop"
            value={cropId || eligibleCrops[0]?.id || ''}
            onChange={(e) => setCropId(e.target.value)}
            options={eligibleCrops.map((c) => ({
              value: c.id,
              label: `${c.cropName} (${c.variety}) — ${c.season}`,
            }))}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Batch Quantity (kg)"
              type="number"
              min="1"
              required
              value={quantityKg}
              onChange={(e) => setQuantityKg(e.target.value)}
            />
            <Input
              label="Harvest Date"
              type="date"
              required
              value={harvestDate}
              onChange={(e) => setHarvestDate(e.target.value)}
            />
          </div>
          <Input
            label="Storage / Collection Point"
            required
            value={storageLocation}
            onChange={(e) => setStorageLocation(e.target.value)}
            placeholder="e.g., Sherpur Collection Center #1"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Generate Batch & QR</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(verifyBatchId)}
        onClose={() => setVerifyBatchId(null)}
        title="Record Quality Inspection"
      >
        <form onSubmit={handleVerifyQuality} className="space-y-4">
          <Select
            label="Quality Grade"
            value={qualityGrade}
            onChange={(e) => setQualityGrade(e.target.value as QualityGrade)}
            options={[
              { value: 'Grade A', label: 'Grade A (Export / Premium)' },
              { value: 'Grade B', label: 'Grade B (Standard Commercial)' },
              { value: 'Standard', label: 'Standard' },
              { value: 'Unverified', label: 'Unverified' },
            ]}
          />
          <Textarea
            label="Inspection Notes"
            required
            value={qualityNotes}
            onChange={(e) => setQualityNotes(e.target.value)}
            placeholder="Record moisture %, visual defects, or grading observations..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setVerifyBatchId(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Inspection</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
