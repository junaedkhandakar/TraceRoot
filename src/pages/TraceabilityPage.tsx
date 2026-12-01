import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Plus, ExternalLink, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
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
  const { showToast } = useToast();

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [verifyBatchId, setVerifyBatchId] = useState<string | null>(null);

  // Create Batch Form
  const [cropId, setCropId] = useState('');
  const [quantityKg, setQuantityKg] = useState('1000');
  const [harvestDate, setHarvestDate] = useState('2026-11-25');
  const [storageLocation, setStorageLocation] = useState('');

  // Verify Quality Form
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
          <h1 className="text-2xl font-bold text-stone-900">QR Produce Traceability</h1>
          <p className="text-sm text-stone-600">
            Generate unique batch identifiers, scannable QR codes, and recorded quality checks.
          </p>
        </div>
        {(user.role === 'admin' || user.role === 'farmer') && (
          <Button onClick={() => setBatchModalOpen(true)} disabled={eligibleCrops.length === 0}>
            <Plus className="h-4 w-4" /> Create Produce Batch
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
                <CardBody className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex shrink-0 flex-col items-center justify-center rounded-lg border border-stone-200 bg-white p-3">
                    <QRCodeSVG value={traceUrl} size={112} level="M" />
                    <span className="mt-1.5 font-mono text-[10px] text-stone-500">
                      {batch.batchCode}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-3 text-xs">
                    <div className="space-y-1 text-stone-600">
                      <p>
                        <strong>Producer:</strong> {farmer?.fullName ?? 'Unknown'}
                      </p>
                      <p>
                        <strong>Origin Farm:</strong> {farm?.name ?? 'Unknown'} ({farm?.district})
                      </p>
                      <p>
                        <strong>Harvest Date:</strong> {formatDate(batch.harvestDate)}
                      </p>
                      <p>
                        <strong>Storage:</strong> {batch.storageLocation}
                      </p>
                      {batch.qualityNotes && (
                        <p className="text-emerald-800">
                          <strong>QA Notes:</strong> {batch.qualityNotes} (by{' '}
                          {batch.qualityVerifiedBy})
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={`/trace/${batch.batchCode}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Public Trace View
                      </Link>
                      {user.role === 'admin' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setVerifyBatchId(batch.id);
                            setQualityGrade(batch.qualityGrade);
                            setQualityNotes(batch.qualityNotes ?? '');
                          }}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Record QA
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

      {/* Create Batch Modal */}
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

      {/* Quality Verification Modal */}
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
