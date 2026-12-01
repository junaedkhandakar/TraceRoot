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
          <Link to="/login" className="text-sm font-semibold text-emerald-800 hover:underline">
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
    <div className="min-h-screen bg-stone-100 px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/traceability"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to TraceRoot
          </Link>
          <div className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-emerald-800" />
            <span className="font-bold text-stone-900">TraceRoot Provenance</span>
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
            <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-stone-200 bg-white p-4">
              <QRCodeSVG value={window.location.href} size={136} level="M" />
              <span className="mt-2 font-mono text-xs text-stone-500">{batch.batchCode}</span>
            </div>

            <div className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-stone-500">Producer</p>
                <p className="font-semibold text-stone-900">{farmer?.fullName ?? 'Recorded'}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Origin Farm</p>
                <p className="font-semibold text-stone-900">
                  {farm?.name ?? 'Farm'} ({farm?.district})
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Harvest Date</p>
                <p className="font-semibold text-stone-900">{formatDate(batch.harvestDate)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Storage Facility</p>
                <p className="font-semibold text-stone-900">{batch.storageLocation}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Season & Planting</p>
                <p className="font-semibold text-stone-900">
                  {crop?.season ?? '—'} · {formatDate(crop?.plantingDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Location & Coordinates</p>
                <p className="inline-flex items-center gap-1 font-semibold text-stone-900">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                  {farm?.coordinates || farm?.location || '—'}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Quality Verification" />
          <CardBody className="space-y-2 text-sm">
            <div className="flex items-center gap-2 font-semibold text-stone-900">
              <ShieldCheck className="h-4 w-4 text-emerald-700" />
              <span>Grade: {batch.qualityGrade}</span>
            </div>
            <p className="text-stone-600">
              {batch.qualityNotes || 'No quality inspection notes recorded yet.'}
            </p>
            {batch.qualityVerifiedBy && (
              <p className="text-xs text-stone-500">Recorded by: {batch.qualityVerifiedBy}</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recorded Cultivation Timeline" />
          <CardBody>
            {activities.length === 0 ? (
              <p className="text-sm text-stone-500">No cultivation activities logged for this crop.</p>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-lg border border-stone-100 bg-stone-50 p-3 text-sm"
                  >
                    <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                    <div>
                      <p className="font-semibold text-stone-900">
                        {toTitleLabel(act.activityType)} · {formatDate(act.date)}
                      </p>
                      <p className="text-stone-600">{act.description}</p>
                      {act.quantityUsed && (
                        <p className="text-xs text-stone-500">Input: {act.quantityUsed}</p>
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
