import React, { useMemo, useState } from 'react';
import { Search, Send, CheckCircle, XCircle, Building2, MapPin } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createInquiry, updateInquiryStatus, upsertBuyerProfile } from '@/services/dataService';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { CropRecord } from '@/types/domain';
import { formatCurrency, formatDate, formatNumber, toTitleLabel } from '@/utils/format';

export function MarketplacePage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [minQtyFilter, setMinQtyFilter] = useState('');
  const [inquiryCrop, setInquiryCrop] = useState<CropRecord | null>(null);
  const [buyerProfileModal, setBuyerProfileModal] = useState(false);

  const [requestedQty, setRequestedQty] = useState('1000');
  const [offeredPrice, setOfferedPrice] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('2026-12-20');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [message, setMessage] = useState('');

  const currentBuyer = useMemo(
    () => db?.buyers.find((b) => b.userId === user?.id),
    [db, user],
  );
  const [companyName, setCompanyName] = useState(currentBuyer?.companyName ?? '');
  const [buyerPhone, setBuyerPhone] = useState(currentBuyer?.phone ?? '');
  const [buyerIndustry, setBuyerIndustry] = useState(currentBuyer?.industry ?? 'FMCG & Retail');
  const [buyerLocation, setBuyerLocation] = useState(currentBuyer?.location ?? '');

  const listings = useMemo(() => {
    if (!db) return [];
    return db.crops.filter((crop) => {
      if (!crop.isListedInMarket || crop.availableForSaleKg <= 0) return false;
      const farm = db.farms.find((f) => f.id === crop.farmId);
      const matchesSearch =
        crop.cropName.toLowerCase().includes(search.toLowerCase()) ||
        crop.variety.toLowerCase().includes(search.toLowerCase()) ||
        (farm?.district.toLowerCase().includes(search.toLowerCase()) ?? false);
      const matchesDistrict = districtFilter === 'all' || farm?.district === districtFilter;
      const minQty = Number(minQtyFilter) || 0;
      const matchesQty = crop.availableForSaleKg >= minQty;
      return matchesSearch && matchesDistrict && matchesQty;
    });
  }, [db, search, districtFilter, minQtyFilter]);

  const districts = useMemo(() => {
    if (!db) return [];
    return Array.from(new Set(db.farms.map((f) => f.district))).sort();
  }, [db]);

  if (!db || !user) {
    return <LoadingSpinner label="Loading marketplace..." />;
  }

  const visibleInquiries = db.inquiries.filter((inq) => {
    if (user.role === 'admin') return true;
    if (user.role === 'buyer') return inq.buyerUserId === user.id;
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return myFarmerIds.includes(inq.farmerId);
  });

  const handleSubmitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryCrop) return;
    await createInquiry({
      buyerUserId: user.id,
      buyerCompany: currentBuyer?.companyName || user.organization || user.name,
      cropId: inquiryCrop.id,
      farmerId: inquiryCrop.farmerId,
      cropName: `${inquiryCrop.cropName} (${inquiryCrop.variety})`,
      requestedQuantityKg: Math.max(1, Number(requestedQty) || 100),
      offeredPricePerKgUsd: offeredPrice ? Number(offeredPrice) : undefined,
      preferredDeliveryDate: deliveryDate,
      deliveryLocation,
      message,
    });
    await refreshDb();
    showToast('Procurement inquiry sent to producer.');
    setInquiryCrop(null);
    setMessage('');
  };

  const handleSaveBuyerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await upsertBuyerProfile(user.id, {
      companyName,
      contactName: user.name,
      email: user.email,
      phone: buyerPhone,
      industry: buyerIndustry,
      location: buyerLocation,
      preferredCrops: [],
    });
    await refreshDb();
    showToast('Corporate buyer profile saved.');
    setBuyerProfileModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-on-surface">
            {t('marketTitle')}
          </h1>
          <p className="text-sm text-on-surface-variant">{t('marketSub')}</p>
        </div>
        {user.role === 'buyer' && (
          <Button
            variant="outline"
            onClick={() => {
              setCompanyName(currentBuyer?.companyName ?? user.organization ?? '');
              setBuyerPhone(currentBuyer?.phone ?? '');
              setBuyerLocation(currentBuyer?.location ?? '');
              setBuyerProfileModal(true);
            }}
          >
            <Building2 className="h-4 w-4" /> Company Profile
          </Button>
        )}
      </div>

      <Card>
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-on-surface-variant" />
            <input
              type="text"
              aria-label={t('searchProducePlaceholder')}
              placeholder={t('searchProducePlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-border bg-surface-container-lowest py-2 pr-3 pl-9 text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary-container focus:outline-none focus:ring-2 focus:ring-primary-container/20"
            />
          </div>
          <Select
            aria-label="Filter produce by district"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Sourcing Districts' },
              ...districts.map((d) => ({ value: d, label: d })),
            ]}
          />
          <Input
            aria-label="Minimum quantity in kg"
            type="number"
            min="0"
            placeholder="Min available kg (e.g. 5000)"
            value={minQtyFilter}
            onChange={(e) => setMinQtyFilter(e.target.value)}
          />
        </CardBody>
      </Card>

      {listings.length === 0 ? (
        <EmptyState
          title="No matching produce listings"
          description="Adjust your crop, location, or quantity filters to view available farm supply."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {listings.map((crop) => {
            const farm = db.farms.find((f) => f.id === crop.farmId);
            const farmer = db.farmers.find((f) => f.id === crop.farmerId);
            const isHarvested = crop.status === 'harvested';

            return (
              <Card key={crop.id} className="flex flex-col justify-between">
                <CardHeader
                  title={`${crop.cropName} (${crop.variety})`}
                  subtitle={`${farmer?.fullName ?? 'Farmer'} · ${farm?.district ?? 'District'}`}
                  action={
                    <div className="flex items-center gap-1.5">
                      <DemoBadge show={crop.isDemo} />
                      <Badge variant={isHarvested ? 'success' : 'info'}>
                        {isHarvested ? 'Ready Stock' : 'Projected'}
                      </Badge>
                    </div>
                  }
                />
                <CardBody className="space-y-4">
                  <div className="space-y-2 rounded-lg border border-border/70 bg-surface p-3 text-xs">
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Available Quantity</span>
                      <span className="font-tabular font-semibold text-on-surface">
                        {formatNumber(crop.availableForSaleKg)} kg
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Indicative Price</span>
                      <span className="font-tabular font-semibold text-primary">
                        {crop.pricePerKgUsd
                          ? `${formatCurrency(crop.pricePerKgUsd)} / kg`
                          : 'Negotiable'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Harvest Window</span>
                      <span className="font-tabular text-on-surface">
                        {formatDate(crop.actualHarvestDate || crop.expectedHarvestDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 pt-1 text-on-surface-variant">
                      <MapPin className="h-3.5 w-3.5 text-primary-container" />
                      <span>{farm?.location ?? 'Registered Farm'}</span>
                    </div>
                  </div>

                  {(user.role === 'buyer' || user.role === 'admin') && (
                    <Button
                      className="w-full"
                      size="sm"
                      onClick={() => {
                        setInquiryCrop(crop);
                        setOfferedPrice(crop.pricePerKgUsd ? String(crop.pricePerKgUsd) : '');
                      }}
                    >
                      <Send className="h-3.5 w-3.5" /> Submit Procurement Inquiry
                    </Button>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <CardHeader
          title={t('inquiriesTitle')}
          subtitle="Track buyer requests and producer acceptance status"
        />
        <CardBody>
          {visibleInquiries.length === 0 ? (
            <p className="text-sm text-on-surface-variant">No procurement inquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {visibleInquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-on-surface">{inq.cropName}</span>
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
                      <DemoBadge show={inq.isDemo} />
                    </div>
                    <p className="text-xs text-on-surface-variant">
                      <strong>{inq.buyerCompany}</strong> requested{' '}
                      <strong className="font-tabular">
                        {formatNumber(inq.requestedQuantityKg)} kg
                      </strong>
                      {inq.offeredPricePerKgUsd
                        ? ` at ${formatCurrency(inq.offeredPricePerKgUsd)}/kg`
                        : ''}{' '}
                      · Delivery to {inq.deliveryLocation} by{' '}
                      <span className="font-tabular">{formatDate(inq.preferredDeliveryDate)}</span>
                    </p>
                    <p className="text-xs text-on-surface-variant">&ldquo;{inq.message}&rdquo;</p>
                    {inq.farmerResponseNote && (
                      <p className="text-xs font-semibold text-primary">
                        Response: {inq.farmerResponseNote}
                      </p>
                    )}
                  </div>

                  {(user.role === 'farmer' || user.role === 'admin') &&
                    inq.status === 'pending' && (
                      <div className="flex shrink-0 gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={async () => {
                            await updateInquiryStatus(
                              inq.id,
                              'accepted',
                              'Accepted by producer.',
                            );
                            await refreshDb();
                            showToast('Inquiry accepted.');
                          }}
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> {t('accept')}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            await updateInquiryStatus(
                              inq.id,
                              'declined',
                              'Declined at this time.',
                            );
                            await refreshDb();
                            showToast('Inquiry declined.');
                          }}
                        >
                          <XCircle className="h-3.5 w-3.5" /> {t('decline')}
                        </Button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>

      <Modal
        open={Boolean(inquiryCrop)}
        onClose={() => setInquiryCrop(null)}
        title={`Procurement Inquiry — ${inquiryCrop?.cropName ?? ''}`}
      >
        <form onSubmit={handleSubmitInquiry} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Requested Quantity (kg)"
              type="number"
              min="1"
              required
              value={requestedQty}
              onChange={(e) => setRequestedQty(e.target.value)}
            />
            <Input
              label="Offered Price (USD/kg)"
              type="number"
              step="0.01"
              min="0"
              value={offeredPrice}
              onChange={(e) => setOfferedPrice(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Preferred Delivery Date"
              type="date"
              required
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
            <Input
              label="Delivery Location"
              required
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              placeholder="e.g., Dhaka Central Warehouse"
            />
          </div>
          <Textarea
            label="Commercial & Quality Requirements"
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Specify packaging, moisture limits, or delivery notes..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setInquiryCrop(null)}>
              Cancel
            </Button>
            <Button type="submit">Send Inquiry</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={buyerProfileModal}
        onClose={() => setBuyerProfileModal(false)}
        title="Corporate Buyer Profile"
      >
        <form onSubmit={handleSaveBuyerProfile} className="space-y-4">
          <Input
            label="Company Name"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          <Input
            label="Industry Sector"
            required
            value={buyerIndustry}
            onChange={(e) => setBuyerIndustry(e.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Phone"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
            />
            <Input
              label="Headquarters / Hub Location"
              required
              value={buyerLocation}
              onChange={(e) => setBuyerLocation(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setBuyerProfileModal(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save Profile</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
