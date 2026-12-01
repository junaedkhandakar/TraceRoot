import { z } from 'zod';

export const UserRoleSchema = z.enum(['admin', 'farmer', 'buyer']);
export type UserRole = z.infer<typeof UserRoleSchema>;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organization?: string;
  passwordHash: string;
  salt: string;
  isDemo?: boolean;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash' | 'salt'>;

export const FarmerStatusSchema = z.enum(['pending', 'verified', 'suspended']);
export type FarmerStatus = z.infer<typeof FarmerStatusSchema>;

export interface FarmerProfile {
  id: string;
  userId?: string;
  fullName: string;
  phone: string;
  email?: string;
  district: string;
  village: string;
  nationalIdLast4?: string;
  totalAcres: number;
  primaryCrops: string[];
  status: FarmerStatus;
  notes?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Farm {
  id: string;
  farmerId: string;
  name: string;
  location: string;
  district: string;
  sizeAcres: number;
  soilType: string;
  irrigationType: 'Rain-fed' | 'Drip' | 'Canal' | 'Tube-well' | 'Mixed';
  ownershipType: 'Owned' | 'Leased' | 'Shared';
  coordinates?: string;
  isDemo?: boolean;
  createdAt: string;
}

export const CropStatusSchema = z.enum([
  'planned',
  'planted',
  'growing',
  'harvested',
  'sold',
]);
export type CropStatus = z.infer<typeof CropStatusSchema>;

export interface CropRecord {
  id: string;
  farmId: string;
  farmerId: string;
  cropName: string;
  variety: string;
  season: string;
  areaAcres: number;
  plantingDate: string;
  expectedHarvestDate: string;
  actualHarvestDate?: string;
  estimatedYieldKg: number;
  actualYieldKg?: number;
  availableForSaleKg: number;
  pricePerKgUsd?: number;
  status: CropStatus;
  isListedInMarket: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const ActivityTypeSchema = z.enum([
  'land_prep',
  'planting',
  'irrigation',
  'fertilization',
  'pest_control',
  'inspection',
  'harvest',
]);
export type ActivityType = z.infer<typeof ActivityTypeSchema>;

export interface AgriculturalActivity {
  id: string;
  cropId: string;
  farmId: string;
  farmerId: string;
  activityType: ActivityType;
  date: string;
  description: string;
  quantityUsed?: string;
  costUsd?: number;
  recordedBy: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface CorporateBuyerProfile {
  id: string;
  userId: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  location: string;
  preferredCrops: string[];
  isDemo?: boolean;
  createdAt: string;
}

export const InquiryStatusSchema = z.enum([
  'pending',
  'reviewed',
  'accepted',
  'declined',
  'fulfilled',
]);
export type InquiryStatus = z.infer<typeof InquiryStatusSchema>;

export interface ProcurementInquiry {
  id: string;
  buyerUserId: string;
  buyerCompany: string;
  cropId: string;
  farmerId: string;
  cropName: string;
  requestedQuantityKg: number;
  offeredPricePerKgUsd?: number;
  preferredDeliveryDate: string;
  deliveryLocation: string;
  message: string;
  status: InquiryStatus;
  farmerResponseNote?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const QualityGradeSchema = z.enum(['Grade A', 'Grade B', 'Standard', 'Unverified']);
export type QualityGrade = z.infer<typeof QualityGradeSchema>;

export interface ProduceBatch {
  id: string;
  batchCode: string;
  cropId: string;
  farmId: string;
  farmerId: string;
  cropName: string;
  variety: string;
  quantityKg: number;
  harvestDate: string;
  qualityGrade: QualityGrade;
  qualityVerifiedBy?: string;
  qualityNotes?: string;
  storageLocation: string;
  isDemo?: boolean;
  createdAt: string;
}

export const FinancingStatusSchema = z.enum([
  'submitted',
  'under_review',
  'approved',
  'rejected',
  'disbursed_demo',
]);
export type FinancingStatus = z.infer<typeof FinancingStatusSchema>;

export interface FinancingApplication {
  id: string;
  farmerId: string;
  farmerName: string;
  farmId?: string;
  purpose: 'Seeds & Inputs' | 'Irrigation Equipment' | 'Harvest & Storage' | 'Working Capital';
  requestedAmountUsd: number;
  repaymentTermMonths: number;
  description: string;
  status: FinancingStatus;
  adminNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TraceRootDatabase {
  version: number;
  users: User[];
  farmers: FarmerProfile[];
  farms: Farm[];
  crops: CropRecord[];
  activities: AgriculturalActivity[];
  buyers: CorporateBuyerProfile[];
  inquiries: ProcurementInquiry[];
  batches: ProduceBatch[];
  financingApplications: FinancingApplication[];
}
