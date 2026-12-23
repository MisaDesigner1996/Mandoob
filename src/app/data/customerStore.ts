export const CUSTOMERS_STORAGE_KEY = 'mandoob_customers_data_v1';

export type CustomerType = 'Business' | 'Individual';

export interface CustomerTransaction {
  id: string;
  amount: number;
  paymentMethod: 'Wallet' | 'BenefitPay' | 'Tap Card' | 'Bank Transfer';
  source: 'Payment' | 'Blocked' | 'Order Fee' | 'Refund';
  type: 'Creditor' | 'Debtor';
  createdAt: string;
  note: string;
}

export interface CustomerAddress {
  id: string;
  label: string;
  zone: string;
  address: string;
  contactName: string;
  contactPhone: string;
  isDefault: boolean;
}

export interface CustomerInvoice {
  id: string;
  code: string;
  settingName: string;
  status: 'Draft' | 'Issued' | 'Paid' | 'Overdue';
  periodStart: string;
  periodEnd: string;
  dueDate: string;
  totalDue: number;
}

export interface CustomerRecord {
  id: string;
  numericId: string;
  name: string;
  type: CustomerType;
  phone: string;
  email: string;
  zone: string;
  tags: string[];
  balance: number;
  blockedBalance: number;
  minimumBalance: number;
  invoiceSetting: string;
  crNumber?: string;
  bankName?: string;
  iban?: string;
  apiId?: string;
  clientId?: string;
  clientSecret?: string;
  transactions: CustomerTransaction[];
  addresses: CustomerAddress[];
  invoices: CustomerInvoice[];
}

