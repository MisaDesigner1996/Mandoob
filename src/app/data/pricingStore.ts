import type { ServiceType, VehicleType } from './mockOperations';

export const PRICING_STORAGE_KEY = 'mandoob_pricing_data_v1';
const SYNC_EVENT = 'mandoob-pricing-sync';

export interface ServicePricingRule {
  id: string;
  service: ServiceType | string;
  baseFare: number; // BHD
  perKmRate: number; // BHD/km
  minFare: number; // BHD
  extraStopFee: number; // BHD
  cancellationFee: number; // BHD
  vatPercent: number;
  active: boolean;
}

export interface VehiclePricingRule {
  id: string;
  vehicle: VehicleType | string;
  multiplier: number; // e.g. 1.0, 1.25
  flatSurcharge: number; // BHD
  perKmOverride: number | null; // optional override of service perKmRate
  freeWaitMinutes: number;
  waitFeePerMin: number; // BHD/min
  active: boolean;
}

export type CoefficientCategory = 'Peak Hours' | 'Weekday' | 'Holiday' | 'Distance';

export interface PricingCoefficient {
  id: string;
  name: string;
  category: CoefficientCategory;
  mode: 'multiplier' | 'flat';
  value: number; // e.g. 1.25x or +0.500 BHD
  windowLabel: string; // e.g. "12:00 – 14:30", "Fri–Sat", "National Day", "> 15 km"
  priority: number; // lower runs first
  applyToServices: string; // 'All' or comma-separated
  active: boolean;
}

export interface PricingZonePolygon {
  id: string;
  name: string;
  code: string;
  centerX: number; // 0..1000 schematic SVG space
  centerY: number; // 0..680 schematic SVG space
  radius: number;
  color: string;
  multiplier: number; // e.g. 1.0 or 1.15
  flatSurcharge: number; // BHD
  active: boolean;
  notes?: string;
}

export interface ZoneBaseFareRule {
  id: string;
  originZone: string;
  destinationZone: string;
  service: string;
  vehicle: string;
  fixedFare: number; // BHD (replaces base + distance)
  active: boolean;
}

export interface PricingStoreData {
  serviceRates: ServicePricingRule[];
  vehicleRates: VehiclePricingRule[];
  coefficients: PricingCoefficient[];
  pricingZones: PricingZonePolygon[];
  zoneBaseFares: ZoneBaseFareRule[];
}

