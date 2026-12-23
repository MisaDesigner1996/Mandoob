import type { VehicleType } from './mockOperations';

export const FLEET_STORAGE_KEY = 'mandoob_fleet_data_v1';

export interface WorkingType {
  id: string;
  title: string;
  model: 'Commission %' | 'Fixed per order' | 'Salary + Bonus';
  commissionRate: number; // %
  minNegativeBalance: number; // BHD (negative)
  withdrawFee: number; // BHD
  active: boolean;
  description: string;
}

export interface DriverTeam {
  id: string;
  name: string;
  zone: string;
  lead: string;
  priority: 'Standard' | 'High' | 'VIP Merchants';
  active: boolean;
}

export interface DriverDocument {
  key: 'avatar' | 'cpr' | 'license' | 'registration';
  label: string;
  status: 'Approved' | 'Pending' | 'Rejected' | 'Missing';
  updatedAt: string;
  fileName?: string;
}

export interface DriverTransaction {
  id: string;
  date: string;
  source: 'Income' | 'Commission' | 'Payment' | 'Withdraw' | 'Bonus';
  type: 'Creditor' | 'Debtor';
  amount: number; // BHD
  commission: number;
  note: string;
}

export interface DriverExtendedProfile {
  driverId: string;
  username: string;
  email: string;
  cpr: string;
  licenseNo: string;
  licenseExpiry: string;
  workingTypeId: string;
  teamIds: string[];
  vehicleTypes: VehicleType[];
  bankName: string;
  accountHolder: string;
  iban: string;
  vehicleBrand: string;
  vehicleYear: string;
  vehicleColor: string;
  maxCapacityKg: number;
  verified: boolean;
  authorized: boolean;
  canAcceptCod: boolean;
  documents: DriverDocument[];
  transactions: DriverTransaction[];
}

export interface FleetStoreData {
  workingTypes: WorkingType[];
  teams: DriverTeam[];
  profiles: Record<string, DriverExtendedProfile>;
}

const DEFAULT_WORKING_TYPES: WorkingType[] = [
  {
    id: 'wt-freelance',
    title: 'Freelancers',
    model: 'Commission %',
    commissionRate: 20,
    minNegativeBalance: -50,
    withdrawFee: 0.5,
    active: true,
    description: 'Independent couriers billed 20% commission on completed orders.',
  },
  {
    id: 'wt-employed',
    title: 'Employed Fleet',
    model: 'Salary + Bonus',
    commissionRate: 0,
    minNegativeBalance: -200,
    withdrawFee: 0,
    active: true,
    description: 'Full-time company drivers on monthly salary plus per-drop incentives.',
  },
  {
    id: 'wt-partner',
    title: '3PL Subcontractor',
    model: 'Fixed per order',
    commissionRate: 12,
    minNegativeBalance: -150,
    withdrawFee: 0.75,
    active: true,
    description: 'Partner logistics agencies handling overflow and heavy truck routes.',
  },
];

const DEFAULT_TEAMS: DriverTeam[] = [
  {
    id: 'tm-manama',
    name: 'Manama Express Riders',
    zone: 'Manama',
    lead: 'Bilal Ahmed',
    priority: 'High',
    active: true,
  },
  {
    id: 'tm-seef',
    name: 'Seef & Diplomatic Squad',
    zone: 'Seef District',
    lead: 'Faisal Al-Haddad',
    priority: 'VIP Merchants',
    active: true,
  },
  {
    id: 'tm-hub',
    name: 'Isa Town Hub Vans',
    zone: 'Isa Town Hub',
    lead: 'Rashid Kanoo',
    priority: 'Standard',
    active: true,
  },
  {
    id: 'tm-muharraq',
    name: 'Muharraq & Amwaj Fleet',
    zone: 'Muharraq',
    lead: 'Imran Siddiqui',
    priority: 'Standard',
    active: true,
  },
];

function makeDocs(approvedAll: boolean): DriverDocument[] {
  return [
    {
      key: 'avatar',
      label: 'Profile Photo',
      status: approvedAll ? 'Approved' : 'Approved',
      updatedAt: '2026/12/18',
      fileName: 'profile_photo.jpg',
    },
    {
      key: 'cpr',
      label: 'CPR / National ID',
      status: approvedAll ? 'Approved' : 'Pending',
      updatedAt: '2026/12/20',
      fileName: 'cpr_front_back.pdf',
    },
    {
      key: 'license',
      label: 'Driving License',
      status: approvedAll ? 'Approved' : 'Pending',
      updatedAt: '2026/12/20',
      fileName: 'bh_license.jpg',
    },
    {
      key: 'registration',
      label: 'Vehicle Registration',
      status: approvedAll ? 'Approved' : 'Missing',
      updatedAt: '—',
    },
  ];
}

