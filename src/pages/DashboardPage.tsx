import { Link } from 'react-router-dom';
import { Users, Sprout, Store, QrCode, Landmark, ArrowRight, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate, formatNumber, toTitleLabel } from '@/utils/format';

export function DashboardPage() {
  const { user, db } = useAuth();

  if (!db || !user) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  const totalFarmers = db.farmers.length;
  const verifiedFarmers = db.farmers.filter((f) => f.status === 'verified').length;
  const totalAcres = db.farms.reduce((sum, f) => sum + f.sizeAcres, 0);
  const marketSupplyKg = db.crops
    .filter((c) => c.isListedInMarket)
    .reduce((sum, c) => sum + c.availableForSaleKg, 0);
  const openInquiries = db.inquiries.filter(
    (i) => i.status === 'pending' || i.status === 'reviewed',
  ).length;
  const totalBatches = db.batches.length;
  const pendingFinancing = db.financingApplications.filter(
    (f) => f.status === 'submitted' || f.status === 'under_review',
  ).length;

  // Crop distribution summary
  const cropTotals = db.crops.reduce<Record<string, { count: number; acres: number; kg: number }>>(
    (acc, crop) => {
      const key = crop.cropName;
      if (!acc[key]) acc[key] = { count: 0, acres: 0, kg: 0 };
      acc[key].count += 1;
      acc[key].acres += crop.areaAcres;
      acc[key].kg += crop.actualYieldKg ?? crop.estimatedYieldKg;
      return acc;
    },
    {},
  );

  // District distribution
  const districtCounts = db.farmers.reduce<Record<string, number>>((acc, f) => {
    acc[f.district] = (acc[f.district] ?? 0) + 1;
    return acc;
  }, {});

  const statCards = [
    {
      label: 'Registered Farmers',
      value: `${totalFarmers}`,
      sub: `${verifiedFarmers} verified`,
      icon: Users,
      to: user.role === 'buyer' ? '/marketplace' : '/farmers',
      color: 'bg-emerald-50 text-emerald-800',
    },
    {
      label: 'Cultivated Land',
      value: `${formatNumber(totalAcres)} ac`,
      sub: `${db.farms.length} registered farms`,
      icon: MapPin,
      to: user.role === 'buyer' ? '/marketplace' : '/farmers',
      color: 'bg-amber-50 text-amber-800',
    },
    {
      label: 'Marketable Supply',
      value: `${formatNumber(marketSupplyKg)} kg`,
      sub: `${openInquiries} active inquiries`,
      icon: Store,
      to: '/marketplace',
      color: 'bg-sky-50 text-sky-800',
    },
    {
      label: 'Traceable Batches',
      value: `${totalBatches}`,
      sub: `${pendingFinancing} financing pending`,
      icon: QrCode,
      to: '/traceability',
      color: 'bg-purple-50 text-purple-800',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Welcome, {user.name}</h1>
          <p className="text-sm text-stone-600">
            Overview of agricultural records, buyer connectivity, and batch traceability.
          </p>
        </div>
        <DemoBadge />
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="group">
              <Card className="transition-shadow group-hover:shadow-md">
                <CardBody className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
                      {card.label}
                    </p>
                    <p className="mt-1.5 text-2xl font-bold text-stone-900">{card.value}</p>
                    <p className="mt-1 text-xs text-stone-500">{card.sub}</p>
                  </div>
                  <div className={`rounded-lg p-2.5 ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </CardBody>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Crop Production Summary */}
        <Card>
          <CardHeader
            title="Crop Production Summary"
            subtitle="Recorded acreage and estimated/actual yield across registered farms"
            action={
              user.role !== 'buyer' ? (
                <Link
                  to="/crops"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                >
                  Manage Crops <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : undefined
            }
          />
          <CardBody className="space-y-3">
            {Object.entries(cropTotals).map(([cropName, stats]) => (
              <div
                key={cropName}
                className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <Sprout className="h-4 w-4 text-emerald-700" />
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{cropName}</p>
                    <p className="text-xs text-stone-500">
                      {stats.count} plot{stats.count > 1 ? 's' : ''} · {formatNumber(stats.acres)}{' '}
                      acres
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-stone-800">
                  {formatNumber(stats.kg)} kg
                </span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Regional Distribution & Recent Activity */}
        <Card>
          <CardHeader
            title="District Coverage & Recent Inquiries"
            subtitle="Geographic footprint and latest buyer-farmer activity"
            action={
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
              >
                View Marketplace <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {Object.entries(districtCounts).map(([district, count]) => (
                <Badge key={district} variant="neutral">
                  {district}: {count} farmer{count > 1 ? 's' : ''}
                </Badge>
              ))}
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Latest Procurement Inquiries
              </p>
              {db.inquiries.slice(0, 3).map((inq) => (
                <div
                  key={inq.id}
                  className="flex items-center justify-between rounded-lg border border-stone-100 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-stone-900">
                      {inq.cropName} — {formatNumber(inq.requestedQuantityKg)} kg
                    </p>
                    <p className="text-xs text-stone-500">
                      {inq.buyerCompany} · Delivery {formatDate(inq.preferredDeliveryDate)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      inq.status === 'accepted' || inq.status === 'fulfilled'
                        ? 'success'
                        : inq.status === 'declined'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {toTitleLabel(inq.status)}
                  </Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Financing & Traceability Quick Strip */}
      <Card>
        <CardHeader
          title="Recent Financing & Traceability Activity"
          subtitle="Preliminary MVP tracking workflows (no live lending or external bank APIs)"
        />
        <CardBody className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <Landmark className="h-3.5 w-3.5" /> Financing Applications
            </div>
            {db.financingApplications.slice(0, 2).map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm"
              >
                <div>
                  <span className="font-medium text-stone-900">{app.farmerName}</span>
                  <span className="text-stone-500"> · {app.purpose}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-stone-800">
                    {formatCurrency(app.requestedAmountUsd)}
                  </span>
                  <Badge variant={app.status === 'approved' ? 'success' : 'warning'}>
                    {toTitleLabel(app.status)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
              <QrCode className="h-3.5 w-3.5" /> Traceable Batches
            </div>
            {db.batches.slice(0, 2).map((batch) => (
              <Link
                key={batch.id}
                to={`/trace/${batch.batchCode}`}
                className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm hover:bg-emerald-50/60"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-emerald-800">
                    {batch.batchCode}
                  </span>
                  <span className="text-stone-600">
                    {' '}
                    · {batch.cropName} ({formatNumber(batch.quantityKg)} kg)
                  </span>
                </div>
                <Badge variant="success">{batch.qualityGrade}</Badge>
              </Link>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
