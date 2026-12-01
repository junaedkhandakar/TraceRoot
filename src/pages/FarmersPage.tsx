import React, { useMemo, useState } from 'react';
import { Plus, Search, MapPin, CheckCircle2, Phone, Tractor } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { createFarm, createFarmer, updateFarmer } from '@/services/dataService';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge, DemoBadge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { EmptyState, LoadingSpinner } from '@/components/ui/EmptyState';
import { Farm, FarmerStatus } from '@/types/domain';
import { formatNumber, toTitleLabel } from '@/utils/format';

export function FarmersPage() {
  const { user, db, refreshDb } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [districtFilter, setDistrictFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [farmerModalOpen, setFarmerModalOpen] = useState(false);
  const [farmModalFarmerId, setFarmModalFarmerId] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');
  const [primaryCropsText, setPrimaryCropsText] = useState('');

  const [farmName, setFarmName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [farmDistrict, setFarmDistrict] = useState('');
  const [sizeAcres, setSizeAcres] = useState('2.5');
  const [soilType, setSoilType] = useState('Alluvial Loam');
  const [irrigationType, setIrrigationType] = useState<Farm['irrigationType']>('Tube-well');
  const [ownershipType, setOwnershipType] = useState<Farm['ownershipType']>('Owned');
  const [coordinates, setCoordinates] = useState('');

  const districts = useMemo(() => {
    if (!db) return [];
    return Array.from(new Set(db.farmers.map((f) => f.district))).sort();
  }, [db]);

  const filteredFarmers = useMemo(() => {
    if (!db || !user) return [];
    return db.farmers.filter((farmer) => {
      if (user.role === 'farmer' && farmer.userId && farmer.userId !== user.id) {
        return false;
      }
      if (user.role === 'farmer' && !farmer.userId) {
        return false;
      }
      const matchesSearch =
        farmer.fullName.toLowerCase().includes(search.toLowerCase()) ||
        farmer.district.toLowerCase().includes(search.toLowerCase()) ||
        farmer.village.toLowerCase().includes(search.toLowerCase()) ||
        farmer.primaryCrops.some((c) => c.toLowerCase().includes(search.toLowerCase()));
      const matchesDistrict = districtFilter === 'all' || farmer.district === districtFilter;
      const matchesStatus = statusFilter === 'all' || farmer.status === statusFilter;
      return matchesSearch && matchesDistrict && matchesStatus;
    });
  }, [db, user, search, districtFilter, statusFilter]);

  if (!db || !user) {
    return <LoadingSpinner label="Loading farmer records..." />;
  }

  const totalShownAcres = filteredFarmers.reduce((s, f) => s + f.totalAcres, 0);

  const handleCreateFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createFarmer({
        fullName,
        phone,
        district,
        village,
        totalAcres: 0,
        primaryCrops: primaryCropsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        status: user.role === 'admin' ? 'verified' : 'pending',
      });
      await refreshDb();
      showToast(`Farmer "${fullName}" registered.`);
      setFarmerModalOpen(false);
      setFullName('');
      setPhone('');
      setDistrict('');
      setVillage('');
      setPrimaryCropsText('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to register farmer.', 'error');
    }
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!farmModalFarmerId) return;
    try {
      await createFarm({
        farmerId: farmModalFarmerId,
        name: farmName,
        location: farmLocation,
        district: farmDistrict,
        sizeAcres: Math.max(0.1, Number(sizeAcres) || 1),
        soilType,
        irrigationType,
        ownershipType,
        coordinates: coordinates || undefined,
      });
      await refreshDb();
      showToast(`Farm "${farmName}" added.`);
      setFarmModalFarmerId(null);
      setFarmName('');
      setFarmLocation('');
      setFarmDistrict('');
      setSizeAcres('2.5');
      setCoordinates('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to register farm.', 'error');
    }
  };

  const handleStatusChange = async (farmerId: string, status: FarmerStatus) => {
    await updateFarmer(farmerId, { status });
    await refreshDb();
    showToast(`Farmer status updated to ${toTitleLabel(status)}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1C30]">
            Farmers & Farms Registry
          </h1>
          <p className="text-sm text-[#64748B]">
            Verified grower profiles, surveyed land parcels, and regional cultivation capacity.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-tabular hidden rounded-lg border border-[#E7E5E0] bg-white px-3 py-1.5 text-xs font-semibold text-[#424843] sm:inline-block">
            {filteredFarmers.length} Farmers · {formatNumber(totalShownAcres)} Acres
          </span>
          {user.role === 'admin' && (
            <Button onClick={() => setFarmerModalOpen(true)}>
              <Plus className="h-4 w-4" /> Register Farmer
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search name, village, or crop..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-[#E7E5E0] bg-white py-2 pr-3 pl-9 text-sm text-[#0B1C30] placeholder:text-[#64748B]/60 focus:border-[#0D2818] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
            />
          </div>
          <Select
            aria-label="Filter by district"
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Districts' },
              ...districts.map((d) => ({ value: d, label: d })),
            ]}
          />
          <Select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Verification Statuses' },
              { value: 'verified', label: 'Verified' },
              { value: 'pending', label: 'Pending' },
              { value: 'suspended', label: 'Suspended' },
            ]}
          />
        </CardBody>
      </Card>

      {filteredFarmers.length === 0 ? (
        <EmptyState
          title="No farmers match your filters"
          description="Try clearing your search filters or register a new farmer profile."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filteredFarmers.map((farmer) => {
            const farmerFarms = db.farms.filter((f) => f.farmerId === farmer.id);
            const farmerCrops = db.crops.filter((c) => c.farmerId === farmer.id);

            return (
              <Card key={farmer.id}>
                <CardHeader
                  title={farmer.fullName}
                  subtitle={`${farmer.village}, ${farmer.district}`}
                  action={
                    <div className="flex items-center gap-2">
                      <DemoBadge show={farmer.isDemo} />
                      <Badge
                        variant={
                          farmer.status === 'verified'
                            ? 'success'
                            : farmer.status === 'suspended'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {toTitleLabel(farmer.status)}
                      </Badge>
                    </div>
                  }
                />
                <CardBody className="space-y-4">
                  <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#E7E5E0]/70 bg-[#FAF8F5] p-3 text-xs">
                    <div>
                      <span className="text-[#64748B]">Contact</span>
                      <p className="font-tabular mt-0.5 flex items-center gap-1 font-semibold text-[#0B1C30]">
                        <Phone className="h-3 w-3 text-[#10B981]" />
                        {farmer.phone || '—'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Total Land</span>
                      <p className="font-tabular mt-0.5 flex items-center gap-1 font-semibold text-[#0B1C30]">
                        <MapPin className="h-3 w-3 text-[#10B981]" />
                        {formatNumber(farmer.totalAcres)} ac
                      </p>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Crops</span>
                      <p className="font-tabular mt-0.5 font-semibold text-[#0B1C30]">
                        {farmerCrops.length} recorded
                      </p>
                    </div>
                  </div>

                  {farmer.primaryCrops.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {farmer.primaryCrops.map((crop) => (
                        <Badge key={crop} variant="neutral">
                          {crop}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="space-y-2 border-t border-[#E7E5E0]/80 pt-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Registered Farm Parcels ({farmerFarms.length})
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setFarmModalFarmerId(farmer.id);
                          setFarmDistrict(farmer.district);
                        }}
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Farm
                      </Button>
                    </div>

                    {farmerFarms.length === 0 ? (
                      <p className="text-xs text-[#64748B]">No farms registered yet.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {farmerFarms.map((farm) => (
                          <div
                            key={farm.id}
                            className="flex items-center justify-between rounded-lg border border-[#E7E5E0]/60 bg-[#FAF8F5] px-3 py-2 text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <Tractor className="h-3.5 w-3.5 text-[#047857]" />
                              <div>
                                <span className="font-semibold text-[#0B1C30]">{farm.name}</span>
                                <span className="text-[#64748B]">
                                  {' '}
                                  · {farm.soilType} · {farm.irrigationType}
                                </span>
                              </div>
                            </div>
                            <span className="font-tabular font-semibold text-[#0B1C30]">
                              {formatNumber(farm.sizeAcres)} ac ({farm.ownershipType})
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {user.role === 'admin' && (
                    <div className="flex flex-wrap gap-2 border-t border-[#E7E5E0]/80 pt-3">
                      {farmer.status !== 'verified' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleStatusChange(farmer.id, 'verified')}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Verify Farmer
                        </Button>
                      )}
                      {farmer.status !== 'suspended' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(farmer.id, 'suspended')}
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={farmerModalOpen}
        onClose={() => setFarmerModalOpen(false)}
        title="Register New Farmer"
      >
        <form onSubmit={handleCreateFarmer} className="space-y-4">
          <Input
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Mizanur Rahman"
          />
          <Input
            label="Phone Number"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 17XX-XXXXXX"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="District"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="e.g., Bogura"
            />
            <Input
              label="Village / Union"
              required
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              placeholder="e.g., Sherpur"
            />
          </div>
          <Input
            label="Primary Crops (comma-separated)"
            value={primaryCropsText}
            onChange={(e) => setPrimaryCropsText(e.target.value)}
            placeholder="Aromatic Rice, Potato, Maize"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setFarmerModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Farmer</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(farmModalFarmerId)}
        onClose={() => setFarmModalFarmerId(null)}
        title="Register Farm Parcel"
      >
        <form onSubmit={handleCreateFarm} className="space-y-4">
          <Input
            label="Farm / Plot Name"
            required
            value={farmName}
            onChange={(e) => setFarmName(e.target.value)}
            placeholder="e.g., East Canal Plot"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Location"
              required
              value={farmLocation}
              onChange={(e) => setFarmLocation(e.target.value)}
              placeholder="Union / Area"
            />
            <Input
              label="District"
              required
              value={farmDistrict}
              onChange={(e) => setFarmDistrict(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Land Size (Acres)"
              type="number"
              step="0.1"
              min="0.1"
              required
              value={sizeAcres}
              onChange={(e) => setSizeAcres(e.target.value)}
            />
            <Input
              label="Soil Type"
              required
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Irrigation"
              value={irrigationType}
              onChange={(e) => setIrrigationType(e.target.value as Farm['irrigationType'])}
              options={[
                { value: 'Tube-well', label: 'Tube-well' },
                { value: 'Canal', label: 'Canal' },
                { value: 'Drip', label: 'Drip' },
                { value: 'Rain-fed', label: 'Rain-fed' },
                { value: 'Mixed', label: 'Mixed' },
              ]}
            />
            <Select
              label="Ownership"
              value={ownershipType}
              onChange={(e) => setOwnershipType(e.target.value as Farm['ownershipType'])}
              options={[
                { value: 'Owned', label: 'Owned' },
                { value: 'Leased', label: 'Leased' },
                { value: 'Shared', label: 'Shared' },
              ]}
            />
          </div>
          <Input
            label="GPS Coordinates (Optional)"
            value={coordinates}
            onChange={(e) => setCoordinates(e.target.value)}
            placeholder="e.g., 24.6712, 89.4190"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setFarmModalFarmerId(null)}>
              Cancel
            </Button>
            <Button type="submit">Add Farm</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