const DEFAULT_PROFILES: Record<string, DriverExtendedProfile> = {
  'drv-1': {
    driverId: 'drv-1',
    username: 'bilal_bh',
    email: 'bilal.ahmed@fleet.mandoob.bh',
    cpr: '910412883',
    licenseNo: 'DL-448219',
    licenseExpiry: '2028-06-30',
    workingTypeId: 'wt-freelance',
    teamIds: ['tm-manama'],
    vehicleTypes: ['Bike', 'Cargo Bike'],
    bankName: 'Bank of Bahrain & Kuwait (BBK)',
    accountHolder: 'Bilal Ahmed',
    iban: 'BH67BBKU00100000123456',
    vehicleBrand: 'Honda PCX 160',
    vehicleYear: '2025',
    vehicleColor: 'Matte Navy',
    maxCapacityKg: 25,
    verified: true,
    authorized: true,
    canAcceptCod: true,
    documents: makeDocs(true),
    transactions: [
      {
        id: 'tx-101',
        date: '2026/12/23 4:10 PM',
        source: 'Income',
        type: 'Creditor',
        amount: 4.8,
        commission: 1.2,
        note: 'Cash order #5533212 (total 6.000 at 20%)',
      },
      {
        id: 'tx-102',
        date: '2026/12/23 4:10 PM',
        source: 'Commission',
        type: 'Debtor',
        amount: 1.2,
        commission: 1.2,
        note: 'Platform 20% fee on order #5533212',
      },
      {
        id: 'tx-103',
        date: '2026/12/22 11:30 AM',
        source: 'Commission',
        type: 'Debtor',
        amount: 3.0,
        commission: 3.0,
        note: 'Pending COD commission settlement',
      },
    ],
  },
  'drv-2': {
    driverId: 'drv-2',
    username: 'faisal_h',
    email: 'faisal.h@fleet.mandoob.bh',
    cpr: '890215441',
    licenseNo: 'DL-129044',
    licenseExpiry: '2027-11-15',
    workingTypeId: 'wt-employed',
    teamIds: ['tm-seef'],
    vehicleTypes: ['Car'],
    bankName: 'National Bank of Bahrain (NBB)',
    accountHolder: 'Faisal Al-Haddad',
    iban: 'BH29NBOB00000099887766',
    vehicleBrand: 'Toyota Yaris',
    vehicleYear: '2024',
    vehicleColor: 'White',
    maxCapacityKg: 140,
    verified: true,
    authorized: true,
    canAcceptCod: true,
    documents: makeDocs(true),
    transactions: [
      {
        id: 'tx-201',
        date: '2026/12/23 2:15 PM',
        source: 'Bonus',
        type: 'Creditor',
        amount: 18.5,
        commission: 0,
        note: 'Peak-hour SLA incentive bonus',
      },
    ],
  },
  'drv-3': {
    driverId: 'drv-3',
    username: 'rashid_k',
    email: 'rashid.k@fleet.mandoob.bh',
    cpr: '930811220',
    licenseNo: 'DL-773129',
    licenseExpiry: '2029-02-01',
    workingTypeId: 'wt-freelance',
    teamIds: ['tm-hub'],
    vehicleTypes: ['Van', 'Pickup'],
    bankName: 'Al Salam Bank',
    accountHolder: 'Rashid Kanoo',
    iban: 'BH88ALSAB00000044556611',
    vehicleBrand: 'Hyundai Staria Cargo',
    vehicleYear: '2025',
    vehicleColor: 'Silver',
    maxCapacityKg: 950,
    verified: true,
    authorized: true,
    canAcceptCod: true,
    documents: makeDocs(true),
    transactions: [
      {
        id: 'tx-301',
        date: '2026/12/21 5:00 PM',
        source: 'Payment',
        type: 'Creditor',
        amount: 32.0,
        commission: 0,
        note: 'Wallet top-up via BenefitPay',
      },
    ],
  },
  'drv-4': {
    driverId: 'drv-4',
    username: 'imran_s',
    email: 'imran.s@fleet.mandoob.bh',
    cpr: '950312776',
    licenseNo: 'DL-510921',
    licenseExpiry: '2027-08-20',
    workingTypeId: 'wt-freelance',
    teamIds: ['tm-muharraq'],
    vehicleTypes: ['Bike'],
    bankName: 'BBK',
    accountHolder: 'Imran Siddiqui',
    iban: 'BH12BBKU00100000776655',
    vehicleBrand: 'Yamaha NMAX',
    vehicleYear: '2024',
    vehicleColor: 'Black',
    maxCapacityKg: 20,
    verified: true,
    authorized: true,
    canAcceptCod: true,
    documents: makeDocs(true),
    transactions: [],
  },
  'drv-5': {
    driverId: 'drv-5',
    username: 'yousif_b',
    email: 'yousif.b@fleet.mandoob.bh',
    cpr: '920604519',
    licenseNo: 'DL-204180',
    licenseExpiry: '2028-03-11',
    workingTypeId: 'wt-freelance',
    teamIds: ['tm-hub'],
    vehicleTypes: ['Car'],
    bankName: 'NBB',
    accountHolder: 'Yousif Al-Binali',
    iban: 'BH45NBOB00000033442211',
    vehicleBrand: 'Nissan Sunny',
    vehicleYear: '2023',
    vehicleColor: 'Grey',
    maxCapacityKg: 120,
    verified: true,
    authorized: true,
    canAcceptCod: false,
    documents: makeDocs(true),
    transactions: [],
  },
  'drv-6': {
    driverId: 'drv-6',
    username: 'tariq_m',
    email: 'tariq.m@fleet.mandoob.bh',
    cpr: '940918302',
    licenseNo: 'DL-882103',
    licenseExpiry: '2026-12-31',
    workingTypeId: 'wt-partner',
    teamIds: ['tm-hub'],
    vehicleTypes: ['Pickup'],
    bankName: 'Khaleeji Bank',
    accountHolder: 'Tariq Mahmood',
    iban: 'BH77KHCB00000011229900',
    vehicleBrand: 'Isuzu D-Max',
    vehicleYear: '2024',
    vehicleColor: 'White',
    maxCapacityKg: 1200,
    verified: false,
    authorized: false,
    canAcceptCod: true,
    documents: makeDocs(false),
    transactions: [],
  },
  'drv-7': {
    driverId: 'drv-7',
    username: 'salman_j',
    email: 'salman.j@fleet.mandoob.bh',
    cpr: '880105992',
    licenseNo: 'DL-910455',
    licenseExpiry: '2027-01-19',
    workingTypeId: 'wt-partner',
    teamIds: ['tm-hub'],
    vehicleTypes: ['Truck'],
    bankName: 'BBK',
    accountHolder: 'Salman Jaber',
    iban: 'BH90BBKU00100000554433',
    vehicleBrand: 'Hino 300 Box Truck',
    vehicleYear: '2022',
    vehicleColor: 'White',
    maxCapacityKg: 3500,
    verified: false,
    authorized: false,
    canAcceptCod: false,
    documents: makeDocs(false),
    transactions: [],
  },
};

