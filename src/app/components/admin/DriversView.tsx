import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  FileCheck2,
  KeyRound,
  Plus,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  loadDispatchStore,
  saveDispatchStore,
  subscribeDispatchStore,
} from '../../data/dispatchStore';
import { downloadCsv } from '../../data/orderLifecycle';
import {
  ensureDriverProfile,
  loadFleetStore,
  saveFleetStore,
  type DriverDocument,
  type DriverExtendedProfile,
  type DriverTransaction,
} from '../../data/fleetStore';
import {
  BAHRAIN_ZONES,
  ZONE_COORDS_MAP,
  formatBHD,
  type DispatchDriver,
  type VehicleType,
} from '../../data/mockOperations';
import type {
  ActiveFilter,
  AppLanguage,
  ColumnDefinition,
  FilterFieldConfig,
} from '../../types';
import { AppModal } from '../AppModal';
import {
  EditColumnsModal,
  FilterBar,
  PageHeader,
  PaginationBar,
} from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface DriversViewProps {
  language: AppLanguage;
  onBackHome: () => void;
  initialUnauthorizedOnly?: boolean;
  onConsumeUnauthorizedFilter?: () => void;
}

const VEHICLE_OPTIONS: VehicleType[] = ['Bike', 'Cargo Bike', 'Car', 'Van', 'Pickup', 'Truck'];

const DEFAULT_COLUMNS: ColumnDefinition[] = [
  { key: 'name', label: 'Driver', visible: true, locked: true },
  { key: 'phone', label: 'Phone', visible: true },
  { key: 'vehicleType', label: 'Vehicle', visible: true },
  { key: 'zone', label: 'Zone', visible: true },
  { key: 'workingType', label: 'Working Type', visible: true },
  { key: 'authorized', label: 'Authorized', visible: true },
  { key: 'verified', label: 'Verified', visible: true },
  { key: 'status', label: 'Status', visible: true },
  { key: 'walletBalance', label: 'Balance (BHD)', visible: true },
];

