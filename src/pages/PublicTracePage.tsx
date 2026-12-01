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
          <Link to="/login" className="text-sm font-semibold text-[#0D2818] hover:underline">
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
    <div className="min-h-screen bg-[#FAF8F5] px-4 py-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between rounded-xl bg-[#0D2818] px-5 py-4 text-white">
          <Link
            to="/traceability"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#AFCEB6] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to TraceRoot
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#10B981]">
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
            <div className="flex shrink-0 flex-col items-center justify-center rounded-xl border border-[#E7E5E0] bg-[#FAF8F5] p-4">
              <div className="rounded-lg bg-white p-2">
                <QRCodeSVG value={window.location.href} size={136} level="M" />
              </div>
              <span className="font-tabular mt-2 text-xs font-semibold text-[#0D2818]">
                {batch.batchCode}
              </span>
            </div>

            <div className="grid flex-1 gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-lg bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Producer
                </p>
                <p className="mt-0.5 font-semibold text-[#0B1C30]">
                  {farmer?.fullName ?? 'Recorded'}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Origin Farm
                </p>
                <p className="mt-0.5 font-semibold text-[#0B1C30]">
                  {farm?.name ?? 'Farm'} ({farm?.district})
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Harvest Date
                </p>
                <p className="font-tabular mt-0.5 font-semibold text-[#0B1C30]">
                  {formatDate(batch.harvestDate)}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Storage Facility
                </p>
                <p className="mt-0.5 font-semibold text-[#0B1C30]">{batch.storageLocation}</p>
              </div>
              <div className="rounded-lg bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Season & Planting
                </p>
                <p className="font-tabular mt-0.5 font-semibold text-[#0B1C30]">
                  {crop?.season ?? '—'} · {formatDate(crop?.plantingDate)}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F5] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Coordinates
                </p>
                <p className="font-tabular mt-0.5 inline-flex items-center gap-1 font-semibold text-[#0B1C30]">
                  <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
                  {farm?.coordinates || farm?.location || '—'}
                </p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Quality Verification" />
          <CardBody className="space-y-2 text-sm">
            <div className="flex items-center gap-2 font-semibold text-[#0B1C30]">
              <ShieldCheck className="h-4 w-4 text-[#10B981]" />
              <span>Grade: {batch.qualityGrade}</span>
            </div>
            <p className="text-[#424843]">
              {batch.qualityNotes || 'No quality inspection notes recorded yet.'}
            </p>
            {batch.qualityVerifiedBy && (
              <p className="text-xs text-[#64748B]">Recorded by: {batch.qualityVerifiedBy}</p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Recorded Cultivation Timeline" />
          <CardBody>
            {activities.length === 0 ? (
              <p className="text-sm text-[#64748B]">
                No cultivation activities logged for this crop.
              </p>
            ) : (
              <div className="space-y-3">
                {activities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3.5 text-sm"
                  >
                    <Sprout className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                    <div>
                      <p className="font-semibold text-[#0B1C30]">
                        {toTitleLabel(act.activityType)} ·{' '}
                        <span className="font-tabular text-xs text-[#64748B]">
                          {formatDate(act.date)}
                        </span>
                      </p>
                      <p className="text-[#424843]">{act.description}</p>
                      {act.quantityUsed && (
                        <p className="font-tabular mt-0.5 text-xs text-[#64748B]">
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
