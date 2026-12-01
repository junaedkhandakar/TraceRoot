import React, { useMemo, useState } from 'react';
import {
  Landmark,
  FileText,
  ShieldCheck,
  Banknote,
  CheckCircle2,
  XCircle,
  Hourglass,
  ThumbsUp,
  Loader2,
  Volume2,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useToast } from '@/contexts/ToastContext';
import { createFinancingApplication, reviewFinancingApplication } from '@/services/dataService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Modal } from '@/components/ui/Modal';
import { MobileCard, Pill } from '@/components/ui/MobileCard';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { FinancingApplication, FinancingStatus } from '@/types/domain';
import { formatCurrency, formatDate, toTitleLabel } from '@/utils/format';

const ELIGIBILITY_USD = 500;

/**
 * Mobile-first financing screen. Mirrors the TraceRoot "Verdant Ledger"
 * reference: a prominent apply CTA, an eligibility card, a 3-step stage
 * tracker and current application status cards.
 */
export function FinancingPage() {
  const { user, db, refreshDb } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [readingId, setReadingId] = useState<string | null>(null);

  const [purpose, setPurpose] = useState<FinancingApplication['purpose']>('Seeds & Inputs');
  const [amount, setAmount] = useState('500');
  const [termMonths, setTermMonths] = useState('6');
  const [description, setDescription] = useState('');

  const primaryFarmer = useMemo(
    () => db?.farmers.find((f) => f.userId === user?.id),
    [db, user],
  );

  const visibleApps = useMemo(() => {
    if (!db || !user) return [];
    if (user.role === 'admin') return db.financingApplications;
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.financingApplications.filter((a) => myFarmerIds.includes(a.farmerId));
  }, [db, user]);

  if (!db || !user) {
    return <LoadingSpinner label={t('loadingFinancing')} />;
  }

  const currentApp = visibleApps.find((a) =>
    ['approved', 'disbursed_demo', 'submitted', 'under_review'].includes(a.status),
  );
  const previousApps = visibleApps.filter((a) => a.id !== currentApp?.id);

  /** Stage index reached by an application status (0-2). */
  const stageFor = (status: FinancingStatus): number => {
    if (status === 'approved' || status === 'disbursed_demo') return 2;
    if (status === 'under_review') return 1;
    return 0;
  };

  const readOut = (id: string, text: string) => {
    setReadingId(id);
    showToast(text);
    window.setTimeout(() => setReadingId((current) => (current === id ? null : current)), 1600);
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!primaryFarmer) {
      showToast(t('farmerProfileRequired'), 'error');
      return;
    }
    await createFinancingApplication({
      farmerId: primaryFarmer.id,
      farmerName: primaryFarmer.fullName,
      purpose,
      requestedAmountUsd: Math.max(50, Number(amount) || ELIGIBILITY_USD),
      repaymentTermMonths: Math.max(1, Number(termMonths) || 6),
      description,
    });
    await refreshDb();
    showToast(t('loanSubmitted'));
    setApplyModalOpen(false);
    setDescription('');
  };

  const stages = [
    { key: 'apply', label: t('stageApply'), icon: FileText },
    { key: 'verify', label: t('stageVerify'), icon: ShieldCheck },
    { key: 'disburse', label: t('stageDisburse'), icon: Banknote },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Primary CTA */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-primary p-4 shadow-float">
        <button
          type="button"
          onClick={() => setApplyModalOpen(true)}
          className="flex min-h-[56px] flex-1 items-center gap-3 text-left transition-transform active:scale-[0.98]"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-container">
            <Landmark className="h-7 w-7 text-on-primary-container" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-xl leading-7 font-semibold text-white">
              {t('applyForFinancing')}
            </span>
            <span className="text-sm leading-5 text-on-primary-container">{t('easyInstalments')}</span>
          </span>
        </button>
        <button
          type="button"
          aria-label={`${t('applyForFinancing')} ${t('listen')}`}
          onClick={() => readOut('apply', t('applyForFinancing'))}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-on-primary-container/20 text-white transition-colors hover:bg-on-primary-container/30"
        >
          {readingId === 'apply' ? (
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          ) : (
            <Volume2 className="h-6 w-6" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Eligibility card */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-on-primary-fixed">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-xs leading-4 font-medium text-on-surface-variant">
                {t('yourEligibility')}
              </span>
              <span className="font-tabular truncate text-2xl leading-8 font-semibold text-primary">
                {formatCurrency(ELIGIBILITY_USD)} {t('eligibleUpTo')}
              </span>
            </span>
          </div>
          <button
            type="button"
            aria-label={`${t('yourEligibility')} ${t('listen')}`}
            onClick={() =>
              readOut('eligibility', `${t('yourEligibility')} ${formatCurrency(ELIGIBILITY_USD)}`)
            }
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-container-low text-primary transition-transform active:scale-95"
          >
            {readingId === 'eligibility' ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
            ) : (
              <Volume2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-4 rounded-xl bg-surface-container-low p-4">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-on-primary-fixed">
            <ShieldCheck className="h-8 w-8" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-base leading-6 font-semibold text-on-surface">
              {t('cropsAndLandVerified')}
            </span>
            <span className="text-sm leading-5 text-on-surface-variant">
              {t('eligibleNoCollateral')}
            </span>
          </span>
        </div>
      </MobileCard>

      {/* Stage tracker */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg leading-6 font-semibold text-on-surface">
            {t('applicationStages')}
          </h3>
          <Pill tone="primary">3 {t('simpleStages')}</Pill>
        </div>

        <div className="grid grid-cols-3 items-start gap-2 pt-1">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            const reached = currentApp ? stageFor(currentApp.status) >= index : index === 0;
            const isCurrent = currentApp ? stageFor(currentApp.status) === index : false;
            return (
              <div key={stage.key} className="flex flex-col items-center gap-1 text-center">
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-xl shadow-inset ${
                    reached ? 'bg-primary text-white' : 'bg-primary-fixed text-on-primary-fixed'
                  }`}
                >
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <span className="mt-1 text-sm leading-5 font-medium text-on-surface">
                  {stage.label}
                </span>
                <span
                  className={`text-[11px] leading-4 ${
                    reached ? 'font-medium text-primary' : 'text-on-tertiary-fixed-variant'
                  }`}
                >
                  {reached ? t('completed') : t('ready')}
                </span>
                {isCurrent && (
                  <span className="mt-0.5 rounded-full bg-surface-container px-2 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                    {t('currentStage')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </MobileCard>

      {/* Current application status */}
      <MobileCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs leading-4 font-medium text-on-surface-variant">
            {t('currentStatus')}
          </span>
          {currentApp && (
            <Pill tone={currentApp.status === 'approved' ? 'primary' : 'tertiary'}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {toTitleLabel(currentApp.status)}
            </Pill>
          )}
        </div>

        {!currentApp ? (
          <EmptyState
            title={t('noActiveApplication')}
            description={t('noActiveApplicationDescription')}
          />
        ) : (
          <>
            <div className="flex items-center gap-4 rounded-xl bg-primary-fixed/40 p-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                <ThumbsUp className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-base leading-6 font-semibold text-on-primary-fixed">
                  {t('loanApprovedTitle')}
                </span>
                <span className="text-sm leading-5 text-on-primary-fixed-variant">
                  {t('loanApprovedNote')}
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low p-4">
              <span className="flex min-w-0 flex-col">
                <span className="text-base leading-6 font-semibold text-on-surface">
                  {currentApp.purpose}
                </span>
                <span className="text-sm leading-5 text-on-surface-variant">
                  {formatDate(currentApp.createdAt)} · {currentApp.repaymentTermMonths}{' '}
                  {t('monthUnit')}
                </span>
              </span>
              <span className="font-tabular shrink-0 text-xl leading-7 font-bold text-primary">
                {formatCurrency(currentApp.requestedAmountUsd)}
              </span>
            </div>

            {currentApp.adminNotes && (
              <p className="rounded-xl bg-surface-container-low px-4 py-3 text-sm leading-5 text-on-surface-variant">
                <strong className="text-on-surface">{t('reviewNoteLabel')}</strong>{' '}
                {currentApp.adminNotes}
                {currentApp.reviewedBy ? ` — ${currentApp.reviewedBy}` : ''}
              </p>
            )}
          </>
        )}
      </MobileCard>

      {/* Previous applications */}
      {previousApps.length > 0 && (
        <MobileCard className="flex flex-col gap-3 p-5">
          <h3 className="text-lg leading-6 font-semibold text-on-surface">
            {t('previousApplication')}
          </h3>
          {previousApps.map((app) => (
            <div
              key={app.id}
              className="flex items-center justify-between gap-3 rounded-xl bg-surface-container-low p-4"
            >
              <span className="flex min-w-0 items-center gap-3">
                <Hourglass
                  className="h-5 w-5 shrink-0 text-tertiary"
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-base leading-6 font-semibold text-on-surface">
                    {app.purpose}
                  </span>
                  <span className="truncate text-sm leading-5 text-on-surface-variant">
                    {app.description}
                  </span>
                </span>
              </span>
              <Pill tone={app.status === 'rejected' ? 'secondary' : 'tertiary'}>
                {toTitleLabel(app.status)}
              </Pill>
            </div>
          ))}
        </MobileCard>
      )}

      {/* Trust banner */}
      <div className="flex items-center gap-4 overflow-hidden rounded-xl bg-surface-container-low p-4">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-on-primary-fixed">
          <Banknote className="h-9 w-9" aria-hidden="true" />
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-base leading-6 font-semibold text-on-surface">
            {t('easySafeLoan')}
          </span>
          <span className="text-sm leading-5 text-on-surface-variant">{t('easySafeLoanNote')}</span>
        </span>
      </div>

      {/* Admin review controls */}
      {user.role === 'admin' && visibleApps.length > 0 && (
        <MobileCard className="flex flex-col gap-3 p-5">
          <h3 className="text-lg leading-6 font-semibold text-on-surface">
            {t('currentStatus')} — {t('adminReview')}
          </h3>
          {visibleApps.map((app) => (
            <div key={app.id} className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-semibold text-on-surface">
                  {app.farmerName} — {app.purpose}
                </span>
                <Pill tone={app.status === 'approved' ? 'primary' : 'tertiary'}>
                  {toTitleLabel(app.status)}
                </Pill>
              </div>
              <p className="font-tabular text-sm text-on-surface-variant">
                {formatCurrency(app.requestedAmountUsd)} · {app.repaymentTermMonths}{' '}
                {t('monthUnit')}
              </p>
              {(app.status === 'submitted' || app.status === 'under_review') && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={async () => {
                      await reviewFinancingApplication(
                        app.id,
                        'approved',
                        user.name,
                        'Approved in MVP review workflow.',
                      );
                      await refreshDb();
                      showToast(t('applicationApproved'));
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {t('approve')}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await reviewFinancingApplication(
                        app.id,
                        'rejected',
                        user.name,
                        'Declined — additional farm records required.',
                      );
                      await refreshDb();
                      showToast(t('applicationRejected'));
                    }}
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" /> {t('reject')}
                  </Button>
                </div>
              )}
            </div>
          ))}
        </MobileCard>
      )}

      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={t('submitFinancingRequest')}
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <Select
            label={t('financingPurposeLabel')}
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as FinancingApplication['purpose'])}
            options={[
              { value: 'Seeds & Inputs', label: t('purposeSeedsInputs') },
              { value: 'Irrigation Equipment', label: t('purposeIrrigationEquipment') },
              { value: 'Harvest & Storage', label: t('purposeHarvestStorage') },
              { value: 'Working Capital', label: t('purposeWorkingCapital') },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('requestedAmountLabel')}
              type="number"
              min="50"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              label={t('repaymentTermLabel')}
              type="number"
              min="1"
              max="36"
              required
              value={termMonths}
              onChange={(e) => setTermMonths(e.target.value)}
            />
          </div>
          <Textarea
            label={t('useOfFundsLabel')}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('useOfFundsPlaceholder')}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setApplyModalOpen(false)}>
              {t('cancel')}
            </Button>
            <Button type="submit">{t('submitApplication')}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
