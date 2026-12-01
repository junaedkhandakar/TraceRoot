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
  Sprout,
  Landmark,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/EmptyState';
import { formatCurrency, formatDate, formatNumber, toTitleLabel } from '@/utils/format';

export function DashboardPage() {
  const { user, db } = useAuth();
  const { lang, t } = useLanguage();

  if (!db || !user) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  // Dedicated Mobile-First Farmer Home
  if (user.role === 'farmer') {
    const myFarmers = db.farmers.filter((f) => f.userId === user.id);
    const myFarmerIds = myFarmers.map((f) => f.id);
    const myFarms = db.farms.filter((f) => myFarmerIds.includes(f.farmerId));
    const myCrops = db.crops.filter((c) => myFarmerIds.includes(c.farmerId));
    const myInquiries = db.inquiries.filter((i) => myFarmerIds.includes(i.farmerId));
    const myBatches = db.batches.filter((b) => myFarmerIds.includes(b.farmerId));
    const totalMyAcres = myFarms.reduce((s, f) => s + f.sizeAcres, 0);
    const primaryFarmer = myFarmers[0];

    return (
      <div className="space-y-5">
        {/* Farmer Greeting Banner */}
        <div className="rounded-2xl bg-[#0D2818] p-4 text-white shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-[#AFCEB6]">
                {t('welcome')} · {primaryFarmer?.district ?? 'Bangladesh'}
              </p>
              <h1 className="mt-0.5 text-xl font-bold">{user.name}</h1>
            </div>
            <Badge variant="success">
              {primaryFarmer?.status === 'verified' ? t('verified') : t('pending')}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-[#AFCEB6]">{t('farmerHomeSub')}</p>
        </div>

        {/* 2x2 Mobile Stat Tiles, 4-col on PC */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <Link to="/farmers" className="rounded-xl border border-[#E7E5E0] bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t('cultivatedLand')}</span>
              <MapPin className="h-4 w-4 text-[#10B981]" />
            </div>
            <p className="font-tabular mt-1.5 text-2xl font-bold text-[#0B1C30]">
              {formatNumber(totalMyAcres)}{' '}
              <span className="text-xs font-medium text-[#64748B]">{t('acres')}</span>
            </p>
          </Link>

          <Link to="/crops" className="rounded-xl border border-[#E7E5E0] bg-white p-3.5 shadow-xs">
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t('navCropsMobile')}</span>
              <Sprout className="h-4 w-4 text-[#10B981]" />
            </div>
            <p className="font-tabular mt-1.5 text-2xl font-bold text-[#0B1C30]">
              {myCrops.length}
            </p>
          </Link>

          <Link
            to="/marketplace"
            className="rounded-xl border border-[#E7E5E0] bg-white p-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t('recentInquiries')}</span>
              <Store className="h-4 w-4 text-[#D97706]" />
            </div>
            <p className="font-tabular mt-1.5 text-2xl font-bold text-[#0B1C30]">
              {myInquiries.length}
            </p>
          </Link>

          <Link
            to="/traceability"
            className="rounded-xl border border-[#E7E5E0] bg-white p-3.5 shadow-xs"
          >
            <div className="flex items-center justify-between text-xs text-[#64748B]">
              <span>{t('traceableBatches')}</span>
              <QrCode className="h-4 w-4 text-[#0D2818]" />
            </div>
            <p className="font-tabular mt-1.5 text-2xl font-bold text-[#0B1C30]">
              {myBatches.length}
            </p>
          </Link>
        </div>

        {/* Big Touch-Friendly Quick Actions */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to="/crops"
            className="flex items-center justify-center gap-2 rounded-xl bg-[#0D2818] px-3 py-3 text-xs font-semibold text-white shadow-xs"
          >
            <Plus className="h-4 w-4" />
            {t('addCrop')}
          </Link>
          <Link
            to="/financing"
            className="flex items-center justify-center gap-2 rounded-xl border border-[#E7E5E0] bg-white px-3 py-3 text-xs font-semibold text-[#0D2818] shadow-xs"
          >
            <Landmark className="h-4 w-4 text-[#10B981]" />
            {t('newFinancingBtn')}
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {/* My Crops List */}
          <Card>
          <CardHeader
            title={t('farmerHomeTitle')}
            action={
              <Link to="/crops" className="text-xs font-semibold text-[#047857]">
                {t('viewAll')} →
              </Link>
            }
          />
          <CardBody className="space-y-2.5">
            {myCrops.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {lang === 'bn' ? 'এখনো কোনো ফসল যোগ করা হয়নি।' : 'No crops registered yet.'}
              </p>
            ) : (
              myCrops.map((crop) => (
                <div
                  key={crop.id}
                  className="flex items-center justify-between rounded-xl border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0B1C30]">
                      {crop.cropName} ({crop.variety})
                    </p>
                    <p className="font-tabular text-xs text-[#64748B]">
                      {formatNumber(crop.areaAcres)} {t('acres')} ·{' '}
                      {formatNumber(crop.actualYieldKg ?? crop.estimatedYieldKg)} kg
                    </p>
                  </div>
                  <Badge variant={crop.status === 'harvested' ? 'success' : 'info'}>
                    {toTitleLabel(crop.status)}
                  </Badge>
                </div>
              ))
            )}
          </CardBody>
        </Card>

        {/* Active Buyer Inquiries */}
        <Card>
          <CardHeader
            title={t('recentInquiries')}
            action={
              <Link to="/marketplace" className="text-xs font-semibold text-[#047857]">
                {t('viewAll')} →
              </Link>
            }
          />
          <CardBody className="space-y-2.5">
            {myInquiries.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {lang === 'bn' ? 'এখনো কোনো ক্রেতার অর্ডার নেই।' : 'No buyer inquiries yet.'}
              </p>
            ) : (
              myInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="rounded-xl border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#0B1C30]">{inq.buyerCompany}</span>
                    <Badge variant={inq.status === 'accepted' ? 'success' : 'warning'}>
                      {toTitleLabel(inq.status)}
                    </Badge>
                  </div>
                  <p className="font-tabular mt-1 text-xs text-[#64748B]">
                    {inq.cropName} · {formatNumber(inq.requestedQuantityKg)} kg
                  </p>
                </div>
              ))
            )}
          </CardBody>
        </Card>
        </div>
      </div>
    );
  }

  // Admin & Corporate Buyer Desktop Operations Dashboard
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
  const barColors = ['bg-[#10B981]', 'bg-[#D97706]', 'bg-sky-600', 'bg-emerald-700'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#047857]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981]" />
              Operations Active
            </span>
            <DemoBadge />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1C30] sm:text-3xl">
            {t('opsOverview')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {t('welcome')}, {user.name}. Live summary of farm records, marketable supply, and QR
            batches.
          </p>
        </div>

        {user.role === 'admin' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/farmers"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D2818] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1B3E29]"
            >
              <Plus className="h-4 w-4" /> {t('registerFarmer')}
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to={user.role === 'buyer' ? '/marketplace' : '/farmers'} className="group">
          <Card className="relative overflow-hidden transition-shadow group-hover:shadow-md">
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">
                  {t('registeredFarmers')}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#10B981]/10 text-[#047857]">
                  <Users className="h-4 w-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-tabular text-3xl font-bold text-[#0B1C30]">
                  {totalFarmers}
                </span>
                <Badge variant="success">
                  {verifiedFarmers} {t('verified')}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>
                  {Object.keys(db.farmers.reduce((a, f) => ({ ...a, [f.district]: 1 }), {})).length}{' '}
                  districts
                </span>
                <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
              </div>
            </CardBody>
          </Card>
        </Link>

        <Link to={user.role === 'buyer' ? '/marketplace' : '/farmers'} className="group">
          <Card className="relative overflow-hidden transition-shadow group-hover:shadow-md">
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">{t('cultivatedLand')}</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-50 text-sky-700">
                  <MapPin className="h-4 w-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-tabular text-3xl font-bold text-[#0B1C30]">
                  {formatNumber(totalAcres)}
                </span>
                <span className="text-sm font-semibold text-[#64748B]">{t('acres')}</span>
              </div>
              <p className="text-xs text-[#64748B]">Across {db.farms.length} surveyed parcels</p>
            </CardBody>
          </Card>
        </Link>

        <Link to="/marketplace" className="group">
          <Card className="relative overflow-hidden transition-shadow group-hover:shadow-md">
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">
                  {t('marketableSupply')}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D97706]/10 text-[#B45309]">
                  <Store className="h-4 w-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-tabular text-3xl font-bold text-[#0B1C30]">
                  {formatNumber(marketSupplyKg)}
                </span>
                <span className="text-sm font-semibold text-[#64748B]">kg</span>
              </div>
              <p className="text-xs text-[#64748B]">{openInquiries} active inquiries</p>
            </CardBody>
          </Card>
        </Link>

        <Link to="/traceability" className="group">
          <Card className="relative overflow-hidden transition-shadow group-hover:shadow-md">
            <CardBody className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">
                  {t('traceableBatches')}
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0D2818]/10 text-[#0D2818]">
                  <QrCode className="h-4 w-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-tabular text-3xl font-bold text-[#0B1C30]">
                  {totalBatches}
                </span>
                <Badge variant="neutral">QR Ready</Badge>
              </div>
              <p className="text-xs text-[#64748B]">
                {db.financingApplications.length} financing applications
              </p>
            </CardBody>
          </Card>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title={t('cropBreakdown')}
            subtitle="Recorded acreage, yield volume, and indicative crop value"
            action={
              user.role !== 'buyer' ? (
                <Link
                  to="/crops"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline"
                >
                  {t('navCrops')} <ArrowRight className="h-3.5 w-3.5" />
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
                    <span className="font-semibold text-[#0B1C30]">{cropName}</span>
                    <div className="font-tabular flex items-center gap-4 text-xs">
                      <span className="text-[#64748B]">{formatNumber(stats.acres)} ac</span>
                      <span className="font-semibold text-[#0B1C30]">
                        {formatNumber(stats.kg)} kg
                      </span>
                      {stats.revenue > 0 && (
                        <span className="font-semibold text-[#047857]">
                          {formatCurrency(stats.revenue)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FAF8F5]">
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
            subtitle="Buyer-to-producer supply requests"
            action={
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#047857] hover:underline"
              >
                {t('viewAll')} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            }
          />
          <CardBody className="space-y-3">
            {db.inquiries.slice(0, 4).map((inq) => (
              <div
                key={inq.id}
                className="rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3.5 transition-colors hover:bg-stone-100/70"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#0B1C30]">{inq.buyerCompany}</p>
                    <p className="text-xs text-[#64748B]">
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
                <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span className="font-tabular">
                    Delivery {formatDate(inq.preferredDeliveryDate)} · {inq.deliveryLocation}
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
          subtitle="Scannable QR batch provenance & recorded quality grades"
          action={
            <Link
              to="/traceability"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#059669]"
            >
              <QrCode className="h-3.5 w-3.5" /> {t('navTraceability')}
            </Link>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E7E5E0] bg-[#FAF8F5] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <th className="px-5 py-3">Batch Code</th>
                <th className="px-5 py-3">Crop & Variety</th>
                <th className="px-5 py-3">Producer & District</th>
                <th className="px-5 py-3">Quantity</th>
                <th className="px-5 py-3">Quality Grade</th>
                <th className="px-5 py-3">QR</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5E0]/70 text-sm">
              {db.batches.map((batch) => {
                const farmer = db.farmers.find((f) => f.id === batch.farmerId);
                const farm = db.farms.find((f) => f.id === batch.farmId);
                const traceUrl = `${window.location.origin}/trace/${batch.batchCode}`;

                return (
                  <tr key={batch.id} className="transition-colors hover:bg-[#FAF8F5]">
                    <td className="font-tabular px-5 py-3.5 text-xs font-semibold text-[#0D2818]">
                      {batch.batchCode}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0B1C30]">{batch.cropName}</p>
                      <p className="text-xs text-[#64748B]">{batch.variety}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-[#0B1C30]">{farmer?.fullName ?? '—'}</p>
                      <p className="text-xs text-[#64748B]">{farm?.district ?? '—'}</p>
                    </td>
                    <td className="font-tabular px-5 py-3.5 font-semibold text-[#0B1C30]">
                      {formatNumber(batch.quantityKg)} kg
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={batch.qualityGrade === 'Unverified' ? 'warning' : 'success'}>
                        {batch.qualityGrade}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="inline-flex rounded border border-[#E7E5E0] bg-white p-1">
                        <QRCodeSVG value={traceUrl} size={32} level="L" />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        to={`/trace/${batch.batchCode}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E7E5E0] bg-white px-2.5 py-1 text-xs font-semibold text-[#0D2818] hover:bg-[#FAF8F5]"
                      >
                        {t('inspect')} <ExternalLink className="h-3 w-3" />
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
