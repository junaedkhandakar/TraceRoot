import { describe, expect, it } from 'vitest';
import {
  createActivity,
  createBatch,
  createCrop,
  createFarm,
  createFarmer,
  createFinancingApplication,
  createInquiry,
  getDatabase,
  reviewFinancingApplication,
  updateBatchQuality,
  updateCrop,
  updateInquiryStatus,
} from '@/services/dataService';

describe('TraceRoot Core Agricultural & Marketplace Workflows', () => {
  it('registers a farmer, adds a farm, and recalculates totalAcres', async () => {
    const farmer = await createFarmer({
      fullName: 'Salma Khatun',
      phone: '+880 1700-000111',
      district: 'Rangpur',
      village: 'Mithapukur',
      totalAcres: 0,
      primaryCrops: ['Potato'],
    });

    await createFarm({
      farmerId: farmer.id,
      name: 'Mithapukur Plot A',
      location: 'Mithapukur',
      district: 'Rangpur',
      sizeAcres: 4.5,
      soilType: 'Sandy Loam',
      irrigationType: 'Tube-well',
      ownershipType: 'Owned',
    });

    const db = await getDatabase();
    const updatedFarmer = db.farmers.find((f) => f.id === farmer.id);
    expect(updatedFarmer?.totalAcres).toBe(4.5);
  });

  it('tracks crop lifecycle, activities, harvest, and batch traceability', async () => {
    const crop = await createCrop({
      farmId: 'farm_1',
      farmerId: 'frm_1',
      cropName: 'Lentil',
      variety: 'BARI Masur-8',
      season: 'Rabi 2026',
      areaAcres: 2.0,
      plantingDate: '2026-11-10',
      expectedHarvestDate: '2027-03-01',
      estimatedYieldKg: 1800,
      availableForSaleKg: 1800,
      pricePerKgUsd: 1.4,
      status: 'planted',
      isListedInMarket: true,
    });

    await createActivity({
      cropId: crop.id,
      farmId: 'farm_1',
      farmerId: 'frm_1',
      activityType: 'fertilization',
      date: '2026-11-25',
      description: 'Applied phosphorus basal dose.',
      quantityUsed: '40 kg TSP',
      costUsd: 35,
      recordedBy: 'Karim Uddin',
    });

    const harvested = await updateCrop(crop.id, {
      status: 'harvested',
      actualYieldKg: 1950,
      availableForSaleKg: 1950,
      actualHarvestDate: '2027-03-02',
    });
    expect(harvested.actualYieldKg).toBe(1950);

    const batch = await createBatch({
      cropId: crop.id,
      farmId: 'farm_1',
      farmerId: 'frm_1',
      cropName: crop.cropName,
      variety: crop.variety,
      quantityKg: 1500,
      harvestDate: '2027-03-02',
      qualityGrade: 'Unverified',
      storageLocation: 'Sherpur Shed',
    });
    expect(batch.batchCode).toMatch(/^TR-\d{4}-LEN-/);

    const verified = await updateBatchQuality(batch.id, 'Grade A', 'Amira Rahman', 'Clean seed lot');
    expect(verified.qualityGrade).toBe('Grade A');
  });

  it('handles buyer inquiry and financing application review', async () => {
    const inquiry = await createInquiry({
      buyerUserId: 'usr_buyer_1',
      buyerCompany: 'Bengal Harvest Foods Ltd.',
      cropId: 'crp_1',
      farmerId: 'frm_1',
      cropName: 'Aromatic Rice (Chinigura)',
      requestedQuantityKg: 2000,
      offeredPricePerKgUsd: 1.15,
      preferredDeliveryDate: '2026-12-15',
      deliveryLocation: 'Dhaka Hub',
      message: 'Need 2 MT.',
    });

    const accepted = await updateInquiryStatus(inquiry.id, 'accepted', 'Confirmed.');
    expect(accepted.status).toBe('accepted');

    const app = await createFinancingApplication({
      farmerId: 'frm_1',
      farmerName: 'Karim Uddin',
      purpose: 'Seeds & Inputs',
      requestedAmountUsd: 600,
      repaymentTermMonths: 6,
      description: 'Seeds for winter crop.',
    });

    const reviewed = await reviewFinancingApplication(
      app.id,
      'approved',
      'Amira Rahman',
      'Verified farm history.',
    );
    expect(reviewed.status).toBe('approved');
  });
});
