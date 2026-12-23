export type OrderStatus =
  | 'Unassigned'
  | 'Pending'
  | 'Assigned'
  | 'Started'
  | 'Pickedup'
  | 'Done'
  | 'Failed'
  | 'Canceled';

export type VehicleType = 'Bike' | 'Car' | 'Cargo Bike' | 'Van' | 'Pickup' | 'Truck';
export type ServiceType = 'On-Demand' | 'Same-Day' | 'Scheduled' | 'Express';
export type PaymentMethod = 'Wallet' | 'Cash by sender' | 'COD';
export type DriverStatus = 'Online' | 'Busy' | 'Offline';

export interface MapPoint {
  x: number; // 0..1000 SVG space
  y: number; // 0..680 SVG space
  zone: string;
}

export interface OrderStop {
  id: string;
  label: string;
  address: string;
  zone: string;
  contactName: string;
  contactPhone: string;
  notes?: string;
  coords: MapPoint;
}

export interface OrderEvent {
  id: string;
  time: string;
  title: string;
  actor: string;
  note?: string;
}

export interface OrderPriceBreakdown {
  baseFare: number;
  distanceFee: number;
  vehicleSurcharge: number;
  extraStopFee: number;
  vat: number;
  total: number;
  codAmount: number;
  commissionRate: number; // 0.2 = 20%
  driverPayout: number;
  platformCommission: number;
}

export interface DispatchOrder {
  id: string;
  code: string;
  referenceId?: string;
  status: OrderStatus;
  dateBucket: 'today' | 'tomorrow' | 'week';
  createdAt: string;
  scheduledFor?: string;
  isScheduled: boolean;
  customerName: string;
  customerType: 'Business' | 'Individual';
  customerPhone: string;
  service: ServiceType;
  vehicleType: VehicleType;
  deliveryMethod: 'Address' | 'Service Point';
  paymentMethod: PaymentMethod;
  driverId?: string;
  driverName?: string;
  pickup: OrderStop;
  dropoffs: OrderStop[];
  distanceKm: number;
  etaMinutes: number;
  price: OrderPriceBreakdown;
  events: OrderEvent[];
  failureReason?: string;
}

export interface DispatchDriver {
  id: string;
  name: string;
  phone: string;
  vehicleType: VehicleType;
  plate: string;
  status: DriverStatus;
  zone: string;
  rating: number;
  completedToday: number;
  activeOrders: number;
  walletBalance: number;
  coords: MapPoint;
}

export interface BahrainZone {
  id: string;
  name: string;
  x: number;
  y: number;
  radius: number;
  hub?: boolean;
}

export const BAHRAIN_ZONES: BahrainZone[] = [
  { id: 'manama', name: 'Manama', x: 430, y: 185, radius: 52 },
  { id: 'seef', name: 'Seef District', x: 325, y: 180, radius: 46 },
  { id: 'muharraq', name: 'Muharraq', x: 645, y: 165, radius: 54 },
  { id: 'amwaj', name: 'Amwaj Islands', x: 750, y: 118, radius: 38 },
  { id: 'juffair', name: 'Juffair', x: 520, y: 245, radius: 42 },
  { id: 'isa-town', name: 'Isa Town Hub', x: 445, y: 365, radius: 56, hub: true },
  { id: 'tubli', name: 'Tubli', x: 530, y: 320, radius: 40 },
  { id: 'budaiya', name: 'Budaiya', x: 240, y: 265, radius: 44 },
  { id: 'riffa', name: 'Riffa', x: 405, y: 490, radius: 58 },
  { id: 'hamad-town', name: 'Hamad Town', x: 280, y: 455, radius: 48 },
  { id: 'sitra', name: 'Sitra Industrial', x: 615, y: 395, radius: 46 },
];

export const ZONE_COORDS_MAP: Record<string, MapPoint> = BAHRAIN_ZONES.reduce(
  (acc, z) => {
    acc[z.name] = { x: z.x, y: z.y, zone: z.name };
    return acc;
  },
  {} as Record<string, MapPoint>,
);

