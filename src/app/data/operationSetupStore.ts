import {
  BAHRAIN_ZONES,
  FAILURE_REASONS,
  type ServiceType,
  type VehicleType,
} from './mockOperations';

export const OPS_SETUP_STORAGE_KEY = 'mandoob_operations_setup_v1';
const SYNC_EVENT = 'mandoob-ops-sync';

export interface ZoneConfig {
  id: string;
  name: string;
  code: string;
  centerX: number; // 0..1000 schematic SVG space
  centerY: number; // 0..680 schematic SVG space
  radius: number; // SVG units (1 unit ~ 0.12 km)
  radiusKm: number;
  color: string;
  active: boolean;
  isHub?: boolean;
  notes?: string;
}

export interface ServiceConfig {
  id: string;
  name: ServiceType | string;
  description: string;
  dispatchThresholdMin: number;
  priorityLevel: number; // 0..100
  allowScheduled: boolean;
  slaMinutes: number;
  active: boolean;
}

export interface DeliveryMethodConfig {
  id: string;
  name: string;
  mode: 'Address' | 'Service Point';
  serviceTimeMin: number;
  codEnabled: boolean;
  popRequired: boolean; // Proof of Pickup
  podRequired: boolean; // Proof of Delivery
  schedulingEnabled: boolean;
  active: boolean;
  description: string;
}

export interface DynamicRadiusZoneRule {
  id: string;
  zoneId: string;
  zoneName: string;
  baseMeters: number;
  stepMeters: number;
  maxMeters: number;
}

export interface VehicleTypeConfig {
  id: string;
  name: VehicleType | string;
  searchRadiusMeters: number;
  dynamicRadiusRules: DynamicRadiusZoneRule[];
  maxWeightKg: number;
  maxVolumeLiters: number;
  codAllowed: boolean;
  visibleToCustomers: boolean;
  active: boolean;
}

export type WeightPresetId =
  | 'nearest'
  | 'fair'
  | 'priority'
  | 'rejection'
  | 'scheduled'
  | 'custom';

export interface DispatchWeights {
  // Order weights (when driver is free, how to pick order)
  orderUrgent: number;
  orderServicePriority: number;
  orderScheduledProximity: number;
  orderRejectionPenalty: number;
  orderDriverDistance: number;
  // Driver weights (when order is waiting, how to pick driver)
  driverPickupDistance: number;
  driverDispatchWaitTime: number;
  driverRejectionPenalty: number;
}

export interface DispatchSettings {
  // Offer & capacity rules
  offerResponseWindowSec: number;
  maxActiveOrdersPerDriver: number;
  simultaneousBroadcastLimit: number;
  maxPendingOffersPerDriver: number;
  maxOfferRetriesPerDriver: number;
  earlyAvailabilityWindowMin: number;
  // Driver search & proximity
  rescanTriggerDistanceMeters: number;
  // Orders tab pull-model search radius keyed by workingType.id
  workingTypeSearchRadius: Record<string, number>;
  // Algorithm priority weights
  activePreset: WeightPresetId;
  weights: DispatchWeights;
  // Tracking & sync intervals
  dispatcherMapRefreshSec: number;
  driverOrderListRefreshSec: number;
  nearbyDriversScanEnabled: boolean;
  nearbyDriversScanSec: number;
  driverLocationUpdateType: 'Timers' | 'Distance';
  locationPingFrequencySec: number;
  // Route optimization
  routeCalcStartTime: string;
}

export type FailureReasonType =
  | 'Cancellation'
  | 'Pickup Failure'
  | 'Delivery Failure';

export interface FailureReasonConfig {
  id: string;
  type: FailureReasonType;
  text: string;
  requiresNote: boolean;
  active: boolean;
}

export type LabelBarcodeKey = 'Order Code' | 'Reference ID' | 'Waybill #';
export type LabelSize = '4x6"' | '4x4"' | 'A5';

export interface ShipmentLabelConfig {
  size: LabelSize;
  barcodeKey: LabelBarcodeKey;
  showLogo: boolean;
  showCustomerName: boolean;
  showDropoffPhone: boolean;
  showAddressDetails: boolean;
  showPickupInfo: boolean;
  showCodBadge: boolean;
  showServiceVehicle: boolean;
  showNotes: boolean;
  showQrTracking: boolean;
  footerText: string;
}