export function loadFleetStore(): FleetStoreData {
  if (typeof window === 'undefined') {
    return { workingTypes: DEFAULT_WORKING_TYPES, teams: DEFAULT_TEAMS, profiles: DEFAULT_PROFILES };
  }
  try {
    const raw = window.localStorage.getItem(FLEET_STORAGE_KEY);
    if (!raw) {
      return { workingTypes: DEFAULT_WORKING_TYPES, teams: DEFAULT_TEAMS, profiles: DEFAULT_PROFILES };
    }
    const parsed = JSON.parse(raw) as Partial<FleetStoreData>;
    return {
      workingTypes: Array.isArray(parsed.workingTypes) ? parsed.workingTypes : DEFAULT_WORKING_TYPES,
      teams: Array.isArray(parsed.teams) ? parsed.teams : DEFAULT_TEAMS,
      profiles: parsed.profiles ? { ...DEFAULT_PROFILES, ...parsed.profiles } : DEFAULT_PROFILES,
    };
  } catch {
    return { workingTypes: DEFAULT_WORKING_TYPES, teams: DEFAULT_TEAMS, profiles: DEFAULT_PROFILES };
  }
}

export function saveFleetStore(next: FleetStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FLEET_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
}

export function ensureDriverProfile(
  profiles: Record<string, DriverExtendedProfile>,
  driverId: string,
  driverName: string,
  vehicleType: VehicleType,
): DriverExtendedProfile {
  if (profiles[driverId]) return profiles[driverId];
  return {
    driverId,
    username: driverName.toLowerCase().replace(/\s+/g, '_'),
    email: `${driverName.toLowerCase().replace(/\s+/g, '.')}@fleet.mandoob.bh`,
    cpr: '—',
    licenseNo: '—',
    licenseExpiry: '2028-12-31',
    workingTypeId: 'wt-freelance',
    teamIds: [],
    vehicleTypes: [vehicleType],
    bankName: '—',
    accountHolder: driverName,
    iban: '—',
    vehicleBrand: '—',
    vehicleYear: '—',
    vehicleColor: '—',
    maxCapacityKg: 30,
    verified: false,
    authorized: false,
    canAcceptCod: true,
    documents: makeDocs(false),
    transactions: [],
  };
}
