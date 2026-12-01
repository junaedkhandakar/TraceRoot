import React, { useMemo, useState } from 'react';
import { Plus, CheckCircle2, XCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { createFinancingApplication, reviewFinancingApplication } from '@/services/dataService';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { FinancingApplication } from '@/types/domain';
import { formatCurrency, formatDate, toTitleLabel } from '@/utils/format';

export function FinancingPage() {
  const { user, db, refreshDb } = useAuth();
  const { showToast } = useToast();

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [purpose, setPurpose] = useState<FinancingApplication['purpose']>('Seeds & Inputs');
  const [amount, setAmount] = useState('1000');
  const [termMonths, setTermMonths] = useState('6');
  const [description, setDescription] = useState('');

  const myFarmer = useMemo(
    () => db?.farmers.find((f) => f.userId === user?.id) ?? db?.farmers[0],
    [db, user],
  );

  const visibleApps = useMemo(() => {
    if (!db || !user) return [];
    if (user.role === 'admin') return db.financingApplications;
    const myFarmerIds = db.farmers.filter((f) => f.userId === user.id).map((f) => f.id);
    return db.financingApplications.filter((a) => myFarmerIds.includes(a.farmerId));
  }, [db, user]);

  if (!db || !user) {
    return <LoadingSpinner label="Loading financing applications..." />;
  }

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myFarmer) {
      showToast('A farmer profile is required to submit a financing application.', 'error');
      return;
    }
    await createFinancingApplication({
      farmerId: myFarmer.id,
      farmerName: myFarmer.fullName,
      purpose,
      requestedAmountUsd: Math.max(50, Number(amount) || 500),
      repaymentTermMonths: Math.max(1, Number(termMonths) || 6),
      description,
    });
    await refreshDb();
    showToast('Financing application submitted for review.');
    setApplyModalOpen(false);
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1C30]">
            Financing Applications
          </h1>
          <p className="text-sm text-[#64748B]">
            Submit seasonal input financing requests and track administrative review status.
          </p>
        </div>
        {user.role === 'farmer' && (
          <Button onClick={() => setApplyModalOpen(true)}>
            <Plus className="h-4 w-4" /> New Financing Request
          </Button>
        )}
      </div>

      <Alert variant="warning" title="Preliminary MVP Workflow Notice">
        TraceRoot does not issue loans or process bank transfers in this MVP. This module
        demonstrates the application intake and administrative review workflow.
      </Alert>

      {visibleApps.length === 0 ? (
        <EmptyState
          title="No financing applications"
          description="Farmers can submit seasonal financing requests linked to their farm records."
        />
      ) : (
        <div className="space-y-4">
          {visibleApps.map((app) => (
            <Card key={app.id}>
              <CardHeader
                title={`${app.farmerName} — ${app.purpose}`}
                subtitle={`Submitted ${formatDate(app.createdAt)} · Term: ${app.repaymentTermMonths} months`}
                action={
                  <div className="flex items-center gap-2">
                    <DemoBadge show={app.isDemo} />
                    <Badge
                      variant={
                        app.status === 'approved' || app.status === 'disbursed_demo'
                          ? 'success'
                          : app.status === 'rejected'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {toTitleLabel(app.status)}
                    </Badge>
                  </div>
                }
              />
              <CardBody className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#424843]">{app.description}</p>
                  <p className="font-tabular text-xl font-bold text-[#047857]">
                    {formatCurrency(app.requestedAmountUsd)}
                  </p>
                </div>

                {app.adminNotes && (
                  <p className="rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] px-3.5 py-2.5 text-xs text-[#424843]">
                    <strong>Review Note:</strong> {app.adminNotes}
                    {app.reviewedBy ? ` — ${app.reviewedBy}` : ''}
                  </p>
                )}

                {user.role === 'admin' &&
                  (app.status === 'submitted' || app.status === 'under_review') && (
                    <div className="flex flex-wrap gap-2 border-t border-[#E7E5E0]/80 pt-3">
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
                          showToast('Application approved.');
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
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
                          showToast('Application marked as rejected.');
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </Button>
                    </div>
                  )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title="Submit Financing Request"
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <Select
            label="Financing Purpose"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value as FinancingApplication['purpose'])}
            options={[
              { value: 'Seeds & Inputs', label: 'Seeds & Inputs' },
              { value: 'Irrigation Equipment', label: 'Irrigation Equipment' },
              { value: 'Harvest & Storage', label: 'Harvest & Storage' },
              { value: 'Working Capital', label: 'Working Capital' },
            ]}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Requested Amount (USD)"
              type="number"
              min="50"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Input
              label="Repayment Term (Months)"
              type="number"
              min="1"
              max="36"
              required
              value={termMonths}
              onChange={(e) => setTermMonths(e.target.value)}
            />
          </div>
          <Textarea
            label="Use of Funds & Crop Plan"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain how the funds will support this season's cultivation..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit Application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