export interface ServicePointConfig {
  id: string;
  name: string;
  kind: 'Locker' | 'Branch' | 'Partner Shop';
  zone: string;
  address: string;
  phone: string;
  hours: string;
  capacityParcels: number;
  coords: { x: number; y: number };
  active: boolean;
}

export interface WarehouseConfig {
  id: string;
  name: string;
  code: string;
  zone: string;
  address: string;
  manager: string;
  phone: string;
  hours: string;
  capacityParcels: number;
  coords: { x: number; y: number };
  isPrimaryHub: boolean;
  active: boolean;
}

export interface OperationSetupStoreData {
  zones: ZoneConfig[];
  services: ServiceConfig[];
  deliveryMethods: DeliveryMethodConfig[];
  vehicleTypes: VehicleTypeConfig[];
  dispatching: DispatchSettings;
  failureReasons: FailureReasonConfig[];
  shipmentLabel: ShipmentLabelConfig;
  servicePoints: ServicePointConfig[];
  warehouses: WarehouseConfig[];
}

export const WEIGHT_PRESETS: Record<
  Exclude<WeightPresetId, 'custom'>,
  { label: string; labelAr: string; subtitle: string; weights: DispatchWeights }
> = {
  nearest: {
    label: 'Nearest first',
    labelAr: 'الأقرب أولاً',
    subtitle: 'Distance dominant',
    weights: {
      orderUrgent: 40,
      orderServicePriority: 15,
      orderScheduledProximity: 15,
      orderRejectionPenalty: 10,
      orderDriverDistance: 95,
      driverPickupDistance: 100,
      driverDispatchWaitTime: 25,
      driverRejectionPenalty: 35,
    },
  },
  fair: {
    label: 'Fair distribution',
    labelAr: 'التوزيع العادل',
    subtitle: 'Wait time dominant',
    weights: {
      orderUrgent: 30,
      orderServicePriority: 20,
      orderScheduledProximity: 20,
      orderRejectionPenalty: 25,
      orderDriverDistance: 45,
      driverPickupDistance: 45,
      driverDispatchWaitTime: 100,
      driverRejectionPenalty: 40,
    },
  },
  priority: {
    label: 'Priority first',
    labelAr: 'الأولوية أولاً',
    subtitle: 'Urgency dominant',
    weights: {
      orderUrgent: 100,
      orderServicePriority: 90,
      orderScheduledProximity: 55,
      orderRejectionPenalty: 20,
      orderDriverDistance: 40,
      driverPickupDistance: 65,
      driverDispatchWaitTime: 40,
      driverRejectionPenalty: 55,
    },
  },
  rejection: {
    label: 'Rejection-aware',
    labelAr: 'تفادي الرفض',
    subtitle: 'Acceptance focused',
    weights: {
      orderUrgent: 45,
      orderServicePriority: 30,
      orderScheduledProximity: 20,
      orderRejectionPenalty: 95,
      orderDriverDistance: 50,
      driverPickupDistance: 55,
      driverDispatchWaitTime: 50,
      driverRejectionPenalty: 100,
    },
  },
  scheduled: {
    label: 'Scheduled',
    labelAr: 'المجدول أولاً',
    subtitle: 'Timing dominant',
    weights: {
      orderUrgent: 35,
      orderServicePriority: 45,
      orderScheduledProximity: 100,
      orderRejectionPenalty: 15,
      orderDriverDistance: 35,
      driverPickupDistance: 60,
      driverDispatchWaitTime: 55,
      driverRejectionPenalty: 40,
    },
  },
};

const ZONE_COLORS = [
  '#0066ff',
  '#0ea5e9',
  '#10b981',
  '#6366f1',
  '#f59e0b',
  '#001036',
  '#14b8a6',
  '#8b5cf6',
  '#ec4899',
  '#64748b',
  '#ef4444',
];

const DEFAULT_ZONES: ZoneConfig[] = BAHRAIN_ZONES.map((z, idx) => ({
  id: z.id,
  name: z.name,
  code: z.id.slice(0, 3).toUpperCase(),
  centerX: z.x,
  centerY: z.y,
  radius: z.radius,
  radiusKm: Number((z.radius * 0.12).toFixed(1)),
  color: z.hub ? '#001036' : ZONE_COLORS[idx % ZONE_COLORS.length],
  active: true,
  isHub: Boolean(z.hub),
  notes: z.hub ? 'Primary sorting & consolidation hub zone' : 'Standard coverage zone',
}));