export function generateApiSecret(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let out = 'mdb_sec_';
  for (let i = 0; i < 22; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

const DEFAULT_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'cust-fit-design',
    numericId: '675738',
    name: 'Fit Design',
    type: 'Business',
    phone: '+973 3322 4573',
    email: 'fit.design2015@gmail.com',
    zone: 'Isa Town Hub',
    tags: ['VIP', 'API Merchant'],
    balance: 6688.0,
    blockedBalance: 882.0,
    minimumBalance: -10000.0,
    invoiceSetting: 'Weekly Net-7',
    crNumber: 'CR-114820-1',
    bankName: 'National Bank of Bahrain (NBB)',
    iban: 'BH61NBOB00000044112233',
    apiId: 'biz_675738_bh',
    clientId: 'mdb_cli_8839a2f0c14b',
    clientSecret: 'mdb_sec_9K2pL7vQx4Rm8Wn3Yt5Zb',
    transactions: [
      {
        id: 'ctx-1',
        amount: 300,
        paymentMethod: 'Wallet',
        source: 'Blocked',
        type: 'Debtor',
        createdAt: '2026/12/23 4:44 PM',
        note: 'Active hold for order #5837657 (Van)',
      },
      {
        id: 'ctx-2',
        amount: 400,
        paymentMethod: 'Wallet',
        source: 'Blocked',
        type: 'Debtor',
        createdAt: '2026/12/23 4:44 PM',
        note: 'Active hold for multi-drop dispatch batch',
      },
      {
        id: 'ctx-3',
        amount: 7200,
        paymentMethod: 'Wallet',
        source: 'Payment',
        type: 'Creditor',
        createdAt: '2026/12/23 4:44 PM',
        note: 'Prepaid merchant wallet top-up (Bank Transfer)',
      },
    ],
    addresses: [
      {
        id: 'addr-1',
        label: 'Main Studio & Dispatch Dock',
        zone: 'Isa Town Hub',
        address: 'Bldg 214, Road 1908, Block 819',
        contactName: 'Fit Design Dispatch',
        contactPhone: '+973 3322 4573',
        isDefault: true,
      },
      {
        id: 'addr-2',
        label: 'Seef Showroom',
        zone: 'Seef District',
        address: 'Seef Mall Gate 2, Office 402',
        contactName: 'Nadia Hassan',
        contactPhone: '+973 3911 2248',
        isDefault: false,
      },
    ],
    invoices: [
      {
        id: 'inv-1',
        code: 'INV-2026-0412',
        settingName: 'Weekly Net-7',
        status: 'Issued',
        periodStart: '2026/12/15',
        periodEnd: '2026/12/22',
        dueDate: '2026/12/29',
        totalDue: 148.5,
      },
    ],
  },
  {
    id: 'cust-alzain',
    numericId: '675801',
    name: 'Al-Zain Pharmacy',
    type: 'Business',
    phone: '+973 1722 4410',
    email: 'dispatch@alzainpharma.bh',
    zone: 'Manama',
    tags: ['Medical', 'Priority'],
    balance: 1240.5,
    blockedBalance: 45.0,
    minimumBalance: -500.0,
    invoiceSetting: 'Monthly Net-15',
    crNumber: 'CR-99201-2',
    bankName: 'BBK',
    iban: 'BH21BBKU00100000665544',
    apiId: 'biz_675801_bh',
    clientId: 'mdb_cli_3319f8b2e07a',
    clientSecret: 'mdb_sec_7T4mP9kWx2Bn6Rq8Cv1Hd',
    transactions: [
      {
        id: 'ctx-10',
        amount: 1500,
        paymentMethod: 'BenefitPay',
        source: 'Payment',
        type: 'Creditor',
        createdAt: '2026/12/20 10:12 AM',
        note: 'Monthly wallet deposit',
      },
    ],
    addresses: [
      {
        id: 'addr-10',
        label: 'Exhibition Ave Branch',
        zone: 'Manama',
        address: 'Exhibition Ave, Block 318',
        contactName: 'Dr. Omar',
        contactPhone: '+973 1722 4410',
        isDefault: true,
      },
    ],
    invoices: [],
  },
  {
    id: 'cust-fresh',
    numericId: '675814',
    name: 'Bahrain Fresh Market',
    type: 'Business',
    phone: '+973 1741 9088',
    email: 'ops@freshmarket.bh',
    zone: 'Seef District',
    tags: ['Cold Chain', 'Grocery'],
    balance: 890.0,
    blockedBalance: 112.0,
    minimumBalance: -250.0,
    invoiceSetting: 'Bi-Weekly Net-10',
    crNumber: 'CR-55190-4',
    bankName: 'Al Salam Bank',
    iban: 'BH42ALSAB00000088112200',
    apiId: 'biz_675814_bh',
    clientId: 'mdb_cli_5514d1c9a20z',
    clientSecret: 'mdb_sec_4N8qJ2zLx6Hp3Km9Vw5Fc',
    transactions: [],
    addresses: [],
    invoices: [],
  },
  {
    id: 'cust-pearl',
    numericId: '675829',
    name: 'Pearl Electronics',
    type: 'Business',
    phone: '+973 1758 3320',
    email: 'logistics@pearlelectronics.bh',
    zone: 'Juffair',
    tags: ['COD Enabled'],
    balance: 412.25,
    blockedBalance: 0,
    minimumBalance: -100.0,
    invoiceSetting: 'Weekly Net-7',
    crNumber: 'CR-78012-1',
    bankName: 'BBK',
    iban: 'BH19BBKU00100000994411',
    apiId: 'biz_675829_bh',
    clientId: 'mdb_cli_7821k3m5n90b',
    clientSecret: 'mdb_sec_2B6yH4rWx8Kp1Mn7Tq9Ld',
    transactions: [],
    addresses: [],
    invoices: [],
  },
  {
    id: 'cust-gulfbloom',
    numericId: '675842',
    name: 'Gulf Bloom Flowers',
    type: 'Business',
    phone: '+973 1766 7714',
    email: 'orders@gulfbloom.bh',
    zone: 'Riffa',
    tags: ['Scheduled'],
    balance: 275.0,
    blockedBalance: 32.5,
    minimumBalance: -50.0,
    invoiceSetting: 'None (Prepaid)',
    apiId: 'biz_675842_bh',
    clientId: 'mdb_cli_2298p0q4r67s',
    clientSecret: 'mdb_sec_8M3cW6tVx1Jp5Fn2Qr4Hy',
    transactions: [],
    addresses: [],
    invoices: [],
  },
  {
    id: 'cust-reem',
    numericId: '675901',
    name: 'Reem Al-Doseri',
    type: 'Individual',
    phone: '+973 3981 2241',
    email: 'reem.doseri@gmail.com',
    zone: 'Amwaj Islands',
    tags: ['Individual'],
    balance: 18.5,
    blockedBalance: 0,
    minimumBalance: 0,
    invoiceSetting: 'None (Prepaid)',
    transactions: [],
    addresses: [
      {
        id: 'addr-r1',
        label: 'Home Villa',
        zone: 'Amwaj Islands',
        address: 'Amwaj Marina Bldg 12, Villa 4',
        contactName: 'Reem Al-Doseri',
        contactPhone: '+973 3981 2241',
        isDefault: true,
      },
    ],
    invoices: [],
  },
  {
    id: 'cust-hamad',
    numericId: '675914',
    name: 'Hamad Al-Mansoor',
    type: 'Individual',
    phone: '+973 3611 9054',
    email: 'hamad.mansoor@gmail.com',
    zone: 'Muharraq',
    tags: ['Individual'],
    balance: 42.0,
    blockedBalance: 0,
    minimumBalance: 0,
    invoiceSetting: 'None (Prepaid)',
    transactions: [],
    addresses: [],
    invoices: [],
  },
];

export function loadCustomersStore(): CustomerRecord[] {
  if (typeof window === 'undefined') return DEFAULT_CUSTOMERS;
  try {
    const raw = window.localStorage.getItem(CUSTOMERS_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOMERS;
    const parsed = JSON.parse(raw) as CustomerRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CUSTOMERS;
  } catch {
    return DEFAULT_CUSTOMERS;
  }
}

export function saveCustomersStore(next: CustomerRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOMERS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}
