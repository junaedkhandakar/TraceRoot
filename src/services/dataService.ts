import {
  ActivityType,
  AgriculturalActivity,
  CorporateBuyerProfile,
  CropRecord,
  CropStatus,
  Farm,
  FarmerProfile,
  FarmerStatus,
  FinancingApplication,
  FinancingStatus,
  InquiryStatus,
  ProcurementInquiry,
  ProduceBatch,
  QualityGrade,
  TraceRootDatabase,
} from '@/types/domain';
import { ensureDatabaseInitialized, saveDatabase } from '@/services/storage';
import { createBatchCode, createId } from '@/utils/id';

export async function getDatabase(): Promise<TraceRootDatabase> {
  return ensureDatabaseInitialized();
}

// --- Farmers ---
export async function createFarmer(
  input: Omit<FarmerProfile, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
    status?: FarmerStatus;
  },
): Promise<FarmerProfile> {
  const db = await ensureDatabaseInitialized();
  const now = new Date().toISOString();
  const farmer: FarmerProfile = {
    ...input,
    id: createId('frm'),
    status: input.status ?? 'pending',
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  db.farmers.unshift(farmer);
  saveDatabase(db);
  return farmer;
}

export async function updateFarmer(
  id: string,
  updates: Partial<Omit<FarmerProfile, 'id' | 'createdAt'>>,
): Promise<FarmerProfile> {
  const db = await ensureDatabaseInitialized();
  const idx = db.farmers.findIndex((f) => f.id === id);
  if (idx === -1) throw new Error('Farmer profile not found.');
  const existing = db.farmers[idx]!;
  const updated: FarmerProfile = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  db.farmers[idx] = updated;
  saveDatabase(db);
  return updated;
}

// --- Farms ---
export async function createFarm(
  input: Omit<Farm, 'id' | 'createdAt'>,
): Promise<Farm> {
  const db = await ensureDatabaseInitialized();
  const farm: Farm = {
    ...input,
    id: createId('farm'),
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  db.farms.unshift(farm);

  // Recalculate farmer totalAcres
  const farmer = db.farmers.find((f) => f.id === input.farmerId);
  if (farmer) {
    farmer.totalAcres = db.farms
      .filter((f) => f.farmerId === farmer.id)
      .reduce((sum, f) => sum + f.sizeAcres, 0);
    farmer.updatedAt = new Date().toISOString();
  }

  saveDatabase(db);
  return farm;
}

// --- Crops ---
export async function createCrop(
  input: Omit<CropRecord, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<CropRecord> {
  const db = await ensureDatabaseInitialized();
  const now = new Date().toISOString();
  const crop: CropRecord = {
    ...input,
    id: createId('crp'),
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  db.crops.unshift(crop);
  saveDatabase(db);
  return crop;
}

export async function updateCrop(
  id: string,
  updates: Partial<Omit<CropRecord, 'id' | 'createdAt'>> & { status?: CropStatus },
): Promise<CropRecord> {
  const db = await ensureDatabaseInitialized();
  const idx = db.crops.findIndex((c) => c.id === id);
  if (idx === -1) throw new Error('Crop record not found.');
  const existing = db.crops[idx]!;
  const updated: CropRecord = {
    ...existing,
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  db.crops[idx] = updated;
  saveDatabase(db);
  return updated;
}

// --- Agricultural Activities ---
export async function createActivity(
  input: Omit<AgriculturalActivity, 'id' | 'createdAt'> & { activityType: ActivityType },
): Promise<AgriculturalActivity> {
  const db = await ensureDatabaseInitialized();
  const activity: AgriculturalActivity = {
    ...input,
    id: createId('act'),
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  db.activities.unshift(activity);
  saveDatabase(db);
  return activity;
}

// --- Corporate Buyers ---
export async function upsertBuyerProfile(
  userId: string,
  input: Omit<CorporateBuyerProfile, 'id' | 'userId' | 'createdAt'>,
): Promise<CorporateBuyerProfile> {
  const db = await ensureDatabaseInitialized();
  const existingIdx = db.buyers.findIndex((b) => b.userId === userId);
  if (existingIdx !== -1) {
    const existing = db.buyers[existingIdx]!;
    const updated: CorporateBuyerProfile = {
      ...existing,
      ...input,
      isDemo: false,
    };
    db.buyers[existingIdx] = updated;
    saveDatabase(db);
    return updated;
  }
  const created: CorporateBuyerProfile = {
    ...input,
    id: createId('buy'),
    userId,
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  db.buyers.unshift(created);
  saveDatabase(db);
  return created;
}

// --- Procurement Inquiries ---
export async function createInquiry(
  input: Omit<ProcurementInquiry, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
): Promise<ProcurementInquiry> {
  const db = await ensureDatabaseInitialized();
  const now = new Date().toISOString();
  const inquiry: ProcurementInquiry = {
    ...input,
    id: createId('inq'),
    status: 'pending',
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  db.inquiries.unshift(inquiry);
  saveDatabase(db);
  return inquiry;
}

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  farmerResponseNote?: string,
): Promise<ProcurementInquiry> {
  const db = await ensureDatabaseInitialized();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) throw new Error('Inquiry not found.');
  const existing = db.inquiries[idx]!;
  const updated: ProcurementInquiry = {
    ...existing,
    status,
    farmerResponseNote: farmerResponseNote ?? existing.farmerResponseNote,
    updatedAt: new Date().toISOString(),
  };
  db.inquiries[idx] = updated;
  saveDatabase(db);
  return updated;
}

// --- Produce Batches & Traceability ---
export async function createBatch(
  input: Omit<ProduceBatch, 'id' | 'batchCode' | 'createdAt'>,
): Promise<ProduceBatch> {
  const db = await ensureDatabaseInitialized();
  const batch: ProduceBatch = {
    ...input,
    id: createId('bat'),
    batchCode: createBatchCode(input.cropName),
    isDemo: false,
    createdAt: new Date().toISOString(),
  };
  db.batches.unshift(batch);
  saveDatabase(db);
  return batch;
}

export async function updateBatchQuality(
  id: string,
  qualityGrade: QualityGrade,
  qualityVerifiedBy: string,
  qualityNotes: string,
): Promise<ProduceBatch> {
  const db = await ensureDatabaseInitialized();
  const idx = db.batches.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error('Batch not found.');
  const existing = db.batches[idx]!;
  const updated: ProduceBatch = {
    ...existing,
    qualityGrade,
    qualityVerifiedBy,
    qualityNotes,
  };
  db.batches[idx] = updated;
  saveDatabase(db);
  return updated;
}

// --- Financing Applications ---
export async function createFinancingApplication(
  input: Omit<FinancingApplication, 'id' | 'status' | 'createdAt' | 'updatedAt'>,
): Promise<FinancingApplication> {
  const db = await ensureDatabaseInitialized();
  const now = new Date().toISOString();
  const app: FinancingApplication = {
    ...input,
    id: createId('fin'),
    status: 'submitted',
    isDemo: false,
    createdAt: now,
    updatedAt: now,
  };
  db.financingApplications.unshift(app);
  saveDatabase(db);
  return app;
}

export async function reviewFinancingApplication(
  id: string,
  status: FinancingStatus,
  reviewedBy: string,
  adminNotes: string,
): Promise<FinancingApplication> {
  const db = await ensureDatabaseInitialized();
  const idx = db.financingApplications.findIndex((f) => f.id === id);
  if (idx === -1) throw new Error('Financing application not found.');
  const existing = db.financingApplications[idx]!;
  const now = new Date().toISOString();
  const updated: FinancingApplication = {
    ...existing,
    status,
    reviewedBy,
    reviewedAt: now,
    adminNotes,
    updatedAt: now,
  };
  db.financingApplications[idx] = updated;
  saveDatabase(db);
  return updated;
}