const DEFAULT_SERVICES: ServiceConfig[] = [
  {
    id: 'srv-ondemand',
    name: 'On-Demand',
    description: 'Immediate pickup and direct delivery within 60 minutes.',
    dispatchThresholdMin: 0,
    priorityLevel: 90,
    allowScheduled: false,
    slaMinutes: 60,
    active: true,
  },
  {
    id: 'srv-express',
    name: 'Express',
    description: 'Priority courier dispatch for urgent documents, food, and pharmacy.',
    dispatchThresholdMin: 0,
    priorityLevel: 100,
    allowScheduled: false,
    slaMinutes: 45,
    active: true,
  },
  {
    id: 'srv-sameday',
    name: 'Same-Day',
    description: 'Batched merchant pickups delivered before 10:00 PM same day.',
    dispatchThresholdMin: 120,
    priorityLevel: 55,
    allowScheduled: true,
    slaMinutes: 360,
    active: true,
  },
  {
    id: 'srv-scheduled',
    name: 'Scheduled',
    description: 'Time-window booking dispatched ahead of the requested slot.',
    dispatchThresholdMin: 45,
    priorityLevel: 70,
    allowScheduled: true,
    slaMinutes: 120,
    active: true,
  },
];

const DEFAULT_DELIVERY_METHODS: DeliveryMethodConfig[] = [
  {
    id: 'dm-address',
    name: 'Address Delivery',
    mode: 'Address',
    serviceTimeMin: 6,
    codEnabled: true,
    popRequired: true,
    podRequired: true,
    schedulingEnabled: true,
    active: true,
    description: 'Door-to-door pickup and drop-off at pinned Bahrain building addresses.',
  },
  {
    id: 'dm-service-point',
    name: 'Service Point / Locker',
    mode: 'Service Point',
    serviceTimeMin: 3,
    codEnabled: false,
    popRequired: true,
    podRequired: true,
    schedulingEnabled: true,
    active: true,
    description: 'Customer drop-off and collection at smart parcel lockers or partner branches.',
  },
  {
    id: 'dm-express-hand',
    name: 'Signature Hand-to-Hand',
    mode: 'Address',
    serviceTimeMin: 8,
    codEnabled: true,
    popRequired: true,
    podRequired: true,
    schedulingEnabled: false,
    active: true,
    description: 'High-value parcels requiring recipient ID check and digital signature.',
  },
];

const DEFAULT_VEHICLES: VehicleTypeConfig[] = [
  {
    id: 'vt-bike',
    name: 'Bike',
    searchRadiusMeters: 6000,
    dynamicRadiusRules: [
      { id: 'dr-1', zoneId: 'manama', zoneName: 'Manama', baseMeters: 2500, stepMeters: 1000, maxMeters: 7500 },
    ],
    maxWeightKg: 15,
    maxVolumeLiters: 45,
    codAllowed: true,
    visibleToCustomers: true,
    active: true,
  },
  {
    id: 'vt-cargo-bike',
    name: 'Cargo Bike',
    searchRadiusMeters: 5000,
    dynamicRadiusRules: [],
    maxWeightKg: 40,
    maxVolumeLiters: 120,
    codAllowed: true,
    visibleToCustomers: true,
    active: true,
  },
  {
    id: 'vt-car',
    name: 'Car',
    searchRadiusMeters: 12000,
    dynamicRadiusRules: [
      { id: 'dr-2', zoneId: 'seef', zoneName: 'Seef District', baseMeters: 4000, stepMeters: 2000, maxMeters: 12000 },
    ],
    maxWeightKg: 120,
    maxVolumeLiters: 380,
    codAllowed: true,
    visibleToCustomers: true,
    active: true,
  },
  {
    id: 'vt-van',
    name: 'Van',
    searchRadiusMeters: 18000,
    dynamicRadiusRules: [],
    maxWeightKg: 800,
    maxVolumeLiters: 3200,
    codAllowed: true,
    visibleToCustomers: true,
    active: true,
  },
  {
    id: 'vt-pickup',
    name: 'Pickup',
    searchRadiusMeters: 20000,
    dynamicRadiusRules: [],
    maxWeightKg: 1200,
    maxVolumeLiters: 2800,
    codAllowed: false,
    visibleToCustomers: true,
    active: true,
  },
  {
    id: 'vt-truck',
    name: 'Truck',
    searchRadiusMeters: 30000,
    dynamicRadiusRules: [],
    maxWeightKg: 3500,
    maxVolumeLiters: 9000,
    codAllowed: false,
    visibleToCustomers: false,
    active: true,
  },
];

