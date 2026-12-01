import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Leaf, MapPin, ShieldCheck, Sprout, ArrowLeft } from 'lucide-react';
import { getDatabase } from '@/services/dataService';
import { TraceRootDatabase } from '@/types/domain';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/EmptyState';
import { formatDate, formatNumber, toTitleLabel } from '@/utils/format';

export function PublicTracePage() {
  const { batchId } = useParams<{ batchId: string }>();
  const [db, setDb] = useState<TraceRootDatabase | null>(null);

  useEffect(() => {
    getDatabase().then(setDb);
  }, []);

  if (!db) {
    return <LoadingSpinner label="Looking up batch provenance..." />;
  }

  const batch = db.batches.find((b) => b.batchCode === batchId || b.id === batchId);

  if (!batch) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert variant="error" title="Batch Not Found">
          No produce batch matching <strong>{batchId}</strong> was found in local TraceRoot
          records.
        </Alert>
        <div className="mt-4">
          <Link to="/login" className="text-sm font-semibold text-primary-active hover:underline">
            Return to TraceRoot
          </Link>
        </div>
      </div>
    );
  }

  const farmer = db.farmers.find((f) => f.id === batch.farmerId);
  const farm = db.farms.find((f) => f.id === batch.farmId);
  const crop = db.crops.find((c) => c.id === batch.cropId);
  const activities = db.activities.filter((a) => a.cropId === batch.cropId);

  return (
    <div className="min-h-screen bg-surface px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between rounded-xl bg-primary-active px-5 py-4 text-white">
          <Link
            to="/traceability"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-primary-fixed-variant hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to TraceRoot
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary-container">
              <Leaf className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold tracking-tight">TraceRoot Provenance</span>
          </div>
        </div>

        <Alert variant="info" title="Recorded Provenance Notice">
          This page displays only information recorded in TraceRoot&apos;s local MVP database.
          {batch.isDemo && ' This specific record is part of the preliminary Demo Dataset.'}
        </Alert>

        <Card>
          <CardHeader
            title={`Batch ${batch.batchCode}`}
            subtitle={`${batch.cropName} (${batch.variety}) — ${formatNumber(batch.quantityKg)} kg`}
            action={
              <div className="flex items-center gap-2">
                <DemoBadge show={batch.isDemo} />
                <Badge variant={batch.qualityGrade === 'Unverified' ? 'warning' : 'success'}>
                  {batch.qualityGrade}
                </Badge>
              </div>
            }
          />
          <CardBody className="flex flex-col gap-6 sm:flex-row">
            <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface p-4">
              <div className="rounded-lg bg-surface-container-lowest p-2">
                <QRCodeSVG value={window.location.href} size={136} level="M" />
              </div>
              <span className="font-tabular mt-2 text-xs font-semibold text-primary-active">
                {batch.batchCode}
              </span>
            </div>

            <div className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-surface p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Producer
                </p>
                <p className="mt-0.5 font-semibold text-on-surface">
                  {farmer?.fullName ?? 'Recorded'}
                </p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Origin Farm
                </p>
                <p className="mt-0.5 font-semibold text-on-surface">
                  {farm?.name ?? 'Farm'} ({farm?.district})
                </p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Harvest Date
                </p>
                <p className="font-tabular mt-0.5 font-semibold text-on-surface">
                  {formatDate(batch.harvestDate)}
                </p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Storage Facility
                </p>
                <p className="mt-0.5 font-semibold text-on-surface">{batch.storageLocation}</p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Season & Planting
                </p>
                <p className="font-tabular mt-0.5 font-semibold text-on-surface">
                  {crop?.season ?? '—'} · {formatDate(crop?.plantingDate)}
                </p>
              </div>
              <div className="rounded-lg bg-surface p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                  Coordinates
                </p>
                <p className="font-tabular mt-0.5 inline-flex items-center gap-1 font-semibold text-on-surface">
                  <MapPin className="h-3.5 w-3.5 text-primary-container" />
                  {farm?.coordinates || farm?.location || '—'}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Quality Verification" />
          <CardBody className="space-y-2 text-sm">
            <div className="flex items-center gap-2 font-semibold text-on-surface">
              <ShieldCheck className="h-4 w-4 text-primary-container" />
              <span>Grade: {batch.qualityGrade}</span>
            </div>
            <p className="text-on-surface-variant">
              {batch.qualityNotes || 'No quality inspection notes recorded yet.'}
            </p>
            {batch.qualityVerifiedBy && (
              <p className="text-xs text-on-surface-variant">Recorded by: {batch.qualityVerifiedBy}</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recorded Cultivation Timeline" />
          <CardBody>
            {activities.length === 0 ? (
              <p className="text-sm text-on-surface-variant">
                No cultivation activities logged for this crop.
              </p>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-lg border border-border/70 bg-surface p-3.5 text-sm"
                  >
                    <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-primary-container" />
                    <div>
                      <p className="font-semibold text-on-surface">
                        {toTitleLabel(act.activityType)} ·{' '}
                        <span className="font-tabular text-xs text-on-surface-variant">
                          {formatDate(act.date)}
                        </span>
                      </p>
                      <p className="text-on-surface-variant">{act.description}</p>
                      {act.quantityUsed && (
                        <p className="font-tabular mt-0.5 text-xs text-on-surface-variant">
                          Input: {act.quantityUsed}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