export const DEFAULT_PRICING_DATA: PricingStoreData = {
  serviceRates: [
    {
      id: 'ps-ondemand',
      service: 'On-Demand',
      baseFare: 1.5,
      perKmRate: 0.18,
      minFare: 1.8,
      extraStopFee: 0.75,
      cancellationFee: 0.6,
      vatPercent: 10,
      active: true,
    },
    {
      id: 'ps-express',
      service: 'Express',
      baseFare: 2.2,
      perKmRate: 0.24,
      minFare: 2.5,
      extraStopFee: 0.9,
      cancellationFee: 0.85,
      vatPercent: 10,
      active: true,
    },
    {
      id: 'ps-sameday',
      service: 'Same-Day',
      baseFare: 1.2,
      perKmRate: 0.14,
      minFare: 1.4,
      extraStopFee: 0.5,
      cancellationFee: 0.4,
      vatPercent: 10,
      active: true,
    },
    {
      id: 'ps-scheduled',
      service: 'Scheduled',
      baseFare: 1.35,
      perKmRate: 0.16,
      minFare: 1.6,
      extraStopFee: 0.65,
      cancellationFee: 0.5,
      vatPercent: 10,
      active: true,
    },
  ],
  vehicleRates: [
    {
      id: 'pv-bike',
      vehicle: 'Bike',
      multiplier: 1.0,
      flatSurcharge: 0,
      perKmOverride: null,
      freeWaitMinutes: 5,
      waitFeePerMin: 0.05,
      active: true,
    },
    {
      id: 'pv-cargobike',
      vehicle: 'Cargo Bike',
      multiplier: 1.0,
      flatSurcharge: 0.25,
      perKmOverride: null,
      freeWaitMinutes: 7,
      waitFeePerMin: 0.06,
      active: true,
    },
    {
      id: 'pv-car',
      vehicle: 'Car',
      multiplier: 1.05,
      flatSurcharge: 0.6,
      perKmOverride: null,
      freeWaitMinutes: 8,
      waitFeePerMin: 0.08,
      active: true,
    },
    {
      id: 'pv-van',
      vehicle: 'Van',
      multiplier: 1.15,
      flatSurcharge: 1.4,
      perKmOverride: 0.25,
      freeWaitMinutes: 12,
      waitFeePerMin: 0.12,
      active: true,
    },
    {
      id: 'pv-pickup',
      vehicle: 'Pickup',
      multiplier: 1.2,
      flatSurcharge: 1.8,
      perKmOverride: 0.28,
      freeWaitMinutes: 15,
      waitFeePerMin: 0.15,
      active: true,
    },
    {
      id: 'pv-truck',
      vehicle: 'Truck',
      multiplier: 1.4,
      flatSurcharge: 3.0,
      perKmOverride: 0.4,
      freeWaitMinutes: 20,
      waitFeePerMin: 0.2,
      active: true,
    },
  ],
  coefficients: [
    {
      id: 'cf-lunch',
      name: 'Lunch Peak Surge',
      category: 'Peak Hours',
      mode: 'multiplier',
      value: 1.25,
      windowLabel: '12:00 – 14:30 (Daily)',
      priority: 1,
      applyToServices: 'On-Demand, Express',
      active: true,
    },
    {
      id: 'cf-evening',
      name: 'Evening Rush',
      category: 'Peak Hours',
      mode: 'multiplier',
      value: 1.2,
      windowLabel: '17:30 – 20:30 (Sun–Thu)',
      priority: 2,
      applyToServices: 'On-Demand, Express',
      active: true,
    },
    {
      id: 'cf-weekend',
      name: 'Weekend Rate',
      category: 'Weekday',
      mode: 'flat',
      value: 0.35,
      windowLabel: 'Friday & Saturday',
      priority: 3,
      applyToServices: 'All',
      active: true,
    },
    {
      id: 'cf-national',
      name: 'Bahrain National Day',
      category: 'Holiday',
      mode: 'multiplier',
      value: 1.35,
      windowLabel: '16–17 Dec (Annual)',
      priority: 4,
      applyToServices: 'All',
      active: false,
    },
    {
      id: 'cf-longhaul',
      name: 'Long-Haul Distance Tier',
      category: 'Distance',
      mode: 'flat',
      value: 0.75,
      windowLabel: 'Orders > 18 km',
      priority: 5,
      applyToServices: 'All',
      active: true,
    },
  ],
  pricingZones: [
    {
      id: 'pz-core',
      name: 'Manama Core Tariff',
      code: 'MNC',
      centerX: 430,
      centerY: 185,
      radius: 62,
      color: '#001036',
      multiplier: 1.0,
      flatSurcharge: 0,
      active: true,
      notes: 'Standard baseline city zone',
    },
    {
      id: 'pz-amwaj',
      name: 'Amwaj & Islands Premium',
      code: 'AMW',
      centerX: 745,
      centerY: 120,
      radius: 56,
      color: '#6366f1',
      multiplier: 1.15,
      flatSurcharge: 0.4,
      active: true,
      notes: 'Causeway crossing surcharge applied',
    },
    {
      id: 'pz-sitra',
      name: 'Sitra Industrial Belt',
      code: 'SIT',
      centerX: 615,
      centerY: 395,
      radius: 58,
      color: '#f59e0b',
      multiplier: 1.08,
      flatSurcharge: 0.25,
      active: true,
      notes: 'Heavy cargo & warehouse loading buffer',
    },
    {
      id: 'pz-south',
      name: 'Southern Outskirts',
      code: 'STH',
      centerX: 390,
      centerY: 515,
      radius: 74,
      color: '#10b981',
      multiplier: 1.1,
      flatSurcharge: 0.35,
      active: true,
      notes: 'Extended Riffa / Sakhir tariff polygon',
    },
  ],
  zoneBaseFares: [
    {
      id: 'zbf-1',
      originZone: 'Manama',
      destinationZone: 'Seef District',
      service: 'On-Demand',
      vehicle: 'Bike',
      fixedFare: 1.8,
      active: true,
    },
    {
      id: 'zbf-2',
      originZone: 'Manama',
      destinationZone: 'Muharraq',
      service: 'On-Demand',
      vehicle: 'Bike',
      fixedFare: 2.4,
      active: true,
    },
    {
      id: 'zbf-3',
      originZone: 'Manama',
      destinationZone: 'Amwaj Islands',
      service: 'Express',
      vehicle: 'Car',
      fixedFare: 4.2,
      active: true,
    },
    {
      id: 'zbf-4',
      originZone: 'Isa Town Hub',
      destinationZone: 'Riffa',
      service: 'Same-Day',
      vehicle: 'Van',
      fixedFare: 3.1,
      active: true,
    },
    {
      id: 'zbf-5',
      originZone: 'Isa Town Hub',
      destinationZone: 'Sitra Industrial',
      service: 'Same-Day',
      vehicle: 'Pickup',
      fixedFare: 3.9,
      active: true,
    },
    {
      id: 'zbf-6',
      originZone: 'Seef District',
      destinationZone: 'Juffair',
      service: 'Express',
      vehicle: 'Bike',
      fixedFare: 2.5,
      active: true,
    },
  ],
};