const DEFAULT_DISPATCHING: DispatchSettings = {
  offerResponseWindowSec: 30,
  maxActiveOrdersPerDriver: 5,
  simultaneousBroadcastLimit: 5,
  maxPendingOffersPerDriver: 5,
  maxOfferRetriesPerDriver: 3,
  earlyAvailabilityWindowMin: 5,
  rescanTriggerDistanceMeters: 1500,
  workingTypeSearchRadius: {
    'wt-freelance': 10000,
    'wt-fulltime': 18000,
    'wt-contractor': 15000,
  },
  activePreset: 'nearest',
  weights: { ...WEIGHT_PRESETS.nearest.weights },
  dispatcherMapRefreshSec: 8,
  driverOrderListRefreshSec: 8,
  nearbyDriversScanEnabled: true,
  nearbyDriversScanSec: 8,
  driverLocationUpdateType: 'Timers',
  locationPingFrequencySec: 8,
  routeCalcStartTime: '08:00',
};

const DEFAULT_FAILURE_REASONS: FailureReasonConfig[] = FAILURE_REASONS.map((text, idx) => ({
  id: `fr-${idx + 1}`,
  type:
    idx === 3
      ? 'Pickup Failure'
      : idx === 4
      ? 'Cancellation'
      : 'Delivery Failure',
  text,
  requiresNote: idx === 1 || idx === 5,
  active: true,
}));

const DEFAULT_SHIPMENT_LABEL: ShipmentLabelConfig = {
  size: '4x6"',
  barcodeKey: 'Order Code',
  showLogo: true,
  showCustomerName: true,
  showDropoffPhone: true,
  showAddressDetails: true,
  showPickupInfo: true,
  showCodBadge: true,
  showServiceVehicle: true,
  showNotes: true,
  showQrTracking: true,
  footerText: 'Thank you for shipping with Mandoob Bahrain · Support: +973 1700 8821',
};

const DEFAULT_SERVICE_POINTS: ServicePointConfig[] = [
  {
    id: 'sp-seef',
    name: 'Seef Mall Locker A1',
    kind: 'Locker',
    zone: 'Seef District',
    address: 'Gate 2, Ground Floor, Seef Mall',
    phone: '+973 1700 4101',
    hours: '24/7 Access',
    capacityParcels: 84,
    coords: { x: 332, y: 174 },
    active: true,
  },
  {
    id: 'sp-manama',
    name: 'Manama Souq Drop-Off',
    kind: 'Branch',
    zone: 'Manama',
    address: 'Shop 14, Bab Al Bahrain Ave',
    phone: '+973 1721 5580',
    hours: '08:00 – 22:00',
    capacityParcels: 140,
    coords: { x: 438, y: 192 },
    active: true,
  },
  {
    id: 'sp-amwaj',
    name: 'Amwaj Lagoon Locker',
    kind: 'Locker',
    zone: 'Amwaj Islands',
    address: 'Lagoon Park East Entrance',
    phone: '+973 1700 4109',
    hours: '24/7 Access',
    capacityParcels: 60,
    coords: { x: 748, y: 122 },
    active: true,
  },
  {
    id: 'sp-riffa',
    name: 'Riffa Views Partner Desk',
    kind: 'Partner Shop',
    zone: 'Riffa',
    address: 'Building 210, Road 12, East Riffa',
    phone: '+973 1776 3092',
    hours: '09:00 – 21:00',
    capacityParcels: 95,
    coords: { x: 412, y: 496 },
    active: true,
  },
];