export const KNOWN_CUSTOMERS = [
  { name: 'Al-Zain Pharmacy', type: 'Business' as const, phone: '+973 1722 4410', defaultZone: 'Manama' },
  { name: 'Bahrain Fresh Market', type: 'Business' as const, phone: '+973 1741 9088', defaultZone: 'Seef District' },
  { name: 'Pearl Electronics', type: 'Business' as const, phone: '+973 1758 3320', defaultZone: 'Juffair' },
  { name: 'Gulf Bloom Flowers', type: 'Business' as const, phone: '+973 1766 7714', defaultZone: 'Riffa' },
  { name: 'Seef Roastery', type: 'Business' as const, phone: '+973 1756 1205', defaultZone: 'Seef District' },
  { name: 'Fit Design', type: 'Business' as const, phone: '+973 3322 4573', defaultZone: 'Isa Town Hub' },
  { name: 'Reem Al-Doseri', type: 'Individual' as const, phone: '+973 3981 2241', defaultZone: 'Amwaj Islands' },
  { name: 'Hamad Al-Mansoor', type: 'Individual' as const, phone: '+973 3611 9054', defaultZone: 'Muharraq' },
];

export const FAILURE_REASONS = [
  'Recipient unreachable after 3 calls',
  'Incorrect or incomplete address',
  'Customer refused COD amount',
  'Merchant order not ready at pickup',
  'Customer requested cancellation',
  'Vehicle breakdown / weather delay',
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { color: string; bg: string; border: string; labelAr: string }
> = {
  Unassigned: {
    color: '#92400e',
    bg: '#fef3c7',
    border: '#fde68a',
    labelAr: 'غير معين',
  },
  Pending: {
    color: '#6b21a8',
    bg: '#f3e8ff',
    border: '#e9d5ff',
    labelAr: 'قيد الانتظار',
  },
  Assigned: {
    color: '#1e40af',
    bg: '#dbeafe',
    border: '#bfdbfe',
    labelAr: 'تم التعيين',
  },
  Started: {
    color: '#0369a1',
    bg: '#e0f2fe',
    border: '#bae6fd',
    labelAr: 'في الطريق للاستلام',
  },
  Pickedup: {
    color: '#0f766e',
    bg: '#ccfbf1',
    border: '#99f6e4',
    labelAr: 'تم الاستلام',
  },
  Done: {
    color: '#166534',
    bg: '#dcfce7',
    border: '#bbf7d0',
    labelAr: 'مكتمل',
  },
  Failed: {
    color: '#b91c1c',
    bg: '#fee2e2',
    border: '#fecaca',
    labelAr: 'فشل',
  },
  Canceled: {
    color: '#475569',
    bg: '#f1f5f9',
    border: '#cbd5e1',
    labelAr: 'ملغي',
  },
};

export const INITIAL_DRIVERS: DispatchDriver[] = [
  {
    id: 'drv-1',
    name: 'Bilal Ahmed',
    phone: '+973 3944 1208',
    vehicleType: 'Bike',
    plate: 'BH-44821',
    status: 'Busy',
    zone: 'Manama',
    rating: 4.9,
    completedToday: 11,
    activeOrders: 1,
    walletBalance: -4.2,
    coords: { x: 452, y: 210, zone: 'Manama' },
  },
  {
    id: 'drv-2',
    name: 'Faisal Al-Haddad',
    phone: '+973 3678 9034',
    vehicleType: 'Car',
    plate: 'BH-12904',
    status: 'Busy',
    zone: 'Seef District',
    rating: 4.8,
    completedToday: 8,
    activeOrders: 1,
    walletBalance: 18.5,
    coords: { x: 356, y: 204, zone: 'Seef District' },
  },
  {
    id: 'drv-3',
    name: 'Rashid Kanoo',
    phone: '+973 3821 4450',
    vehicleType: 'Van',
    plate: 'BH-77312',
    status: 'Online',
    zone: 'Isa Town Hub',
    rating: 4.7,
    completedToday: 6,
    activeOrders: 0,
    walletBalance: 32.0,
    coords: { x: 472, y: 356, zone: 'Isa Town Hub' },
  },
  {
    id: 'drv-4',
    name: 'Imran Siddiqui',
    phone: '+973 3910 8824',
    vehicleType: 'Bike',
    plate: 'BH-51092',
    status: 'Online',
    zone: 'Muharraq',
    rating: 4.9,
    completedToday: 14,
    activeOrders: 0,
    walletBalance: 9.75,
    coords: { x: 620, y: 178, zone: 'Muharraq' },
  },
  {
    id: 'drv-5',
    name: 'Yousif Al-Binali',
    phone: '+973 3309 6142',
    vehicleType: 'Car',
    plate: 'BH-20418',
    status: 'Busy',
    zone: 'Riffa',
    rating: 4.6,
    completedToday: 5,
    activeOrders: 1,
    walletBalance: -1.8,
    coords: { x: 432, y: 458, zone: 'Riffa' },
  },
  {
    id: 'drv-6',
    name: 'Tariq Mahmood',
    phone: '+973 3567 2190',
    vehicleType: 'Pickup',
    plate: 'BH-88210',
    status: 'Online',
    zone: 'Sitra Industrial',
    rating: 4.8,
    completedToday: 4,
    activeOrders: 0,
    walletBalance: 44.3,
    coords: { x: 590, y: 382, zone: 'Sitra Industrial' },
  },
  {
    id: 'drv-7',
    name: 'Salman Jaber',
    phone: '+973 3499 7711',
    vehicleType: 'Truck',
    plate: 'BH-91045',
    status: 'Offline',
    zone: 'Hamad Town',
    rating: 4.5,
    completedToday: 2,
    activeOrders: 0,
    walletBalance: 12.0,
    coords: { x: 300, y: 442, zone: 'Hamad Town' },
  },
];

export function calculateOrderPrice(params: {
  service: ServiceType;
  vehicleType: VehicleType;
  distanceKm: number;
  stopCount: number;
  codAmount: number;
  commissionRate?: number;
}): OrderPriceBreakdown {
  const baseByService: Record<ServiceType, number> = {
    'On-Demand': 1.5,
    'Same-Day': 1.2,
    Scheduled: 1.35,
    Express: 2.2,
  };
  const vehicleAdd: Record<VehicleType, number> = {
    Bike: 0,
    'Cargo Bike': 0.25,
    Car: 0.6,
    Van: 1.4,
    Pickup: 1.8,
    Truck: 3.0,
  };
  const baseFare = baseByService[params.service];
  const distanceFee = Number((params.distanceKm * 0.18).toFixed(3));
  const vehicleSurcharge = vehicleAdd[params.vehicleType];
  const extraStopFee = Math.max(0, params.stopCount - 1) * 0.75;
  const subtotal = baseFare + distanceFee + vehicleSurcharge + extraStopFee;
  const vat = Number((subtotal * 0.1).toFixed(3));
  const total = Number((subtotal + vat).toFixed(3));
  const commissionRate = params.commissionRate ?? 0.2;
  const platformCommission = Number((total * commissionRate).toFixed(3));
  const driverPayout = Number((total - platformCommission).toFixed(3));

  return {
    baseFare,
    distanceFee,
    vehicleSurcharge,
    extraStopFee,
    vat,
    total,
    codAmount: params.codAmount,
    commissionRate,
    driverPayout,
    platformCommission,
  };
}

export function formatBHD(amount: number): string {
  return `BHD ${amount.toFixed(3)}`;
}

export const INITIAL_ORDERS: DispatchOrder[] = [
  {
    id: 'ord-5837657',
    code: '5837657',
    referenceId: 'POS-9041',
    status: 'Unassigned',
    dateBucket: 'today',
    createdAt: '4:44 PM',
    isScheduled: false,
    customerName: 'Fit Design',
    customerType: 'Business',
    customerPhone: '+973 3322 4573',
    service: 'On-Demand',
    vehicleType: 'Van',
    deliveryMethod: 'Address',
    paymentMethod: 'COD',
    pickup: {
      id: 'p-1',
      label: 'Pickup',
      address: 'Bldg 214, Road 1908, Isa Town Hub',
      zone: 'Isa Town Hub',
      contactName: 'Fit Design Dispatch',
      contactPhone: '+973 3322 4573',
      notes: 'Fragile display boards — keep flat.',
      coords: ZONE_COORDS_MAP['Isa Town Hub'],
    },
    dropoffs: [
      {
        id: 'd-1',
        label: 'Drop-off 1',
        address: 'Seef Mall Gate 2, Office 402',
        zone: 'Seef District',
        contactName: 'Nadia Hassan',
        contactPhone: '+973 3911 2248',
        coords: ZONE_COORDS_MAP['Seef District'],
      },
    ],
    distanceKm: 11.4,
    etaMinutes: 24,
    price: calculateOrderPrice({
      service: 'On-Demand',
      vehicleType: 'Van',
      distanceKm: 11.4,
      stopCount: 1,
      codAmount: 45.0,
    }),
    events: [
      {
        id: 'ev-1',
        time: '4:44 PM',
        title: 'Order created via Merchant Portal',
        actor: 'Fit Design',
      },
      {
        id: 'ev-2',
        time: '4:44 PM',
        title: 'Waiting for van driver assignment',
        actor: 'Dispatch Engine',
        note: 'Auto-radius expanded to 8 km around Isa Town Hub.',
      },
    ],
  },
  {
    id: 'ord-8477257',
    code: '8477257',
    referenceId: 'PHARM-112',
    status: 'Unassigned',
    dateBucket: 'today',
    createdAt: '4:41 PM',
    isScheduled: false,
    customerName: 'Al-Zain Pharmacy',
    customerType: 'Business',
    customerPhone: '+973 1722 4410',
    service: 'Express',
    vehicleType: 'Bike',
    deliveryMethod: 'Address',
    paymentMethod: 'Wallet',
    pickup: {
      id: 'p-2',
      label: 'Pickup',
      address: 'Exhibition Ave, Block 318, Manama',
      zone: 'Manama',
      contactName: 'Dr. Omar',
      contactPhone: '+973 1722 4410',
      coords: ZONE_COORDS_MAP['Manama'],
    },
    dropoffs: [
      {
        id: 'd-2',
        label: 'Drop-off 1',
        address: 'Villa 18, Road 2404, Juffair',
        zone: 'Juffair',
        contactName: 'Layla Saeed',
        contactPhone: '+973 3600 8872',
        notes: 'Call on arrival — leave with reception.',
        coords: ZONE_COORDS_MAP['Juffair'],
      },
    ],
    distanceKm: 4.8,
    etaMinutes: 13,
    price: calculateOrderPrice({
      service: 'Express',
      vehicleType: 'Bike',
      distanceKm: 4.8,
      stopCount: 1,
      codAmount: 0,
    }),
    events: [
      { id: 'ev-21', time: '4:41 PM', title: 'Express order placed', actor: 'Al-Zain Pharmacy' },
      { id: 'ev-22', time: '4:41 PM', title: 'Wallet funds blocked', actor: 'Accounting Ledger' },
    ],
  },
  {
    id: 'ord-7887959',
    code: '7887959',
    status: 'Started',
    dateBucket: 'today',
    createdAt: '4:32 PM',
    isScheduled: false,
    customerName: 'Seef Roastery',
    customerType: 'Business',
    customerPhone: '+973 1756 1205',
    service: 'On-Demand',
    vehicleType: 'Bike',
    deliveryMethod: 'Address',
    paymentMethod: 'Wallet',
    driverId: 'drv-1',
    driverName: 'Bilal Ahmed',
    pickup: {
      id: 'p-3',
      label: 'Pickup',
      address: 'City Centre Bahrain West Entrance',
      zone: 'Seef District',
      contactName: 'Barista Counter',
      contactPhone: '+973 1756 1205',
      coords: ZONE_COORDS_MAP['Seef District'],
    },
    dropoffs: [
      {
        id: 'd-3',
        label: 'Drop-off 1',
        address: 'Diplomatic Tower Floor 9, Manama',
        zone: 'Manama',
        contactName: 'Khalid Al-Falah',
        contactPhone: '+973 3988 1022',
        coords: ZONE_COORDS_MAP['Manama'],
      },
    ],
    distanceKm: 5.2,
    etaMinutes: 11,
    price: calculateOrderPrice({
      service: 'On-Demand',
      vehicleType: 'Bike',
      distanceKm: 5.2,
      stopCount: 1,
      codAmount: 0,
    }),
    events: [
      { id: 'ev-31', time: '4:32 PM', title: 'Order created', actor: 'Seef Roastery' },
      { id: 'ev-32', time: '4:33 PM', title: 'Assigned to Bilal Ahmed', actor: 'Dispatch Engine' },
      { id: 'ev-33', time: '4:36 PM', title: 'Driver started heading to pickup', actor: 'Bilal Ahmed' },
    ],
  },
  {
    id: 'ord-3171490',
    code: '3171490',
    referenceId: 'SCH-440',
    status: 'Pending',
    dateBucket: 'tomorrow',
    createdAt: '4:20 PM',
    scheduledFor: 'Tomorrow, 10:00 AM',
    isScheduled: true,
    customerName: 'Gulf Bloom Flowers',
    customerType: 'Business',
    customerPhone: '+973 1766 7714',
    service: 'Scheduled',
    vehicleType: 'Car',
    deliveryMethod: 'Address',
    paymentMethod: 'COD',
    pickup: {
      id: 'p-4',
      label: 'Pickup',
      address: 'Riffa Views Lagoon Arcade',
      zone: 'Riffa',
      contactName: 'Gulf Bloom Studio',
      contactPhone: '+973 1766 7714',
      coords: ZONE_COORDS_MAP['Riffa'],
    },
    dropoffs: [
      {
        id: 'd-4a',
        label: 'Drop-off 1',
        address: 'Amwaj Marina Bldg 12',
        zone: 'Amwaj Islands',
        contactName: 'Maha Yusuf',
        contactPhone: '+973 3941 6670',
        coords: ZONE_COORDS_MAP['Amwaj Islands'],
      },
      {
        id: 'd-4b',
        label: 'Drop-off 2',
        address: 'Busaiteen Corniche Villa 44',
        zone: 'Muharraq',
        contactName: 'Sara Nasser',
        contactPhone: '+973 3310 5592',
        coords: ZONE_COORDS_MAP['Muharraq'],
      },
    ],
    distanceKm: 28.5,
    etaMinutes: 42,
    price: calculateOrderPrice({
      service: 'Scheduled',
      vehicleType: 'Car',
      distanceKm: 28.5,
      stopCount: 2,
      codAmount: 32.5,
    }),
    events: [
      {
        id: 'ev-41',
        time: '4:20 PM',
        title: 'Scheduled multi-stop order queued',
        actor: 'Gulf Bloom Flowers',
        note: 'Release to dispatcher 45 min before pickup window.',
      },
    ],
  },
  {
    id: 'ord-9755767',
    code: '9755767',
    referenceId: 'MKT-882',
    status: 'Pickedup',
    dateBucket: 'today',
    createdAt: '4:05 PM',
    isScheduled: false,
    customerName: 'Bahrain Fresh Market',
    customerType: 'Business',
    customerPhone: '+973 1741 9088',
    service: 'Same-Day',
    vehicleType: 'Car',
    deliveryMethod: 'Address',
    paymentMethod: 'COD',
    driverId: 'drv-2',
    driverName: 'Faisal Al-Haddad',
    pickup: {
      id: 'p-5',
      label: 'Pickup',
      address: 'Cold Store Dock 3, Seef District',
      zone: 'Seef District',
      contactName: 'Warehouse Supervisor',
      contactPhone: '+973 1741 9088',
      coords: ZONE_COORDS_MAP['Seef District'],
    },
    dropoffs: [
      {
        id: 'd-5',
        label: 'Drop-off 1',
        address: 'House 89, Road 120, Budaiya',
        zone: 'Budaiya',
        contactName: 'Ali Al-Mahmood',
        contactPhone: '+973 3670 1184',
        coords: ZONE_COORDS_MAP['Budaiya'],
      },
    ],
    distanceKm: 9.6,
    etaMinutes: 16,
    price: calculateOrderPrice({
      service: 'Same-Day',
      vehicleType: 'Car',
      distanceKm: 9.6,
      stopCount: 1,
      codAmount: 18.75,
    }),
    events: [
      { id: 'ev-51', time: '4:05 PM', title: 'Order created', actor: 'Bahrain Fresh Market' },
      { id: 'ev-52', time: '4:09 PM', title: 'Assigned to Faisal Al-Haddad', actor: 'Tariq Al-Khalifa' },
      { id: 'ev-53', time: '4:19 PM', title: 'Proof of pickup captured (POP)', actor: 'Faisal Al-Haddad' },
    ],
  },
  {
    id: 'ord-2820403',
    code: '2820403',
    referenceId: 'TECH-55',
    status: 'Assigned',
    dateBucket: 'today',
    createdAt: '4:12 PM',
    isScheduled: false,
    customerName: 'Pearl Electronics',
    customerType: 'Business',
    customerPhone: '+973 1758 3320',
    service: 'On-Demand',
    vehicleType: 'Car',
    deliveryMethod: 'Address',
    paymentMethod: 'Cash by sender',
    driverId: 'drv-5',
    driverName: 'Yousif Al-Binali',
    pickup: {
      id: 'p-6',
      label: 'Pickup',
      address: 'Al-Raya Mall, Juffair',
      zone: 'Juffair',
      contactName: 'Store Manager',
      contactPhone: '+973 1758 3320',
      coords: ZONE_COORDS_MAP['Juffair'],
    },
    dropoffs: [
      {
        id: 'd-6',
        label: 'Drop-off 1',
        address: 'East Riffa Ave, Shop 14',
        zone: 'Riffa',
        contactName: 'Hassan Abdulla',
        contactPhone: '+973 3922 7641',
        coords: ZONE_COORDS_MAP['Riffa'],
      },
    ],
    distanceKm: 15.8,
    etaMinutes: 22,
    price: calculateOrderPrice({
      service: 'On-Demand',
      vehicleType: 'Car',
      distanceKm: 15.8,
      stopCount: 1,
      codAmount: 0,
    }),
    events: [
      { id: 'ev-61', time: '4:12 PM', title: 'Order created', actor: 'Pearl Electronics' },
      { id: 'ev-62', time: '4:15 PM', title: 'Assigned to Yousif Al-Binali', actor: 'Tariq Al-Khalifa' },
    ],
  },
  {
    id: 'ord-5533212',
    code: '5533212',
    status: 'Done',
    dateBucket: 'today',
    createdAt: '3:18 PM',
    isScheduled: false,
    customerName: 'Hamad Al-Mansoor',
    customerType: 'Individual',
    customerPhone: '+973 3611 9054',
    service: 'On-Demand',
    vehicleType: 'Bike',
    deliveryMethod: 'Address',
    paymentMethod: 'Wallet',
    driverId: 'drv-4',
    driverName: 'Imran Siddiqui',
    pickup: {
      id: 'p-7',
      label: 'Pickup',
      address: 'Arad Bay Walk, Muharraq',
      zone: 'Muharraq',
      contactName: 'Hamad Al-Mansoor',
      contactPhone: '+973 3611 9054',
      coords: ZONE_COORDS_MAP['Muharraq'],
    },
    dropoffs: [
      {
        id: 'd-7',
        label: 'Drop-off 1',
        address: 'Tubli Walkway, Apt 3B',
        zone: 'Tubli',
        contactName: 'Yasser Ali',
        contactPhone: '+973 3899 1102',
        coords: ZONE_COORDS_MAP['Tubli'],
      },
    ],
    distanceKm: 12.1,
    etaMinutes: 0,
    price: calculateOrderPrice({
      service: 'On-Demand',
      vehicleType: 'Bike',
      distanceKm: 12.1,
      stopCount: 1,
      codAmount: 0,
    }),
    events: [
      { id: 'ev-71', time: '3:18 PM', title: 'Order placed', actor: 'Hamad Al-Mansoor' },
      { id: 'ev-72', time: '3:20 PM', title: 'Assigned to Imran Siddiqui', actor: 'Dispatch Engine' },
      { id: 'ev-73', time: '3:31 PM', title: 'Picked up parcel', actor: 'Imran Siddiqui' },
      { id: 'ev-74', time: '3:52 PM', title: 'Delivered with POD signature', actor: 'Imran Siddiqui' },
    ],
  },
  {
    id: 'ord-1198340',
    code: '1198340',
    status: 'Failed',
    dateBucket: 'week',
    createdAt: 'Yesterday, 6:10 PM',
    isScheduled: false,
    customerName: 'Reem Al-Doseri',
    customerType: 'Individual',
    customerPhone: '+973 3981 2241',
    service: 'Same-Day',
    vehicleType: 'Car',
    deliveryMethod: 'Address',
    paymentMethod: 'COD',
    driverId: 'drv-3',
    driverName: 'Rashid Kanoo',
    failureReason: 'Recipient unreachable after 3 calls',
    pickup: {
      id: 'p-8',
      label: 'Pickup',
      address: 'Sitra Mall Logistics Gate',
      zone: 'Sitra Industrial',
      contactName: 'Pickup Desk',
      contactPhone: '+973 1770 4120',
      coords: ZONE_COORDS_MAP['Sitra Industrial'],
    },
    dropoffs: [
      {
        id: 'd-8',
        label: 'Drop-off 1',
        address: 'Block 1208, Hamad Town',
        zone: 'Hamad Town',
        contactName: 'Reem Al-Doseri',
        contactPhone: '+973 3981 2241',
        coords: ZONE_COORDS_MAP['Hamad Town'],
      },
    ],
    distanceKm: 19.3,
    etaMinutes: 0,
    price: calculateOrderPrice({
      service: 'Same-Day',
      vehicleType: 'Car',
      distanceKm: 19.3,
      stopCount: 1,
      codAmount: 14.0,
    }),
    events: [
      { id: 'ev-81', time: '6:10 PM', title: 'Order created', actor: 'Reem Al-Doseri' },
      { id: 'ev-82', time: '6:40 PM', title: 'Attempted delivery — failed', actor: 'Rashid Kanoo', note: 'Recipient unreachable after 3 calls' },
    ],
  },
];