export function loadPricingStore(): PricingStoreData {
  if (typeof window === 'undefined') return DEFAULT_PRICING_DATA;
  try {
    const raw = window.localStorage.getItem(PRICING_STORAGE_KEY);
    if (!raw) return DEFAULT_PRICING_DATA;
    const parsed = JSON.parse(raw) as Partial<PricingStoreData>;
    return {
      serviceRates: Array.isArray(parsed.serviceRates)
        ? parsed.serviceRates
        : DEFAULT_PRICING_DATA.serviceRates,
      vehicleRates: Array.isArray(parsed.vehicleRates)
        ? parsed.vehicleRates
        : DEFAULT_PRICING_DATA.vehicleRates,
      coefficients: Array.isArray(parsed.coefficients)
        ? parsed.coefficients
        : DEFAULT_PRICING_DATA.coefficients,
      pricingZones: Array.isArray(parsed.pricingZones)
        ? parsed.pricingZones
        : DEFAULT_PRICING_DATA.pricingZones,
      zoneBaseFares: Array.isArray(parsed.zoneBaseFares)
        ? parsed.zoneBaseFares
        : DEFAULT_PRICING_DATA.zoneBaseFares,
    };
  } catch {
    return DEFAULT_PRICING_DATA;
  }
}

export function savePricingStore(next: PricingStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(next));
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  } catch {
    // Ignore storage quota errors
  }
}

export interface LiveQuoteResult {
  baseFare: number;
  distanceFee: number;
  vehicleSurcharge: number;
  extraStopFee: number;
  coefficientSurge: number;
  appliedZoneMatrixRule: ZoneBaseFareRule | null;
  vat: number;
  total: number;
  vatPercent: number;
  minFareApplied: boolean;
}

export function computeLiveQuote(params: {
  service: string;
  vehicle: string;
  distanceKm: number;
  stopCount: number;
  originZone?: string;
  destinationZone?: string;
  coefficientIds?: string[];
  pricingZoneId?: string | null;
  store?: PricingStoreData;
}): LiveQuoteResult {
  const store = params.store ?? loadPricingStore();
  const sRule =
    store.serviceRates.find((r) => r.service === params.service && r.active) ??
    store.serviceRates[0] ?? {
      baseFare: 0.8,
      perKmRate: 0.25,
      extraStopFee: 0.5,
      minFare: 1.0,
      vatPercent: 10,
    };
  const vRule =
    store.vehicleRates.find((r) => r.vehicle === params.vehicle && r.active) ??
    store.vehicleRates[0] ?? {
      flatSurcharge: 0,
      multiplier: 1,
      perKmOverride: undefined,
    };

  const matrixRule =
    params.originZone && params.destinationZone
      ? store.zoneBaseFares.find(
          (z) =>
            z.active &&
            z.originZone === params.originZone &&
            z.destinationZone === params.destinationZone &&
            z.service === params.service &&
            z.vehicle === params.vehicle,
        ) ?? null
      : null;

  const baseFare = matrixRule ? matrixRule.fixedFare : sRule.baseFare;
  const kmRate = vRule.perKmOverride ?? sRule.perKmRate;
  const rawDistanceFee = matrixRule ? 0 : params.distanceKm * kmRate;
  const distanceFee = Number(rawDistanceFee.toFixed(3));
  const vehicleSurcharge = matrixRule
    ? 0
    : Number((vRule.flatSurcharge + baseFare * Math.max(0, vRule.multiplier - 1)).toFixed(3));
  const extraStopFee = Number((Math.max(0, params.stopCount - 1) * sRule.extraStopFee).toFixed(3));

  let subtotal = baseFare + distanceFee + vehicleSurcharge + extraStopFee;
  let coefficientSurge = 0;

  // Apply selected coefficients (or distance tier automatically if > 18km)
  if (params.coefficientIds && params.coefficientIds.length > 0) {
    const chosen = store.coefficients
      .filter((c) => c.active && params.coefficientIds?.includes(c.id))
      .sort((a, b) => a.priority - b.priority);
    for (const c of chosen) {
      if (c.mode === 'multiplier') {
        const delta = subtotal * (c.value - 1);
        coefficientSurge += delta;
        subtotal += delta;
      } else {
        coefficientSurge += c.value;
        subtotal += c.value;
      }
    }
  }

  // Apply optional pricing zone polygon surcharge
  if (params.pricingZoneId) {
    const pz = store.pricingZones.find((p) => p.id === params.pricingZoneId && p.active);
    if (pz) {
      const zoneDelta = pz.flatSurcharge + subtotal * Math.max(0, pz.multiplier - 1);
      coefficientSurge += zoneDelta;
      subtotal += zoneDelta;
    }
  }

  coefficientSurge = Number(coefficientSurge.toFixed(3));

  let minFareApplied = false;
  if (!matrixRule && subtotal < sRule.minFare) {
    subtotal = sRule.minFare;
    minFareApplied = true;
  }

  const vat = Number((subtotal * (sRule.vatPercent / 100)).toFixed(3));
  const total = Number((subtotal + vat).toFixed(3));

  return {
    baseFare: Number(baseFare.toFixed(3)),
    distanceFee,
    vehicleSurcharge,
    extraStopFee,
    coefficientSurge,
    appliedZoneMatrixRule: matrixRule,
    vat,
    total,
    vatPercent: sRule.vatPercent,
    minFareApplied,
  };
}