const DEFAULT_WAREHOUSES: WarehouseConfig[] = [
  {
    id: 'wh-isa',
    name: 'Isa Town Central Hub',
    code: 'HUB-ISA-01',
    zone: 'Isa Town Hub',
    address: 'Industrial Block 804, Salmabad Highway',
    manager: 'Salman Al-Doseri',
    phone: '+973 1768 9001',
    hours: '06:00 – 00:00 (Daily)',
    capacityParcels: 4500,
    coords: { x: 445, y: 365 },
    isPrimaryHub: true,
    active: true,
  },
  {
    id: 'wh-muharraq',
    name: 'Muharraq Airport Cross-Dock',
    code: 'HUB-MUH-02',
    zone: 'Muharraq',
    address: 'Gate 4, Cargo Village, Muharraq',
    manager: 'Faisal Al-Balooshi',
    phone: '+973 1732 4420',
    hours: '05:00 – 23:00 (Daily)',
    capacityParcels: 2200,
    coords: { x: 645, y: 165 },
    isPrimaryHub: false,
    active: true,
  },
  {
    id: 'wh-sitra',
    name: 'Sitra Industrial Freight Depot',
    code: 'HUB-SIT-03',
    zone: 'Sitra Industrial',
    address: 'Unit 18, Sitra Logistics Park',
    manager: 'Yusuf Al-Mahmood',
    phone: '+973 1773 8810',
    hours: '07:00 – 22:00 (Sun–Thu)',
    capacityParcels: 3100,
    coords: { x: 615, y: 395 },
    isPrimaryHub: false,
    active: true,
  },
];

export const DEFAULT_OPERATION_SETUP: OperationSetupStoreData = {
  zones: DEFAULT_ZONES,
  services: DEFAULT_SERVICES,
  deliveryMethods: DEFAULT_DELIVERY_METHODS,
  vehicleTypes: DEFAULT_VEHICLES,
  dispatching: DEFAULT_DISPATCHING,
  failureReasons: DEFAULT_FAILURE_REASONS,
  shipmentLabel: DEFAULT_SHIPMENT_LABEL,
  servicePoints: DEFAULT_SERVICE_POINTS,
  warehouses: DEFAULT_WAREHOUSES,
};

export function loadOperationSetupStore(): OperationSetupStoreData {
  if (typeof window === 'undefined') return DEFAULT_OPERATION_SETUP;
  try {
    const raw = window.localStorage.getItem(OPS_SETUP_STORAGE_KEY);
    if (!raw) return DEFAULT_OPERATION_SETUP;
    const parsed = JSON.parse(raw) as Partial<OperationSetupStoreData>;
    return {
      zones: Array.isArray(parsed.zones) ? parsed.zones : DEFAULT_ZONES,
      services: Array.isArray(parsed.services) ? parsed.services : DEFAULT_SERVICES,
      deliveryMethods: Array.isArray(parsed.deliveryMethods)
        ? parsed.deliveryMethods
        : DEFAULT_DELIVERY_METHODS,
      vehicleTypes: Array.isArray(parsed.vehicleTypes)
        ? parsed.vehicleTypes
        : DEFAULT_VEHICLES,
      dispatching: parsed.dispatching
        ? {
            ...DEFAULT_DISPATCHING,
            ...parsed.dispatching,
            workingTypeSearchRadius: {
              ...DEFAULT_DISPATCHING.workingTypeSearchRadius,
              ...(parsed.dispatching.workingTypeSearchRadius ?? {}),
            },
            weights: {
              ...DEFAULT_DISPATCHING.weights,
              ...(parsed.dispatching.weights ?? {}),
            },
          }
        : DEFAULT_DISPATCHING,
      failureReasons: Array.isArray(parsed.failureReasons)
        ? parsed.failureReasons
        : DEFAULT_FAILURE_REASONS,
      shipmentLabel: parsed.shipmentLabel
        ? { ...DEFAULT_SHIPMENT_LABEL, ...parsed.shipmentLabel }
        : DEFAULT_SHIPMENT_LABEL,
      servicePoints: Array.isArray(parsed.servicePoints)
        ? parsed.servicePoints
        : DEFAULT_SERVICE_POINTS,
      warehouses: Array.isArray(parsed.warehouses)
        ? parsed.warehouses
        : DEFAULT_WAREHOUSES,
    };
  } catch {
    return DEFAULT_OPERATION_SETUP;
  }
}

export function saveOperationSetupStore(next: OperationSetupStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(OPS_SETUP_STORAGE_KEY, JSON.stringify(next));
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  } catch {
    // Ignore storage quota errors
  }
}

export function subscribeOperationSetupStore(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(SYNC_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(SYNC_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function findCoveringZones(
  zones: ZoneConfig[],
  x: number,
  y: number,
): ZoneConfig[] {
  return zones
    .filter((z) => z.active)
    .filter((z) => Math.hypot(x - z.centerX, y - z.centerY) <= z.radius)
    .sort(
      (a, b) =>
        Math.hypot(x - a.centerX, y - a.centerY) -
        Math.hypot(x - b.centerX, y - b.centerY),
    );
}
