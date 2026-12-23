import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  BAHRAIN_ZONES,
  ZONE_COORDS_MAP,
  formatBHD,
  type DispatchDriver,
  type DispatchOrder,
  type OrderStop,
  type PaymentMethod,
  type ServiceType,
  type VehicleType,
} from '../../data/mockOperations';
import { loadCustomersStore } from '../../data/customerStore';
import { loadOperationSetupStore } from '../../data/operationSetupStore';
import { loadPlatformSettingsStore } from '../../data/platformSettingsStore';
import { schematicToLatLng } from '../../data/bahrainGeo';
import { getDriverCommissionRate } from '../../data/orderLifecycle';
import { computeLiveQuote } from '../../data/pricingStore';
import type { AppLanguage } from '../../types';

function haversineKm(a: [number, number], b: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * sinLng * sinLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

interface CreateOrderDrawerProps {
  open: boolean;
  onClose: () => void;
  drivers: DispatchDriver[];
  onCreateOrder: (order: DispatchOrder) => void;
  language: AppLanguage;
}

interface DropoffDraft {
  id: string;
  zone: string;
  address: string;
  contactName: string;
  contactPhone: string;
}

export function CreateOrderDrawer({
  open,
  onClose,
  drivers,
  onCreateOrder,
  language,
}: CreateOrderDrawerProps) {
  const isAr = language === 'ar';

  const liveCustomers = useMemo(() => (open ? loadCustomersStore() : []), [open]);
  const liveZones = useMemo(() => {
    if (!open) return BAHRAIN_ZONES.map((z) => ({ id: z.id, name: z.name, x: z.x, y: z.y }));
    const active = loadOperationSetupStore().zones.filter((z) => z.active);
    if (active.length === 0) {
      return BAHRAIN_ZONES.map((z) => ({ id: z.id, name: z.name, x: z.x, y: z.y }));
    }
    return active.map((z) => ({ id: z.id, name: z.name, x: z.centerX, y: z.centerY }));
  }, [open]);
  const maxDropoffs = useMemo(
    () => (open ? Math.max(1, loadPlatformSettingsStore().appsConfig.maxDropoffsPerOrder || 10) : 10),
    [open],
  );

  const resolveZoneCoords = (zoneName: string) => {
    const live = liveZones.find((z) => z.name === zoneName);
    if (live) return { x: live.x, y: live.y, zone: live.name };
    return ZONE_COORDS_MAP[zoneName] ?? { x: 430, y: 185, zone: zoneName };
  };

  const [customerMode, setCustomerMode] = useState<'existing' | 'new'>('existing');
  const [selectedCustomerName, setSelectedCustomerName] = useState(
    () => loadCustomersStore()[0]?.name ?? '',
  );
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('+973 ');

  const [service, setService] = useState<ServiceType>('On-Demand');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Bike');
  const [deliveryMethod, setDeliveryMethod] = useState<'Address' | 'Service Point'>('Address');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledFor, setScheduledFor] = useState('Today, 6:30 PM');

  const [pickupZone, setPickupZone] = useState('Manama');
  const [pickupAddress, setPickupAddress] = useState('Block 318, Exhibition Avenue');
  const [pickupContact, setPickupContact] = useState('Dispatch Desk');
  const [pickupPhone, setPickupPhone] = useState('+973 1722 4410');
  const [pickupNotes, setPickupNotes] = useState('');

  const [dropoffs, setDropoffs] = useState<DropoffDraft[]>([
    {
      id: 'dr-init',
      zone: 'Juffair',
      address: 'Road 2404, Bldg 18',
      contactName: '',
      contactPhone: '+973 ',
    },
  ]);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Wallet');
  const [codAmount, setCodAmount] = useState('0');
  const [driverId, setDriverId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    if (
      liveCustomers.length > 0 &&
      !liveCustomers.some((c) => c.name === selectedCustomerName)
    ) {
      setSelectedCustomerName(liveCustomers[0].name);
    }
  }, [open, liveCustomers, selectedCustomerName]);

  const estimatedDistance = useMemo(() => {
    const resolve = (zoneName: string) => {
      const live = liveZones.find((z) => z.name === zoneName);
      if (live) return { x: live.x, y: live.y, zone: live.name };
      return ZONE_COORDS_MAP[zoneName] ?? { x: 430, y: 185, zone: zoneName };
    };
    const p = resolve(pickupZone);
    let prev = schematicToLatLng(p.x, p.y, p.zone);
    let totalKm = 0;
    dropoffs.forEach((d) => {
      const nextPt = resolve(d.zone);
      const next = schematicToLatLng(nextPt.x, nextPt.y, nextPt.zone);
      // Road-routing factor ~1.25x straight-line Haversine distance
      totalKm += haversineKm(prev, next) * 1.25;
      prev = next;
    });
    return Math.max(1.5, Number(totalKm.toFixed(1)));
  }, [pickupZone, dropoffs, liveZones]);

  const price = useMemo(() => {
    const q = computeLiveQuote({
      service,
      vehicle: vehicleType,
      distanceKm: estimatedDistance,
      stopCount: dropoffs.length,
      originZone: pickupZone,
      destinationZone: dropoffs[0]?.zone,
    });
    const commissionRate = getDriverCommissionRate(driverId || undefined);
    const platformCommission = Number((q.total * commissionRate).toFixed(3));
    const driverPayout = Number((q.total - platformCommission).toFixed(3));
    return {
      baseFare: q.baseFare,
      distanceFee: q.distanceFee,
      vehicleSurcharge: q.vehicleSurcharge,
      extraStopFee: q.extraStopFee,
      vat: q.vat,
      vatPercent: q.vatPercent,
      total: q.total,
      codAmount: paymentMethod === 'COD' ? Math.max(0, Number(codAmount) || 0) : 0,
      commissionRate,
      driverPayout,
      platformCommission,
    };
  }, [service, vehicleType, estimatedDistance, dropoffs, pickupZone, paymentMethod, codAmount, driverId]);

  if (!open) return null;

  const handleAddStop = () => {
    if (dropoffs.length >= maxDropoffs) {
      setError(
        isAr
          ? `الحد الأقصى لنقاط التسليم في الطلب الواحد هو ${maxDropoffs} (إعدادات المنصة).`
          : `Maximum ${maxDropoffs} drop-off stops allowed per order (Platform Settings).`,
      );
      return;
    }
    setError('');
    const defaultStopZone =
      liveZones.find((z) => z.name === 'Seef District')?.name ??
      liveZones[0]?.name ??
      'Seef District';
    setDropoffs((prev) => [
      ...prev,
      {
        id: `dr-${Date.now()}`,
        zone: defaultStopZone,
        address: '',
        contactName: '',
        contactPhone: '+973 ',
      },
    ]);
  };

  const handleRemoveStop = (id: string) => {
    setDropoffs((prev) => (prev.length > 1 ? prev.filter((d) => d.id !== id) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const known = liveCustomers.find((c) => c.name === selectedCustomerName);
    const customerName = customerMode === 'existing' ? selectedCustomerName : customName.trim();
    const customerPhone = customerMode === 'existing' ? known?.phone ?? '+973 1700 0000' : customPhone.trim();

    if (!customerName) {
      setError(isAr ? 'يرجى اختيار أو إدخال اسم العميل.' : 'Please select or enter a customer name.');
      return;
    }
    if (!pickupAddress.trim()) {
      setError(isAr ? 'يرجى إدخال عنوان الاستلام.' : 'Pickup address is required.');
      return;
    }
    if (dropoffs.some((d) => !d.address.trim())) {
      setError(isAr ? 'يرجى إكمال عنوان كل نقطة تسليم.' : 'Please fill in the address for every drop-off stop.');
      return;
    }
    if (paymentMethod === 'COD' && (!Number(codAmount) || Number(codAmount) <= 0)) {
      setError(isAr ? 'يرجى إدخال مبلغ التحصيل (COD).' : 'Enter a valid COD amount greater than 0.');
      return;
    }

    setError('');
    const randomCode = String(Math.floor(1000000 + Math.random() * 8999999));
    const timeLabel = new Date().toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });

    const assignedDriver = drivers.find((d) => d.id === driverId);

    const pickupStop: OrderStop = {
      id: `p-${Date.now()}`,
      label: 'Pickup',
      address: pickupAddress.trim(),
      zone: pickupZone,
      contactName: pickupContact.trim() || customerName,
      contactPhone: pickupPhone.trim() || customerPhone,
      notes: pickupNotes.trim() || undefined,
      coords: resolveZoneCoords(pickupZone),
    };

    const dropoffStops: OrderStop[] = dropoffs.map((d, idx) => ({
      id: `d-${Date.now()}-${idx}`,
      label: `Drop-off ${idx + 1}`,
      address: d.address.trim(),
      zone: d.zone,
      contactName: d.contactName.trim() || 'Recipient',
      contactPhone: d.contactPhone.trim() || '+973 3900 0000',
      coords: resolveZoneCoords(d.zone),
    }));

    const newOrder: DispatchOrder = {
      id: `ord-${randomCode}`,
      code: randomCode,
      status: assignedDriver ? 'Assigned' : isScheduled ? 'Pending' : 'Unassigned',
      dateBucket: isScheduled && scheduledFor.toLowerCase().includes('tomorrow') ? 'tomorrow' : 'today',
      createdAt: timeLabel,
      scheduledFor: isScheduled ? scheduledFor : undefined,
      isScheduled,
      customerName,
      customerType: customerMode === 'existing' ? known?.type ?? 'Business' : 'Individual',
      customerPhone,
      service,
      vehicleType,
      deliveryMethod,
      paymentMethod,
      driverId: assignedDriver?.id,
      driverName: assignedDriver?.name,
      pickup: pickupStop,
      dropoffs: dropoffStops,
      distanceKm: estimatedDistance,
      etaMinutes: Math.max(10, Math.round(estimatedDistance * 2.1)),
      price,
      events: [
        {
          id: `ev-${Date.now()}-1`,
          time: timeLabel,
          title: `Order created (${service}, ${dropoffStops.length} ${dropoffStops.length === 1 ? 'stop' : 'stops'})`,
          actor: 'Tariq Al-Khalifa',
        },
        ...(assignedDriver
          ? [
              {
                id: `ev-${Date.now()}-2`,
                time: timeLabel,
                title: `Manually assigned to ${assignedDriver.name}`,
                actor: 'Tariq Al-Khalifa',
              },
            ]
          : []),
      ],
    };

    onCreateOrder(newOrder);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-order-title"
    >
      <div
        className="modal-backdrop-anim fixed inset-0 bg-[#001036]/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-xl h-full bg-white shadow-2xl border-s border-[#dce3ef] flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-[#e8edf5] flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 id="create-order-title" className="app-display text-lg font-bold text-[#001036]">
              {isAr ? 'إنشاء طلب جديد' : 'Create Order'}
            </h2>
            <p className="text-xs text-[#52658a]">
              {isAr
                ? 'أدخل تفاصيل الاستلام والتسليم لحساب السعر فوراً.'
                : 'Configure pickup, stops, payment, and optional driver assignment.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create order drawer"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#52658a] hover:bg-[#f4f7fc] hover:text-[#001036] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form id="create-order-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* Customer */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#52658a]">
                {isAr ? 'العميل' : 'Customer'}
              </h3>
              <div className="inline-flex rounded-lg border border-[#dce3ef] p-0.5 bg-[#f4f7fc]">
                <button
                  type="button"
                  onClick={() => setCustomerMode('existing')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    customerMode === 'existing' ? 'bg-white text-[#001036] shadow-xs' : 'text-[#52658a]'
                  }`}
                >
                  Existing
                </button>
                <button
                  type="button"
                  onClick={() => setCustomerMode('new')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                    customerMode === 'new' ? 'bg-white text-[#001036] shadow-xs' : 'text-[#52658a]'
                  }`}
                >
                  New
                </button>
              </div>
            </div>

            {customerMode === 'existing' ? (
              <select
                value={selectedCustomerName}
                onChange={(e) => {
                  const name = e.target.value;
                  setSelectedCustomerName(name);
                  const found = liveCustomers.find((c) => c.name === name);
                  if (found) {
                    setPickupZone(found.zone);
                    setPickupPhone(found.phone);
                  }
                }}
                className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] bg-white text-sm text-[#001036]"
              >
                {liveCustomers.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Customer full name"
                  className="h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036]"
                />
                <input
                  type="tel"
                  value={customPhone}
                  onChange={(e) => setCustomPhone(e.target.value)}
                  placeholder="+973 3900 0000"
                  className="h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] tabular-nums"
                />
              </div>
            )}
          </section>

          {/* Service & Vehicle & Method */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Service</span>
              <select
                value={service}
                onChange={(e) => setService(e.target.value as ServiceType)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs font-medium text-[#001036]"
              >
                <option value="On-Demand">On-Demand</option>
                <option value="Express">Express</option>
                <option value="Same-Day">Same-Day</option>
                <option value="Scheduled">Scheduled</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Vehicle</span>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs font-medium text-[#001036]"
              >
                <option value="Bike">Bike</option>
                <option value="Cargo Bike">Cargo Bike</option>
                <option value="Car">Car</option>
                <option value="Van">Van</option>
                <option value="Pickup">Pickup</option>
                <option value="Truck">Truck</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Method</span>
              <select
                value={deliveryMethod}
                onChange={(e) => setDeliveryMethod(e.target.value as 'Address' | 'Service Point')}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs font-medium text-[#001036]"
              >
                <option value="Address">Address</option>
                <option value="Service Point">Service Point</option>
              </select>
            </label>
          </section>

          {/* Schedule Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4f7fc] border border-[#e3e9f4] px-3.5 py-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#001036] cursor-pointer">
              <input
                type="checkbox"
                checked={isScheduled}
                onChange={(e) => setIsScheduled(e.target.checked)}
                className="w-4 h-4 accent-[#001036]"
              />
              Schedule for later
            </label>
            {isScheduled && (
              <select
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="h-8 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
              >
                <option value="Today, 6:30 PM">Today, 6:30 PM</option>
                <option value="Today, 8:00 PM">Today, 8:00 PM</option>
                <option value="Tomorrow, 9:00 AM">Tomorrow, 9:00 AM</option>
                <option value="Tomorrow, 2:00 PM">Tomorrow, 2:00 PM</option>
              </select>
            )}
          </div>

          {/* Pickup Stop */}
          <section className="rounded-xl border border-[#dce3ef] p-3.5 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#001036]">
              Pickup Location
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={pickupZone}
                onChange={(e) => setPickupZone(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
              >
                {liveZones.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={pickupContact}
                onChange={(e) => setPickupContact(e.target.value)}
                placeholder="Contact name"
                className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
              />
            </div>
            <input
              type="text"
              value={pickupAddress}
              onChange={(e) => setPickupAddress(e.target.value)}
              placeholder="Street, block, building..."
              className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="tel"
                value={pickupPhone}
                onChange={(e) => setPickupPhone(e.target.value)}
                placeholder="+973 phone"
                className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] tabular-nums"
              />
              <input
                type="text"
                value={pickupNotes}
                onChange={(e) => setPickupNotes(e.target.value)}
                placeholder="Pickup instructions (optional)"
                className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
              />
            </div>
          </section>

          {/* Drop-off Stops (multi-stop enabled) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#001036]">
                Drop-off Stops ({dropoffs.length}/{maxDropoffs})
              </h3>
              <button
                type="button"
                onClick={handleAddStop}
                disabled={dropoffs.length >= maxDropoffs}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#001036] hover:underline cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:no-underline"
              >
                <Plus className="w-3.5 h-3.5" />
                Add stop
              </button>
            </div>

            {dropoffs.map((stop, idx) => (
              <div key={stop.id} className="rounded-xl border border-[#dce3ef] p-3.5 space-y-2.5 bg-[#fcfdff]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#001036]">Stop #{idx + 1}</span>
                  {dropoffs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveStop(stop.id)}
                      aria-label={`Remove stop ${idx + 1}`}
                      className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <select
                    value={stop.zone}
                    onChange={(e) =>
                      setDropoffs((prev) =>
                        prev.map((d) => (d.id === stop.id ? { ...d, zone: e.target.value } : d)),
                      )
                    }
                    className="h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
                  >
                    {liveZones.map((z) => (
                      <option key={z.id} value={z.name}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={stop.contactName}
                    onChange={(e) =>
                      setDropoffs((prev) =>
                        prev.map((d) =>
                          d.id === stop.id ? { ...d, contactName: e.target.value } : d,
                        ),
                      )
                    }
                    placeholder="Recipient name"
                    className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={stop.address}
                    onChange={(e) =>
                      setDropoffs((prev) =>
                        prev.map((d) => (d.id === stop.id ? { ...d, address: e.target.value } : d)),
                      )
                    }
                    placeholder="Drop-off address"
                    className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036]"
                  />
                  <input
                    type="tel"
                    value={stop.contactPhone}
                    onChange={(e) =>
                      setDropoffs((prev) =>
                        prev.map((d) =>
                          d.id === stop.id ? { ...d, contactPhone: e.target.value } : d,
                        ),
                      )
                    }
                    placeholder="+973 phone"
                    className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] tabular-nums"
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Payment & Driver */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-xs font-semibold text-[#334155] mb-1">Payment Method</span>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs font-medium text-[#001036]"
              >
                <option value="Wallet">Merchant Wallet</option>
                <option value="Cash by sender">Cash by sender</option>
                <option value="COD">Cash on Delivery (COD)</option>
              </select>
            </label>

            {paymentMethod === 'COD' ? (
              <label className="block">
                <span className="block text-xs font-semibold text-[#334155] mb-1">COD Amount (BHD)</span>
                <input
                  type="number"
                  min="0"
                  step="0.001"
                  value={codAmount}
                  onChange={(e) => setCodAmount(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] tabular-nums"
                />
              </label>
            ) : (
              <label className="block">
                <span className="block text-xs font-semibold text-[#334155] mb-1">Assign Driver</span>
                <select
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs font-medium text-[#001036]"
                >
                  <option value="">Auto-dispatch (leave unassigned)</option>
                  {drivers
                    .filter((d) => d.status !== 'Offline')
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {d.vehicleType} ({d.status})
                      </option>
                    ))}
                </select>
              </label>
            )}

            {paymentMethod === 'COD' && (
              <label className="block sm:col-span-2">
                <span className="block text-xs font-semibold text-[#334155] mb-1">Assign Driver</span>
                <select
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs font-medium text-[#001036]"
                >
                  <option value="">Auto-dispatch (leave unassigned)</option>
                  {drivers
                    .filter((d) => d.status !== 'Offline')
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} · {d.vehicleType} ({d.status})
                      </option>
                    ))}
                </select>
              </label>
            )}
          </section>

          {/* Live Price Breakdown */}
          <section className="rounded-xl bg-[#f4f7fc] border border-[#dce3ef] p-4 space-y-1.5 text-xs">
            <div className="flex items-center justify-between text-[#52658a]">
              <span>Estimated distance</span>
              <span className="font-semibold text-[#001036] tabular-nums">{estimatedDistance} km</span>
            </div>
            <div className="flex items-center justify-between text-[#52658a]">
              <span>Base fare + distance + vehicle</span>
              <span className="tabular-nums">
                {formatBHD(price.baseFare + price.distanceFee + price.vehicleSurcharge)}
              </span>
            </div>
            {price.extraStopFee > 0 && (
              <div className="flex items-center justify-between text-[#52658a]">
                <span>Additional stops ({dropoffs.length - 1})</span>
                <span className="tabular-nums">{formatBHD(price.extraStopFee)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-[#52658a]">
              <span>VAT ({price.vatPercent}%)</span>
              <span className="tabular-nums">{formatBHD(price.vat)}</span>
            </div>
            <div className="pt-2 mt-1 border-t border-[#dce3ef] flex items-center justify-between text-sm font-bold text-[#001036]">
              <span>Total Delivery Fee</span>
              <span className="tabular-nums">{formatBHD(price.total)}</span>
            </div>
          </section>
        </form>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#e8edf5] bg-[#f8fafd] flex items-center justify-end gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            type="submit"
            form="create-order-form"
            className="h-10 px-5 rounded-lg bg-[#7bfa00] text-[#001036] text-xs font-bold hover:bg-[#6ee400] cursor-pointer shadow-xs"
          >
            {isAr ? 'إنشاء الطلب' : 'Create Order'} · <span className="tabular-nums">{formatBHD(price.total)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
