import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Users,
  MapPin,
  Store,
  QrCode,
  ArrowRight,
  ExternalLink,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate, formatNumber, toTitleLabel } from '@/utils/format';

/**
 * Operations dashboard for admins and corporate buyers.
 * Farmers are routed to the mobile `FarmerHomePage` instead.
 */
export function DashboardPage() {
  const { user, db } = useAuth();
  const { t } = useLanguage();

  if (!db || !user) {
    return <LoadingSpinner label={t('loadingDashboard')} />;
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
  const districtCount = new Set(db.farmers.map((f) => f.district)).size;

  const cropTotals = db.crops.reduce<
    Record<string, { count: number; acres: number; kg: number; revenue: number }>
  >((acc, crop) => {
    const key = crop.cropName;
    if (!acc[key]) acc[key] = { count: 0, acres: 0, kg: 0, revenue: 0 };
    const yieldKg = crop.actualYieldKg ?? crop.estimatedYieldKg;
    acc[key].count += 1;
    acc[key].acres += crop.areaAcres;
    acc[key].kg += yieldKg;
    acc[key].revenue += yieldKg * (crop.pricePerKgUsd ?? 0);
    return acc;
  }, {});

  const maxCropKg = Math.max(1, ...Object.values(cropTotals).map((c) => c.kg));
  const barColors = ['bg-primary-container', 'bg-tertiary-container', 'bg-secondary', 'bg-info'];

  const statCards = [
    {
      to: user.role === 'buyer' ? '/marketplace' : '/farmers',
      label: t('registeredFarmers'),
      value: String(totalFarmers),
      icon: Users,
      iconWrap: 'bg-success-container text-on-success-container',
      footer: (
        <Badge variant="success">
          {verifiedFarmers} {t('verified')}
        </Badge>
      ),
      note: `${districtCount} ${t('districts')}`,
    },
    {
      to: user.role === 'buyer' ? '/marketplace' : '/farmers',
      label: t('cultivatedLand'),
      value: formatNumber(totalAcres),
      unit: t('acres'),
      icon: MapPin,
      iconWrap: 'bg-info-container text-info',
      note: `${db.farms.length} ${t('surveyedParcels')}`,
    },
    {
      to: '/marketplace',
      label: t('marketableSupply'),
      value: formatNumber(marketSupplyKg),
      unit: 'kg',
      icon: Store,
      iconWrap: 'bg-warning-container text-on-warning-container',
      note: `${openInquiries} ${t('activeInquiries')}`,
    },
    {
      to: '/traceability',
      label: t('traceableBatches'),
      value: String(totalBatches),
      icon: QrCode,
      iconWrap: 'bg-primary-fixed text-on-primary-fixed',
      footer: <Badge variant="neutral">{t('qrReady')}</Badge>,
      note: `${db.financingApplications.length} ${t('financingApplications')}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-success/25 bg-success-container px-2.5 py-0.5 text-[11px] font-semibold text-on-success-container">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
              {t('operationsActive')}
            </span>
            <DemoBadge />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface sm:text-3xl">
            {t('opsOverview')}
          </h1>
          <p className="text-sm text-on-surface-variant">
            {t('welcome')}, {user.name}. {t('opsOverviewNote')}
          </p>
        </div>

        {user.role === 'admin' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/farmers"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-inset transition-colors hover:bg-primary-hover"
            >
              <Plus className="h-4 w-4" aria-hidden="true" /> {t('registerFarmer')}
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} to={card.to} className="group">
              <Card className="relative overflow-hidden transition-shadow group-hover:shadow-float">
                <CardBody className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-on-surface-variant">{card.label}</span>
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${card.iconWrap}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-tabular text-3xl font-bold text-on-surface">
                      {card.value}
                    </span>
                    {card.unit && (
                      <span className="text-sm font-semibold text-on-surface-variant">
                        {card.unit}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-on-surface-variant">
                    {card.footer ?? <span>{card.note}</span>}
                    {card.footer && (
                      <span className="inline-flex items-center gap-1">
                        <TrendingUp className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                        {card.note}
                      </span>
                    )}
                  </div>
                </CardBody>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title={t('cropBreakdown')}
            subtitle={t('cropBreakdownNote')}
            action={
              user.role !== 'buyer' ? (
                <Link
                  to="/crops"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  {t('navCrops')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : undefined
            }
          />
          <CardBody className="space-y-5">
            {Object.entries(cropTotals).map(([cropName, stats], idx) => {
              const pct = Math.max(6, Math.round((stats.kg / maxCropKg) * 100));
              const barColor = barColors[idx % barColors.length];
              return (
                <div key={cropName} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-on-surface">{cropName}</span>
                    <div className="font-tabular flex items-center gap-4 text-xs">
                      <span className="text-on-surface-variant">
                        {formatNumber(stats.acres)} ac
                      </span>
                      <span className="font-semibold text-on-surface">
                        {formatNumber(stats.kg)} kg
                      </span>
                      {stats.revenue > 0 && (
                        <span className="font-semibold text-primary">
                          {formatCurrency(stats.revenue)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-container">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader
            title={t('recentInquiries')}
            subtitle={t('recentInquiriesNote')}
            action={
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                {t('viewAll')} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <CardBody className="space-y-3">
            {db.inquiries.slice(0, 4).map((inq) => (
              <div
                key={inq.id}
                className="rounded-xl border border-border bg-surface-container-low p-3.5 transition-colors hover:bg-surface-container"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-on-surface">{inq.buyerCompany}</p>
                    <p className="truncate text-xs text-on-surface-variant">
                      {inq.cropName} ·{' '}
                      <span className="font-tabular">
                        {formatNumber(inq.requestedQuantityKg)} kg
                      </span>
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
                <div className="mt-2 flex items-center justify-between text-[11px] text-on-surface-variant">
                  <span className="font-tabular">
                    {t('delivery')} {formatDate(inq.preferredDeliveryDate)} · {inq.deliveryLocation}
                  </span>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title={t('traceableBatchesTitle')}
          subtitle={t('traceableBatchesNote')}
          action={
            <Link
              to="/traceability"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" /> {t('navTraceability')}
            </Link>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border bg-surface-container-low text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                <th className="px-5 py-3">{t('batchCode')}</th>
                <th className="px-5 py-3">{t('cropVariety')}</th>
                <th className="px-5 py-3">{t('producerDistrict')}</th>
                <th className="px-5 py-3">{t('quantity')}</th>
                <th className="px-5 py-3">{t('qualityGrade')}</th>
                <th className="px-5 py-3">{t('qr')}</th>
                <th className="px-5 py-3 text-right">{t('action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {db.batches.map((batch) => {
                const farmer = db.farmers.find((f) => f.id === batch.farmerId);
                const farm = db.farms.find((f) => f.id === batch.farmId);
                const traceUrl = `${window.location.origin}/trace/${batch.batchCode}`;

                return (
                  <tr key={batch.id} className="transition-colors hover:bg-surface-container-low">
                    <td className="font-tabular px-5 py-3.5 text-xs font-semibold text-primary">
                      {batch.batchCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-on-surface">{batch.cropName}</p>
                      <p className="text-xs text-on-surface-variant">{batch.variety}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-on-surface">{farmer?.fullName ?? '—'}</p>
                      <p className="text-xs text-on-surface-variant">{farm?.district ?? '—'}</p>
                    </td>
                    <td className="font-tabular px-5 py-3.5 font-semibold text-on-surface">
                      {formatNumber(batch.quantityKg)} kg
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={batch.qualityGrade === 'Unverified' ? 'warning' : 'success'}>
                        {batch.qualityGrade}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="inline-flex rounded-lg border border-border bg-surface-container-lowest p-1">
                        <QRCodeSVG value={traceUrl} size={32} level="L" />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/trace/${batch.batchCode}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface-container-lowest px-2.5 py-1 text-xs font-semibold text-primary hover:bg-surface-container-low"
                      >
                        {t('inspect')} <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