export function DriversView({
  language,
  onBackHome,
  initialUnauthorizedOnly,
  onConsumeUnauthorizedFilter,
}: DriversViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [dispatch, setDispatch] = useState(loadDispatchStore);
  const [fleet, setFleet] = useState(loadFleetStore);

  useEffect(() => subscribeDispatchStore(() => setDispatch(loadDispatchStore())), []);

  const [subView, setSubView] = useState<'list' | 'create' | 'profile'>('list');
  const [activeDriverId, setActiveDriverId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<'base' | 'wallet' | 'photos' | 'accounting'>('base');

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>(() =>
    initialUnauthorizedOnly
      ? [{ key: 'authorized', label: 'Authorized', value: 'No' }]
      : [],
  );

  useEffect(() => {
    if (initialUnauthorizedOnly) {
      setActiveFilters([{ key: 'authorized', label: 'Authorized', value: 'No' }]);
      setSubView('list');
      onConsumeUnauthorizedFilter?.();
    }
  }, [initialUnauthorizedOnly, onConsumeUnauthorizedFilter]);

  const [columns, setColumns] = useState<ColumnDefinition[]>(DEFAULT_COLUMNS);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txSource, setTxSource] = useState<DriverTransaction['source']>('Payment');
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');
  const [pwModalOpen, setPwModalOpen] = useState(false);

  // Create Driver Form State
  const [cName, setCName] = useState('');
  const [cUsername, setCUsername] = useState('');
  const [cPhone, setCPhone] = useState('+973 ');
  const [cEmail, setCEmail] = useState('');
  const [cCpr, setCCpr] = useState('');
  const [cLicenseNo, setCLicenseNo] = useState('');
  const [cLicenseExp, setCLicenseExp] = useState('2028-12-31');
  const [cZone, setCZone] = useState('Manama');
  const [cWorkingTypeId, setCWorkingTypeId] = useState(fleet.workingTypes[0]?.id ?? 'wt-freelance');
  const [cVehicles, setCVehicles] = useState<VehicleType[]>(['Bike']);
  const [cTeams, setCTeams] = useState<string[]>([]);
  const [cBankName, setCBankName] = useState('BBK');
  const [cAccountHolder, setCAccountHolder] = useState('');
  const [cIban, setCIban] = useState('BH');
  const [cPlate, setCPlate] = useState('BH-');
  const [cBrand, setCBrand] = useState('');
  const [cYear, setCYear] = useState('2025');
  const [cColor, setCColor] = useState('White');
  const [cCapacity, setCCapacity] = useState('30');
  const [cVerified, setCVerified] = useState(true);
  const [cAuthorized, setCAuthorized] = useState(true);
  const [cCod, setCCod] = useState(true);
  const [cDocs, setCDocs] = useState<Record<DriverDocument['key'], string>>({
    avatar: '',
    cpr: '',
    license: '',
    registration: '',
  });

  const enrichedDrivers = useMemo(
    () =>
      dispatch.drivers.map((drv) => {
        const ext = ensureDriverProfile(fleet.profiles, drv.id, drv.name, drv.vehicleType);
        const wt = fleet.workingTypes.find((w) => w.id === ext.workingTypeId);
        return { drv, ext, workingTypeTitle: wt?.title ?? '—' };
      }),
    [dispatch.drivers, fleet.profiles, fleet.workingTypes],
  );

  const filterFields: FilterFieldConfig[] = useMemo(
    () => [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'phone', label: 'Phone', type: 'text' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['Online', 'Busy', 'Offline'].map((s) => ({ value: s, label: s })),
      },
      {
        key: 'vehicleType',
        label: 'Vehicle Type',
        type: 'select',
        options: VEHICLE_OPTIONS.map((v) => ({ value: v, label: v })),
      },
      {
        key: 'zone',
        label: 'Zone',
        type: 'select',
        options: BAHRAIN_ZONES.map((z) => ({ value: z.name, label: z.name })),
      },
      {
        key: 'workingType',
        label: 'Working Type',
        type: 'select',
        options: fleet.workingTypes.map((w) => ({ value: w.title, label: w.title })),
      },
      {
        key: 'authorized',
        label: 'Authorized',
        type: 'select',
        options: [
          { value: 'Yes', label: 'Authorized' },
          { value: 'No', label: 'Unauthorized' },
        ],
      },
    ],
    [fleet.workingTypes],
  );

  const filtered = useMemo(
    () =>
      enrichedDrivers.filter(({ drv, ext, workingTypeTitle }) =>
        activeFilters.every((f) => {
          const val = f.value.toLowerCase();
          switch (f.key) {
            case 'name':
              return drv.name.toLowerCase().includes(val);
            case 'phone':
              return drv.phone.toLowerCase().includes(val);
            case 'status':
              return drv.status === f.value;
            case 'vehicleType':
              return drv.vehicleType === f.value;
            case 'zone':
              return drv.zone === f.value;
            case 'workingType':
              return workingTypeTitle === f.value;
            case 'authorized':
              return f.value === 'Yes' ? ext.authorized : !ext.authorized;
            default:
              return true;
          }
        }),
      ),
    [enrichedDrivers, activeFilters],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const visibleColumns = columns.filter((c) => c.visible);

  const updateExtendedProfile = (driverId: string, updater: (prev: DriverExtendedProfile) => DriverExtendedProfile) => {
    const baseDrv = dispatch.drivers.find((d) => d.id === driverId);
    const current = ensureDriverProfile(
      fleet.profiles,
      driverId,
      baseDrv?.name ?? 'Driver',
      baseDrv?.vehicleType ?? 'Bike',
    );
    const updated = updater(current);
    const nextFleet = {
      ...fleet,
      profiles: { ...fleet.profiles, [driverId]: updated },
    };
    setFleet(nextFleet);
    saveFleetStore(nextFleet);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) {
      pushToast({ type: 'error', title: 'Full name and phone are required' });
      return;
    }
    const id = `drv-${Date.now()}`;
    const primaryVehicle = cVehicles[0] ?? 'Bike';
    const newDrv: DispatchDriver = {
      id,
      name: cName.trim(),
      phone: cPhone.trim(),
      vehicleType: primaryVehicle,
      plate: cPlate.trim() || 'BH-NEW',
      status: cAuthorized ? 'Online' : 'Offline',
      zone: cZone,
      rating: 5.0,
      completedToday: 0,
      activeOrders: 0,
      walletBalance: 0,
      coords: ZONE_COORDS_MAP[cZone] ?? { x: 430, y: 185, zone: cZone },
    };

    const docs: DriverDocument[] = (
      [
        ['avatar', 'Profile Photo'],
        ['cpr', 'CPR / National ID'],
        ['license', 'Driving License'],
        ['registration', 'Vehicle Registration'],
      ] as const
    ).map(([key, label]) => ({
      key,
      label,
      status: cDocs[key] ? 'Approved' : 'Pending',
      updatedAt: cDocs[key] ? new Date().toLocaleDateString('en-CA') : '—',
      fileName: cDocs[key] || undefined,
    }));

    const newExt: DriverExtendedProfile = {
      driverId: id,
      username: cUsername.trim() || cName.trim().toLowerCase().replace(/\s+/g, '_'),
      email: cEmail.trim() || `${id}@fleet.mandoob.bh`,
      cpr: cCpr.trim() || '—',
      licenseNo: cLicenseNo.trim() || '—',
      licenseExpiry: cLicenseExp,
      workingTypeId: cWorkingTypeId,
      teamIds: cTeams,
      vehicleTypes: cVehicles.length > 0 ? cVehicles : ['Bike'],
      bankName: cBankName,
      accountHolder: cAccountHolder.trim() || cName.trim(),
      iban: cIban.trim(),
      vehicleBrand: cBrand.trim() || '—',
      vehicleYear: cYear,
      vehicleColor: cColor,
      maxCapacityKg: Number(cCapacity) || 30,
      verified: cVerified,
      authorized: cAuthorized,
      canAcceptCod: cCod,
      documents: docs,
      transactions: [],
    };

    const nextDispatch = { ...dispatch, drivers: [newDrv, ...dispatch.drivers] };
    setDispatch(nextDispatch);
    saveDispatchStore(nextDispatch);

    const nextFleet = { ...fleet, profiles: { ...fleet.profiles, [id]: newExt } };
    setFleet(nextFleet);
    saveFleetStore(nextFleet);

    pushToast({
      type: 'success',
      title: `Driver ${newDrv.name} registered`,
      description: 'Available immediately in Dispatcher and Orders.',
    });
    setActiveDriverId(id);
    setSubView('profile');
    setProfileTab('base');
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDriverId) return;
    const num = Number(txAmount);
    if (!num || num <= 0) {
      pushToast({ type: 'error', title: 'Enter a valid amount in BHD' });
      return;
    }
    const isCreditor = txSource === 'Payment' || txSource === 'Income' || txSource === 'Bonus';
    const delta = isCreditor ? num : -num;
    const tx: DriverTransaction = {
      id: `tx-${Date.now()}`,
      date: new Date().toLocaleString('en-CA', { hour12: true }),
      source: txSource,
      type: isCreditor ? 'Creditor' : 'Debtor',
      amount: num,
      commission: txSource === 'Commission' ? num : 0,
      note: txNote.trim() || `${txSource} adjustment by admin`,
    };

    updateExtendedProfile(activeDriverId, (prev) => ({
      ...prev,
      transactions: [tx, ...prev.transactions],
    }));

    const nextDispatch = {
      ...dispatch,
      drivers: dispatch.drivers.map((d) =>
        d.id === activeDriverId
          ? { ...d, walletBalance: Number((d.walletBalance + delta).toFixed(3)) }
          : d,
      ),
    };
    setDispatch(nextDispatch);
    saveDispatchStore(nextDispatch);

    setTxAmount('');
    setTxNote('');
    setTxModalOpen(false);
    pushToast({
      type: 'success',
      title: `${txSource} recorded (${formatBHD(num)})`,
      description: 'Driver wallet balance updated live.',
    });
  };

  const handleExportCsv = () => {
    downloadCsv(
      `mandoob-drivers-${filtered.length}.csv`,
      ['Name', 'Phone', 'Vehicle', 'Zone', 'Working Type', 'Authorized', 'Verified', 'Status', 'Balance BHD'],
      filtered.map(({ drv, ext, workingTypeTitle }) => [
        drv.name,
        drv.phone,
        drv.vehicleType,
        drv.zone,
        workingTypeTitle,
        ext.authorized ? 'Yes' : 'No',
        ext.verified ? 'Yes' : 'No',
        drv.status,
        drv.walletBalance.toFixed(3),
      ]),
    );
    pushToast({ type: 'success', title: `Exported ${filtered.length} drivers` });
  };

  // --- CREATE DRIVER SUB-VIEW ---
  if (subView === 'create') {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="mb-5">
          <button
            type="button"
            onClick={() => setSubView('list')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52658a] hover:text-[#001036] mb-1.5 cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
            Back to Drivers
          </button>
          <h1 className="app-display text-2xl font-bold text-[#001036]">Register New Driver</h1>
          <p className="text-sm text-[#52658a]">
            Complete identity, Bahrain zone pin, vehicle specs, bank IBAN, and 4 KYC documents.
          </p>
        </div>

        <form onSubmit={handleCreateSubmit} className="space-y-5">
          {/* Identity */}
          <section className="rounded-xl bg-white border border-[#dce3ef] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <h2 className="sm:col-span-2 lg:col-span-3 app-display text-base font-bold text-[#001036]">
              1. Identity &amp; License
            </h2>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Full Name *</span>
              <input value={cName} onChange={(e) => setCName(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Username</span>
              <input value={cUsername} onChange={(e) => setCUsername(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Phone *</span>
              <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Email</span>
              <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">CPR / National ID</span>
              <input value={cCpr} onChange={(e) => setCCpr(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Driving License No</span>
              <input value={cLicenseNo} onChange={(e) => setCLicenseNo(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">License Expiry</span>
              <input type="date" value={cLicenseExp} onChange={(e) => setCLicenseExp(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Working Type</span>
              <select value={cWorkingTypeId} onChange={(e) => setCWorkingTypeId(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                {fleet.workingTypes.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title} ({w.commissionRate}%)
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Primary Zone</span>
              <select value={cZone} onChange={(e) => setCZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                {BAHRAIN_ZONES.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </label>
          </section>

          {/* Vehicles & Teams Multi-Select */}
          <section className="rounded-xl bg-white border border-[#dce3ef] p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h2 className="app-display text-base font-bold text-[#001036] mb-2">
                2. Assigned Vehicle Types
              </h2>
              <div className="flex flex-wrap gap-2">
                {VEHICLE_OPTIONS.map((v) => {
                  const active = cVehicles.includes(v);
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() =>
                        setCVehicles((prev) =>
                          prev.includes(v) ? (prev.length > 1 ? prev.filter((x) => x !== v) : prev) : [...prev, v],
                        )
                      }
                      className={`h-8 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        active ? 'bg-[#001036] border-[#001036] text-[#7bfa00]' : 'border-[#dce3ef] text-[#475569] hover:bg-[#f4f7fc]'
                      }`}
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="app-display text-base font-bold text-[#001036] mb-2">
                3. Operational Teams
              </h2>
              <div className="flex flex-wrap gap-2">
                {fleet.teams.map((tm) => {
                  const active = cTeams.includes(tm.id);
                  return (
                    <button
                      key={tm.id}
                      type="button"
                      onClick={() =>
                        setCTeams((prev) =>
                          prev.includes(tm.id) ? prev.filter((x) => x !== tm.id) : [...prev, tm.id],
                        )
                      }
                      className={`h-8 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                        active ? 'bg-[#001036] border-[#001036] text-[#7bfa00]' : 'border-[#dce3ef] text-[#475569] hover:bg-[#f4f7fc]'
                      }`}
                    >
                      {tm.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Vehicle Specs & Bank */}
          <section className="rounded-xl bg-white border border-[#dce3ef] p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <h2 className="sm:col-span-2 lg:col-span-4 app-display text-base font-bold text-[#001036]">
              4. Vehicle Specs &amp; Bank Payout
            </h2>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Plate Number</span>
              <input value={cPlate} onChange={(e) => setCPlate(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Brand / Model</span>
              <input value={cBrand} onChange={(e) => setCBrand(e.target.value)} placeholder="Toyota Yaris / Honda PCX" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Year</span>
              <input value={cYear} onChange={(e) => setCYear(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Max Capacity (kg)</span>
              <input type="number" value={cCapacity} onChange={(e) => setCCapacity(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Color</span>
              <input value={cColor} onChange={(e) => setCColor(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Bank Name</span>
              <input value={cBankName} onChange={(e) => setCBankName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Account Holder</span>
              <input value={cAccountHolder} onChange={(e) => setCAccountHolder(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">IBAN</span>
              <input value={cIban} onChange={(e) => setCIban(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono" />
            </label>
          </section>

          {/* 4 Document Upload Cards */}
          <section className="rounded-xl bg-white border border-[#dce3ef] p-6">
            <h2 className="app-display text-base font-bold text-[#001036] mb-3">
              5. Verification Documents (4 Required Photos)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(
                [
                  ['avatar', 'Profile Photo'],
                  ['cpr', 'CPR / National ID'],
                  ['license', 'Driving License'],
                  ['registration', 'Vehicle Registration'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="rounded-xl border border-dashed border-[#b7c4dc] bg-[#f8fafd] hover:border-[#001036] p-4 flex flex-col items-center text-center gap-2 cursor-pointer transition-colors"
                >
                  <Upload className="w-5 h-5 text-[#52658a]" />
                  <span className="text-xs font-semibold text-[#001036]">{label}</span>
                  <span className="text-[11px] text-[#647494] truncate max-w-full">
                    {cDocs[key] || 'Click to attach file'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setCDocs((prev) => ({ ...prev, [key]: file.name }));
                    }}
                  />
                </label>
              ))}
            </div>

            <div className="mt-5 pt-4 border-t border-[#e8edf5] flex flex-wrap gap-5 text-xs font-medium text-[#001036]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={cVerified} onChange={(e) => setCVerified(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
                Registration verified
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={cAuthorized} onChange={(e) => setCAuthorized(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
                Authorized to receive orders
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={cCod} onChange={(e) => setCCod(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
                Can accept Cash / COD
              </label>
            </div>
          </section>

          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setSubView('list')} className="h-10 px-5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="h-10 px-6 rounded-lg bg-[#7bfa00] text-[#001036] text-xs font-bold hover:bg-[#6ee400] cursor-pointer">
              Save Driver Profile
            </button>
          </div>
        </form>
      </div>
    );
  }

  // --- DRIVER PROFILE SUB-VIEW ---
  if (subView === 'profile' && activeDriverId) {
    const entry = enrichedDrivers.find((e) => e.drv.id === activeDriverId);
    if (entry) {
      const { drv, ext, workingTypeTitle } = entry;
      const wt = fleet.workingTypes.find((w) => w.id === ext.workingTypeId);
      return (
        <div className="max-w-5xl mx-auto">
          <button
            type="button"
            onClick={() => setSubView('list')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52658a] hover:text-[#001036] mb-3 cursor-pointer"
          >
            <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
            Back to Drivers
          </button>

          {/* Driver Header Card */}
          <div className="rounded-xl bg-white border border-[#dce3ef] p-5 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-[#001036] text-[#7bfa00] flex items-center justify-center app-display text-lg font-bold shrink-0">
                {drv.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="app-display text-xl font-bold text-[#001036]">{drv.name}</h1>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      ext.authorized ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {ext.authorized ? 'Authorized' : 'Unauthorized'}
                  </span>
                </div>
                <p className="text-xs text-[#52658a] mt-0.5 tabular-nums">
                  {drv.phone} · {drv.vehicleType} ({drv.plate}) · {workingTypeTitle}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  updateExtendedProfile(drv.id, (p) => ({ ...p, authorized: !p.authorized }));
                  pushToast({
                    type: 'info',
                    title: ext.authorized ? 'Driver paused' : 'Driver authorized',
                  });
                }}
                className="h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
              >
                {ext.authorized ? 'Suspend' : 'Authorize'}
              </button>
              <button
                type="button"
                onClick={() => setPwModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Change password
              </button>
            </div>
          </div>

          {/* 4 Tabs */}
          <div className="flex items-center gap-1 border-b border-[#dce3ef] mb-5 overflow-x-auto">
            {(
              [
                ['base', 'Base Info'],
                ['wallet', 'Wallet'],
                ['photos', 'Photos (4)'],
                ['accounting', 'Accounting'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setProfileTab(id)}
                className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  profileTab === id
                    ? 'border-[#001036] text-[#001036]'
                    : 'border-transparent text-[#647494] hover:text-[#001036]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {profileTab === 'base' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-2.5 text-xs">
                <h2 className="app-display text-base font-bold text-[#001036] mb-2">Identity &amp; License</h2>
                <div className="flex justify-between"><span className="text-[#647494]">Username</span><span className="font-mono font-semibold">{ext.username}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Email</span><span className="font-medium">{ext.email}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">CPR / National ID</span><span className="tabular-nums font-medium">{ext.cpr}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Driving License</span><span className="font-mono">{ext.licenseNo}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Expiry Date</span><span className="tabular-nums">{ext.licenseExpiry}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Primary Zone</span><span className="font-semibold">{drv.zone}</span></div>
              </div>

              <div className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-2.5 text-xs">
                <h2 className="app-display text-base font-bold text-[#001036] mb-2">Vehicle &amp; Bank Payout</h2>
                <div className="flex justify-between"><span className="text-[#647494]">Vehicle</span><span className="font-semibold">{ext.vehicleBrand} ({ext.vehicleYear})</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Color / Plate</span><span>{ext.vehicleColor} · {drv.plate}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Capacity</span><span className="tabular-nums">{ext.maxCapacityKg} kg</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Bank</span><span className="font-medium">{ext.bankName}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">IBAN</span><span className="font-mono text-[11px]">{ext.iban}</span></div>
                <div className="flex justify-between"><span className="text-[#647494]">Accepts COD</span><span className="font-semibold">{ext.canAcceptCod ? 'Yes' : 'No'}</span></div>
              </div>
            </div>
          )}

          {profileTab === 'wallet' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl bg-white border border-[#dce3ef] p-4">
                  <span className="text-xs text-[#647494] block">Current Balance</span>
                  <span className={`app-display text-2xl font-bold tabular-nums ${drv.walletBalance < 0 ? 'text-red-600' : 'text-[#001036]'}`}>
                    {formatBHD(drv.walletBalance)}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-[#dce3ef] p-4">
                  <span className="text-xs text-[#647494] block">Min Negative Floor</span>
                  <span className="app-display text-2xl font-bold text-[#001036] tabular-nums">
                    {formatBHD(wt?.minNegativeBalance ?? -50)}
                  </span>
                </div>
                <div className="rounded-xl bg-white border border-[#dce3ef] p-4 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-[#647494] block">Commission Rate</span>
                    <span className="app-display text-2xl font-bold text-[#001036] tabular-nums">
                      {wt?.commissionRate ?? 20}%
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTxModalOpen(true)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    New Tx
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                      <th className="px-4 py-3 text-start">Date</th>
                      <th className="px-4 py-3 text-start">Source</th>
                      <th className="px-4 py-3 text-start">Type</th>
                      <th className="px-4 py-3 text-start">Note</th>
                      <th className="px-4 py-3 text-end">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f9]">
                    {ext.transactions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-[#647494]">
                          No transactions recorded yet.
                        </td>
                      </tr>
                    ) : (
                      ext.transactions.map((tx) => (
                        <tr key={tx.id}>
                          <td className="px-4 py-3 text-[#52658a] tabular-nums whitespace-nowrap">{tx.date}</td>
                          <td className="px-4 py-3 font-semibold text-[#001036]">{tx.source}</td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                                tx.type === 'Creditor'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {tx.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[#475569]">{tx.note}</td>
                          <td className={`px-4 py-3 text-end font-bold tabular-nums ${tx.type === 'Creditor' ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {tx.type === 'Creditor' ? '+' : '-'}{formatBHD(tx.amount)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {profileTab === 'photos' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ext.documents.map((doc) => (
                <div key={doc.key} className="rounded-xl bg-white border border-[#dce3ef] p-5 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-lg bg-[#f4f7fc] flex items-center justify-center text-[#001036]">
                        <FileCheck2 className="w-5 h-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#001036]">{doc.label}</p>
                        <p className="text-xs text-[#647494]">
                          {doc.fileName ?? 'No file uploaded'} · {doc.updatedAt}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                        doc.status === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : doc.status === 'Rejected'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#e8edf5]">
                    <button
                      type="button"
                      onClick={() => {
                        updateExtendedProfile(drv.id, (p) => ({
                          ...p,
                          documents: p.documents.map((d) =>
                            d.key === doc.key ? { ...d, status: 'Approved' } : d,
                          ),
                          verified: p.documents.every((d) => d.key === doc.key || d.status === 'Approved'),
                        }));
                        pushToast({ type: 'success', title: `${doc.label} approved` });
                      }}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateExtendedProfile(drv.id, (p) => ({
                          ...p,
                          documents: p.documents.map((d) =>
                            d.key === doc.key ? { ...d, status: 'Rejected' } : d,
                          ),
                          verified: false,
                        }));
                        pushToast({ type: 'warning', title: `Re-upload requested for ${doc.label}` });
                      }}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-red-200 text-red-700 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {profileTab === 'accounting' && (
            <div className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="rounded-lg bg-[#f4f7fc] p-4">
                  <span className="text-[#647494] block">Completed Today</span>
                  <span className="app-display text-2xl font-bold text-[#001036] tabular-nums">{drv.completedToday}</span>
                </div>
                <div className="rounded-lg bg-[#f4f7fc] p-4">
                  <span className="text-[#647494] block">Active Orders</span>
                  <span className="app-display text-2xl font-bold text-[#001036] tabular-nums">{drv.activeOrders}</span>
                </div>
                <div className="rounded-lg bg-[#f4f7fc] p-4">
                  <span className="text-[#647494] block">Wallet Settlement</span>
                  <span className="app-display text-2xl font-bold text-[#001036] tabular-nums">{formatBHD(drv.walletBalance)}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTxSource('Withdraw');
                  setTxModalOpen(true);
                }}
                className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
              >
                Record Driver Payout
              </button>
            </div>
          )}

          {/* Add Transaction Modal */}
          <AppModal
            open={txModalOpen}
            onClose={() => setTxModalOpen(false)}
            title="New Driver Transaction"
            description="Credits increase balance (Payment, Income, Bonus); debits reduce it (Commission, Withdraw)."
            size="sm"
            footer={
              <>
                <button type="button" onClick={() => setTxModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">Cancel</button>
                <button type="submit" form="drv-tx-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Record</button>
              </>
            }
          >
            <form id="drv-tx-form" onSubmit={handleAddTransaction} className="space-y-3">
              <label className="block">
                <span className="block text-xs font-semibold text-[#334155] mb-1">Source</span>
                <select value={txSource} onChange={(e) => setTxSource(e.target.value as DriverTransaction['source'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                  <option value="Payment">Payment (Creditor)</option>
                  <option value="Income">Income (Creditor)</option>
                  <option value="Bonus">Bonus (Creditor)</option>
                  <option value="Commission">Commission (Debtor)</option>
                  <option value="Withdraw">Withdraw / Payout (Debtor)</option>
                </select>
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-[#334155] mb-1">Amount (BHD)</span>
                <input type="number" step="0.001" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-[#334155] mb-1">Note</span>
                <input type="text" value={txNote} onChange={(e) => setTxNote(e.target.value)} placeholder="Reference or reason" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
              </label>
            </form>
          </AppModal>

          <AppModal
            open={pwModalOpen}
            onClose={() => setPwModalOpen(false)}
            title="Reset Driver App Password"
            description={`Send a secure reset link to ${drv.phone}.`}
            size="sm"
            footer={
              <>
                <button type="button" onClick={() => setPwModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">Cancel</button>
                <button
                  type="button"
                  onClick={() => {
                    setPwModalOpen(false);
                    pushToast({ type: 'success', title: 'Password reset SMS queued', description: drv.phone });
                  }}
                  className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
                >
                  Send Reset Link
                </button>
              </>
            }
          >
            <p className="text-xs text-[#475569]">
              The courier will receive a one-time link to set a new driver app password.
            </p>
          </AppModal>
        </div>
      );
    }
  }

  // --- DRIVERS LIST VIEW ---
  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'السائقون' : 'Drivers'}
        breadcrumb={['Home', 'Operation', 'Drivers']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['Approving driver KYC documents', 'Managing driver wallet & balance floors']}
        onLearnClick={(t) => pushToast({ type: 'info', title: t })}
        onOpenColumns={() => setColumnsOpen(true)}
        onExport={handleExportCsv}
        primaryAction={{ label: isAr ? 'سائق جديد' : 'New', onClick: () => setSubView('create') }}
      />

      <FilterBar
        fields={filterFields}
        activeFilters={activeFilters}
        onApplyFilter={(next) => {
          setActiveFilters((prev) => [...prev.filter((f) => f.key !== next.key), next]);
          setPage(1);
        }}
        onRemoveFilter={(key) => {
          setActiveFilters((prev) => prev.filter((f) => f.key !== key));
          setPage(1);
        }}
        onClearAll={() => {
          setActiveFilters([]);
          setPage(1);
        }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                {visibleColumns.map((col) => (
                  <th key={col.key} className="px-4 py-3 text-start whitespace-nowrap">
                    {col.label}
                  </th>
                ))}
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 1} className="px-6 py-12 text-center text-sm text-[#52658a]">
                    No drivers match your active filters.
                  </td>
                </tr>
              ) : (
                paginated.map(({ drv, ext, workingTypeTitle }) => (
                <tr
                  key={drv.id}
                  onClick={() => {
                    setActiveDriverId(drv.id);
                    setProfileTab('base');
                    setSubView('profile');
                  }}
                  className="hover:bg-[#f4f7fc] transition-colors cursor-pointer"
                >
                  {visibleColumns.map((col) => {
                    switch (col.key) {
                      case 'name':
                        return (
                          <td key={col.key} className="px-4 py-3 font-bold text-[#001036] whitespace-nowrap">
                            {drv.name}
                          </td>
                        );
                      case 'phone':
                        return <td key={col.key} className="px-4 py-3 text-[#475569] tabular-nums whitespace-nowrap">{drv.phone}</td>;
                      case 'vehicleType':
                        return <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">{drv.vehicleType}</td>;
                      case 'zone':
                        return <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">{drv.zone}</td>;
                      case 'workingType':
                        return <td key={col.key} className="px-4 py-3 text-[#334155] whitespace-nowrap">{workingTypeTitle}</td>;
                      case 'authorized':
                        return (
                          <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${ext.authorized ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                              {ext.authorized ? 'Yes' : 'No'}
                            </span>
                          </td>
                        );
                      case 'verified':
                        return (
                          <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                            <span className={`text-[11px] font-semibold ${ext.verified ? 'text-emerald-700' : 'text-[#647494]'}`}>
                              {ext.verified ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                        );
                      case 'status':
                        return (
                          <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${drv.status === 'Online' ? 'bg-emerald-50 text-emerald-700' : drv.status === 'Busy' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>
                              {drv.status}
                            </span>
                          </td>
                        );
                      case 'walletBalance':
                        return (
                          <td key={col.key} className={`px-4 py-3 font-bold tabular-nums whitespace-nowrap ${drv.walletBalance < 0 ? 'text-red-600' : 'text-[#001036]'}`}>
                            {formatBHD(drv.walletBalance)}
                          </td>
                        );
                      default:
                        return <td key={col.key} className="px-4 py-3">—</td>;
                    }
                  })}
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveDriverId(drv.id);
                        setProfileTab('base');
                        setSubView('profile');
                      }}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#001036] hover:text-[#7bfa00] cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      Profile
                    </button>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar total={filtered.length} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
      </div>

      <EditColumnsModal open={columnsOpen} onClose={() => setColumnsOpen(false)} columns={columns} onSave={setColumns} />
    </div>
  );
}
