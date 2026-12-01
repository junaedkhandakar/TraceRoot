import { useMemo, useState } from 'react';
import {
  Store,
  Truck,
  Minus,
  Plus,
  CheckCircle2,
  XCircle,
  Package,
  Loader2,
  ShoppingCart,
  CreditCard,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createInquiry, updateInquiryStatus } from '@/services/dataService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { MobileCard, Pill, StepMarker } from '@/components/ui/MobileCard';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { CropRecord } from '@/types/domain';
import { formatCurrency, formatNumber, toTitleLabel } from '@/utils/format';

const KG_PER_MAN = 37.5;

/**
 * Mobile-first "Sell My Produce" flow. Mirrors the TraceRoot "Verdant Ledger"
 * reference: a 3-step guide (choose crop -> enter quantity -> pick buyer)
 * followed by ongoing order cards.
 */
export function SellPage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [selectedCropId, setSelectedCropId] = useState<string | null>(null);
  const [quantityMan, setQuantityMan] = useState(1);
  const [offeredPrice, setOfferedPrice] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('2026-12-20');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [message, setMessage] = useState('');
  const [sellingCrop, setSellingCrop] = useState<CropRecord | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const myCrops = useMemo(() => {
    if (!db || !user) return [];
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.crops.filter(
      (crop) =>
        myFarmerIds.includes(crop.farmerId) &&
        crop.status !== 'sold' &&
        crop.availableForSaleKg > 0,
    );
  }, [db, user]);

  const myInquiries = useMemo(() => {
    if (!db || !user) return [];
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.inquiries.filter((inq) => myFarmerIds.includes(inq.farmerId));
  }, [db, user]);

  const buyers = useMemo(() => {
    if (!db) return [];
    return db.buyers;
  }, [db]);

  if (!db || !user) {
    return <LoadingSpinner label={t('loadingMarketplace')} />;
  }

  const selectedCrop = myCrops.find((c) => c.id === selectedCropId);
  const quantityKg = quantityMan * KG_PER_MAN;

  const handleSell = async (crop: CropRecord, buyerCompany: string, pricePerKg: number) => {
    if (!db) return;
    const farmer = db.farmers.find((f) => f.id === crop.farmerId);
    await createInquiry({
      buyerUserId: db.buyers[0]?.userId ?? 'usr_buyer_1',
      buyerCompany,
      cropId: crop.id,
      farmerId: crop.farmerId,
      cropName: `${crop.cropName} (${crop.variety})`,
      requestedQuantityKg: quantityKg,
      offeredPricePerKgUsd: pricePerKg,
      preferredDeliveryDate: deliveryDate,
      deliveryLocation: deliveryLocation || farmer?.district || 'Bogura',
      message: message || `${crop.cropName} — ${quantityMan} man available for sale.`,
    });
    await refreshDb();
    setConfirmed(crop.id);
    showToast(t('orderConfirmed'));
    setSellingCrop(null);
    setMessage('');
    window.setTimeout(() => setConfirmed((current) => (current === crop.id ? null : current)), 2000);
  };

  const handleAccept = async (inquiryId: string) => {
    await updateInquiryStatus(inquiryId, 'accepted', 'Accepted by producer.');
    await refreshDb();
    showToast(t('inquiryAccepted'));
  };

  const handleDecline = async (inquiryId: string) => {
    await updateInquiryStatus(inquiryId, 'declined', 'Declined at this time.');
    await refreshDb();
    showToast(t('inquiryDeclined'));
  };

  const basePrice = selectedCrop?.pricePerKgUsd ?? 1.25;
  const offerRows = [
    {
      company: buyers[0]?.companyName ?? 'PRAN Agro',
      price: basePrice,
      tone: 'primary' as const,
      badge: t('verifiedBadge'),
    },
    {
      company: buyers[1]?.companyName ?? 'Airtel Agri Cooperative',
      price: basePrice * 0.95,
      tone: 'secondary' as const,
      badge: t('cashOnDelivery'),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Step 1 — choose crop */}
      <section className="flex flex-col gap-3">
        <StepMarker index={1}>{t('chooseCrop')}</StepMarker>
        {selectedCrop && (
          <div className="self-start">
            <Pill tone="primary">{selectedCrop.cropName}</Pill>
          </div>
        )}

        {myCrops.length === 0 ? (
          <EmptyState
            title={t('noProduceToSell')}
            description={t('noProduceToSellDescription')}
          />
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {myCrops.map((crop) => {
              const isSelected = selectedCropId === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => {
                    setSelectedCropId(crop.id);
                    setQuantityMan(1);
                  }}
                  aria-pressed={isSelected}
                  className={`relative flex flex-col items-center rounded-xl border p-3 text-center transition-transform active:scale-95 ${
                    isSelected
                      ? 'border-primary bg-success-container shadow-raised'
                      : 'border-border bg-surface-container-lowest shadow-raised'
                  }`}
                >
                  <div className="mb-2 flex h-16 w-16 items-center justify-center rounded-lg bg-info-container text-primary">
                    <Package className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <span
                    className={`text-lg leading-6 font-semibold ${
                      isSelected ? 'text-on-surface' : 'text-on-surface'
                    }`}
                  >
                    {crop.cropName}
                  </span>
                  <span className="font-tabular text-xs text-on-surface-variant">
                    {formatNumber(crop.availableForSaleKg / KG_PER_MAN)} m
                  </span>
                  {isSelected && (
                    <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Step 2 — quantity */}
      <section className="flex flex-col gap-3">
        <StepMarker index={2}>{t('writeQuantity')}</StepMarker>
        <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface-container-lowest p-4 shadow-raised">
          <button
            type="button"
            aria-label={t('decrease')}
            title={t('decrease')}
            disabled={quantityMan <= 1}
            onClick={() => setQuantityMan((q) => Math.max(1, q - 1))}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-info-container text-on-surface transition-transform active:scale-95 disabled:opacity-40"
          >
            <Minus className="h-7 w-7" aria-hidden="true" />
          </button>
          <div className="flex min-w-0 flex-col items-center justify-center">
            <span className="font-tabular text-2xl leading-8 font-semibold text-primary">
              {quantityMan} {t('unitMan')}
            </span>
            <span className="text-xs leading-4 font-medium text-on-surface-variant">
              <span>{t('totalWeight')}</span>
            </span>
            <span className="font-tabular text-xs leading-4 text-on-surface-variant">
              {formatNumber(quantityKg)} {t('unitKg')}
            </span>
          </div>
          <button
            type="button"
            aria-label={t('increase')}
            title={t('increase')}
            onClick={() => setQuantityMan((q) => q + 1)}
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition-transform active:scale-95"
          >
            <Plus className="h-7 w-7" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Step 3 — buyer & price */}
      <section className="flex flex-col gap-3">
        <StepMarker
          index={3}
          action={<span className="text-sm font-semibold text-primary">{t('bestPrice')}</span>}
        >
          {t('buyerAndPrice')}
        </StepMarker>

        {offerRows.map((offer) => {
          const crop = selectedCrop ?? myCrops[0];
          const total = quantityKg * offer.price;
          return (
            <MobileCard key={offer.company} className="flex flex-col gap-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      offer.tone === 'primary'
                        ? 'bg-primary-fixed text-on-primary-fixed'
                        : 'bg-secondary-fixed text-on-secondary-fixed'
                    }`}
                    aria-hidden="true"
                  >
                    {offer.tone === 'primary' ? (
                      <Store className="h-6 w-6" />
                    ) : (
                      <Truck className="h-6 w-6" />
                    )}
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-lg leading-6 font-semibold text-on-surface">
                      {offer.company}
                    </span>
                    <span className="font-tabular text-sm leading-5 text-on-surface-variant">
                      {formatCurrency(offer.price)}/{t('unitKg')}
                    </span>
                  </div>
                </div>
                <Pill tone={offer.tone === 'primary' ? 'primary' : 'secondary'}>
                  {offer.badge}
                </Pill>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-surface-container-low px-4 py-3">
                <span className="text-sm font-medium text-on-surface-variant">
                  {t('totalEarnings')}
                </span>
                <span className="font-tabular text-lg leading-6 font-semibold text-primary">
                  {formatCurrency(total)}
                </span>
              </div>

              <Button
                className="w-full"
                onClick={() => {
                  if (!crop) return;
                  setSellingCrop(crop);
                }}
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" /> {t('sellProduce')}
              </Button>
            </MobileCard>
          );
        })}
      </section>

      {/* Ongoing orders */}
      <section className="rounded-xl border border-tertiary-fixed-dim bg-tertiary-fixed p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-on-tertiary-fixed" aria-hidden="true" />
            <span className="text-base leading-6 font-semibold text-on-tertiary-fixed">
              {t('ongoingOrders')}
            </span>
          </div>
          <Pill tone="neutral">{myInquiries.length}</Pill>
        </div>

        {myInquiries.length === 0 ? (
          <p className="text-sm text-on-tertiary-fixed">{t('negotiationNote')}</p>
        ) : (
          <div className="flex flex-col gap-2">
            {myInquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-on-surface">{inq.cropName}</span>
                  <Pill
                    tone={
                      inq.status === 'accepted' || inq.status === 'fulfilled'
                        ? 'primary'
                        : inq.status === 'declined'
                          ? 'secondary'
                          : 'tertiary'
                    }
                  >
                    {toTitleLabel(inq.status)}
                  </Pill>
                </div>
                <p className="font-tabular text-xs text-on-surface-variant">
                  {inq.buyerCompany} · {formatNumber(inq.requestedQuantityKg)} {t('unitKg')}
                  {inq.offeredPricePerKgUsd
                    ? ` · ${formatCurrency(inq.offeredPricePerKgUsd)}/${t('unitKg')}`
                    : ''}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 rounded-lg bg-surface-container-low px-3 py-2">
                    <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <div className="flex min-w-0 flex-col">
                      <span className="text-[11px] leading-4 text-on-surface-variant">
                        {t('collection')}
                      </span>
                      <span className="truncate text-sm leading-4 font-semibold text-on-surface">
                        {inq.deliveryLocation}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-surface-container-low px-3 py-2">
                    <CreditCard className="h-4 w-4 shrink-0 text-tertiary" aria-hidden="true" />
                    <div className="flex min-w-0 flex-col">
                      <span className="text-[11px] leading-4 text-on-surface-variant">
                        {t('payment')}
                      </span>
                      <span className="truncate text-sm leading-4 font-semibold text-on-surface">
                        {inq.status === 'accepted' || inq.status === 'fulfilled'
                          ? t('verifiedBadge')
                          : t('awaitingPayment')}
                      </span>
                    </div>
                  </div>
                </div>
                {inq.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => handleAccept(inq.id)}>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('accept')}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDecline(inq.id)}>
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> {t('decline')}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal
        open={Boolean(sellingCrop)}
        onClose={() => setSellingCrop(null)}
        title={`${t('sellProduce')} — ${sellingCrop?.cropName ?? ''}`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!sellingCrop) return;
            const crop = sellingCrop;
            const offer = offerRows[0];
            if (!offer) return;
            void handleSell(crop, offer.company, Number(offeredPrice) || offer.price);
          }}
          className="space-y-4"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('offeredPriceLabel')}
              type="number"
              step="0.01"
              min="0"
              value={offeredPrice}
              onChange={(e) => setOfferedPrice(e.target.value)}
              placeholder={String(selectedCrop?.pricePerKgUsd ?? 1.25)}
            />
            <Input
              label={t('deliveryDateLabel')}
              type="date"
              required
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
          </div>
          <Input
            label={t('deliveryLocationLabel')}
            required
            value={deliveryLocation}
            onChange={(e) => setDeliveryLocation(e.target.value)}
            placeholder={t('deliveryLocationPlaceholder')}
          />
          <Textarea
            label={t('qualityNotesLabel')}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t('qualityNotesPlaceholder')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setSellingCrop(null)}>
              {t('cancel')}
            </Button>
            <Button type="submit">
              {confirmed === sellingCrop?.id ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              )}
              {t('sellProduce')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
