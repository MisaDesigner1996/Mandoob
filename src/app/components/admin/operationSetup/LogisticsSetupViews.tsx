import { useMemo, useState } from 'react';
import {
  CircleX,
  Edit2,
  MapPin,
  Printer,
  Search,
  Trash2,
  Warehouse as WarehouseIcon,
} from 'lucide-react';
import {
  loadOperationSetupStore,
  saveOperationSetupStore,
  type FailureReasonConfig,
  type FailureReasonType,
  type LabelBarcodeKey,
  type LabelSize,
  type ServicePointConfig,
  type WarehouseConfig,
} from '../../../data/operationSetupStore';
import { MANDOOB_LOGO } from '../../../navConfig';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';
import { BahrainMapPicker } from './BahrainMapPicker';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. FAILURE REASON VIEW
 * ========================================================================= */
const FAILURE_TYPES: FailureReasonType[] = ['Cancellation', 'Pickup Failure', 'Delivery Failure'];

const FAILURE_TYPE_STYLES: Record<FailureReasonType, string> = {
  Cancellation: 'bg-slate-100 text-slate-700',
  'Pickup Failure': 'bg-amber-50 text-amber-800',
  'Delivery Failure': 'bg-red-50 text-red-700',
};

export function FailureReasonView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [typeFilter, setTypeFilter] = useState<'All' | FailureReasonType>('All');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FailureReasonConfig | null>(null);
  const [type, setType] = useState<FailureReasonType>('Delivery Failure');
  const [text, setText] = useState('');
  const [requiresNote, setRequiresNote] = useState(false);

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.failureReasons.filter((r) => {
      if (typeFilter !== 'All' && r.type !== typeFilter) return false;
      if (q && !`${r.text} ${r.type}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [store.failureReasons, typeFilter, search]);

  const openEdit = (item: FailureReasonConfig | null) => {
    setEditing(item);
    setType(item?.type ?? 'Delivery Failure');
    setText(item?.text ?? '');
    setRequiresNote(item?.requiresNote ?? false);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const rec: FailureReasonConfig = {
      id: editing?.id ?? `fr-${Date.now()}`,
      type,
      text: text.trim(),
      requiresNote,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      failureReasons: editing
        ? store.failureReasons.map((r) => (r.id === editing.id ? rec : r))
        : [rec, ...store.failureReasons],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Reason updated' : 'Reason added',
      description: 'Synced live with Dispatcher order failure/cancel menus.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أسباب الفشل والإلغاء' : 'Failure reason'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Failure reason']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'سبب جديد' : 'Add Reason', onClick: () => openEdit(null) }}
      />

      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reason text…"
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs"
          />
        </div>
        <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5">
          {(['All', ...FAILURE_TYPES] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                typeFilter === t ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a] hover:text-[#001036]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
              <th className="px-4 py-3 text-start">Type</th>
              <th className="px-4 py-3 text-start">Reason Text</th>
              <th className="px-4 py-3 text-start">Driver Note</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f9]">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-[#f8fafd]">
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${FAILURE_TYPE_STYLES[r.type]}`}>
                    {r.type}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-[#001036]">
                  <span className="inline-flex items-center gap-2">
                    <CircleX className="w-3.5 h-3.5 text-[#8997b3] shrink-0" />
                    {r.text}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#52658a]">
                  {r.requiresNote ? 'Required' : 'Optional'}
                </td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={r.active}
                      onChange={() =>
                        commit({
                          ...store,
                          failureReasons: store.failureReasons.map((item) =>
                            item.id === r.id ? { ...item, active: !item.active } : item,
                          ),
                        })
                      }
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {r.active ? 'Active' : 'Off'}
                  </label>
                </td>
                <td className="px-4 py-3 text-end whitespace-nowrap">
                  <div className="inline-flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      aria-label={`Edit ${r.text}`}
                      className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (store.failureReasons.length <= 1) {
                          pushToast({ type: 'warning', title: 'Keep at least one reason' });
                          return;
                        }
                        commit({
                          ...store,
                          failureReasons: store.failureReasons.filter((item) => item.id !== r.id),
                        });
                        pushToast({ type: 'info', title: 'Failure reason removed' });
                      }}
                      aria-label={`Delete ${r.text}`}
                      className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#647494]">
                  No failure reasons match your filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Failure Reason' : 'Add Failure Reason'}
        size="sm"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Type *</span>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as FailureReasonType)}
              className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs"
            >
              {FAILURE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Reason text *</span>
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g., Security gate denied entry"
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
            <input
              type="checkbox"
              checked={requiresNote}
              onChange={(e) => setRequiresNote(e.target.checked)}
              className="w-4 h-4 accent-[#001036]"
            />
            Require driver explanation note
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Save Reason
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. SHIPMENT LABEL VIEW (Live thermal barcode preview)
 * ========================================================================= */
function FakeBarcode({ seed }: { seed: string }) {
  const bars = useMemo(() => {
    const out: { x: number; w: number }[] = [];
    let x = 0;
    for (let i = 0; i < seed.length * 4 + 18; i++) {
      const ch = seed.charCodeAt(i % seed.length) || 65;
      const w = ((ch + i * 7) % 3) + 1;
      const gap = ((ch + i * 3) % 2) + 1.2;
      out.push({ x, w });
      x += w + gap;
    }
    return { bars: out, width: x };
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${bars.width} 42`}
      className="w-full h-11"
      preserveAspectRatio="none"
      aria-label={`Barcode for ${seed}`}
    >
      {bars.bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={42} fill="#001036" />
      ))}
    </svg>
  );
}

function FakeQr() {
  const cells = [
    1,1,1,1,1,0,1,
    1,0,0,0,1,0,0,
    1,0,1,0,1,0,1,
    1,0,0,0,1,0,1,
    1,1,1,1,1,0,0,
    0,0,0,1,0,1,1,
    1,0,1,0,1,1,0,
  ];
  return (
    <svg viewBox="0 0 7 7" className="w-14 h-14 shrink-0" aria-hidden="true">
      {cells.map((v, i) =>
        v ? <rect key={i} x={i % 7} y={Math.floor(i / 7)} width={0.92} height={0.92} fill="#001036" /> : null,
      )}
    </svg>
  );
}

export function ShipmentLabelView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const cfg = store.shipmentLabel;

  const update = <K extends keyof typeof cfg>(key: K, val: (typeof cfg)[K]) => {
    setStore((prev) => ({
      ...prev,
      shipmentLabel: { ...prev.shipmentLabel, [key]: val },
    }));
  };

  const barcodeValue =
    cfg.barcodeKey === 'Order Code'
      ? 'MND-5837657'
      : cfg.barcodeKey === 'Reference ID'
      ? 'REF-AZP-4410'
      : 'AWB-BH-2026-0912';

  const handleSave = () => {
    saveOperationSetupStore(store);
    pushToast({ type: 'success', title: 'Shipment label template saved' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'ملصق الشحنة' : 'Shipment Label'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Shipment Label']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        extraActions={
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#52658a]" />
            Print Sample
          </button>
        }
        primaryAction={{ label: 'Save Template', onClick: handleSave }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Controls */}
        <div className="lg:col-span-6 rounded-xl bg-white border border-[#dce3ef] p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Paper size</span>
              <select
                value={cfg.size}
                onChange={(e) => update('size', e.target.value as LabelSize)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
              >
                <option value='4x6"'>4×6" Thermal</option>
                <option value='4x4"'>4×4" Square</option>
                <option value="A5">A5 Waybill</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Barcode key</span>
              <select
                value={cfg.barcodeKey}
                onChange={(e) => update('barcodeKey', e.target.value as LabelBarcodeKey)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
              >
                <option value="Order Code">Order Code</option>
                <option value="Reference ID">Reference ID</option>
                <option value="Waybill #">Waybill #</option>
              </select>
            </label>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a] mb-2.5">
              Visible label fields
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  ['showLogo', 'Mandoob brand logo'],
                  ['showServiceVehicle', 'Service & vehicle badges'],
                  ['showPickupInfo', 'Pickup merchant block'],
                  ['showCustomerName', 'Recipient full name'],
                  ['showDropoffPhone', 'Recipient phone number'],
                  ['showAddressDetails', 'Building / road / block'],
                  ['showCodBadge', 'COD amount highlight'],
                  ['showNotes', 'Driver delivery notes'],
                  ['showQrTracking', 'Live tracking QR code'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex items-center gap-2.5 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs text-[#001036] hover:bg-[#f8fafd] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={cfg[key]}
                    onChange={(e) => update(key, e.target.checked)}
                    className="w-4 h-4 accent-[#001036]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Footer message</span>
            <input
              type="text"
              value={cfg.footerText}
              onChange={(e) => update('footerText', e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
        </div>

        {/* Live Preview */}
        <div className="lg:col-span-6 rounded-xl bg-[#e9eff8] border border-[#dce3ef] p-6 flex flex-col items-center justify-center">
          <p className="text-[11px] font-mono text-[#52658a] mb-3">
            LIVE PREVIEW · {cfg.size} · KEY: {cfg.barcodeKey.toUpperCase()}
          </p>
          <div
            className={`w-full bg-white border-2 border-[#001036] rounded-md p-4 shadow-md text-[#001036] space-y-3 ${
              cfg.size === '4x4"' ? 'max-w-[330px]' : cfg.size === 'A5' ? 'max-w-[420px]' : 'max-w-[360px]'
            }`}
          >
            <div className="flex items-center justify-between border-b-2 border-[#001036] pb-2.5 gap-2">
              {cfg.showLogo ? (
                <img src={MANDOOB_LOGO} alt="Mandoob" className="h-6 w-auto object-contain" />
              ) : (
                <span className="text-xs font-extrabold uppercase tracking-wider">SHIPMENT LABEL</span>
              )}
              {cfg.showServiceVehicle && (
                <div className="flex gap-1">
                  <span className="px-1.5 py-0.5 rounded bg-[#001036] text-[#7bfa00] text-[10px] font-bold">
                    EXPRESS
                  </span>
                  <span className="px-1.5 py-0.5 rounded border border-[#001036] text-[10px] font-bold">
                    BIKE
                  </span>
                </div>
              )}
            </div>

            {cfg.showPickupInfo && (
              <div className="text-[11px] border-b border-dashed border-[#cbd5e1] pb-2">
                <p className="font-bold uppercase text-[9.5px] text-[#647494]">From / Pickup</p>
                <p className="font-semibold">Al-Zain Pharmacy · Manama Hub</p>
                <p className="text-[#52658a] font-mono">+973 1722 4410</p>
              </div>
            )}

            <div className="border-b border-dashed border-[#cbd5e1] pb-2.5 space-y-0.5">
              <p className="font-bold uppercase text-[9.5px] text-[#647494]">Deliver To</p>
              {cfg.showCustomerName && <p className="text-sm font-extrabold">Reem Al-Doseri</p>}
              {cfg.showAddressDetails && (
                <p className="text-[11px] text-[#334155]">
                  Flat 12, Building 48, Road 22, Block 340, Seef District, Bahrain
                </p>
              )}
              {cfg.showDropoffPhone && (
                <p className="text-xs font-mono font-bold mt-0.5">+973 3981 2241</p>
              )}
            </div>

            {cfg.showCodBadge && (
              <div className="rounded bg-[#001036] text-[#7bfa00] px-3 py-1.5 flex items-center justify-between text-xs font-bold">
                <span>COLLECT COD</span>
                <span className="font-mono text-sm">BHD 14.500</span>
              </div>
            )}

            {cfg.showNotes && (
              <div className="rounded bg-[#f4f7fc] border border-[#dce3ef] px-2.5 py-1.5 text-[10.5px] text-[#334155]">
                <strong>Note:</strong> Call recipient 5 mins before arrival at security desk.
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <div className="flex-1 min-w-0">
                <FakeBarcode seed={barcodeValue} />
                <p className="text-center font-mono text-xs font-bold tracking-widest mt-0.5">
                  {barcodeValue}
                </p>
              </div>
              {cfg.showQrTracking && <FakeQr />}
            </div>

            {cfg.footerText && (
              <p className="pt-2 border-t border-[#e2e8f0] text-center text-[9.5px] text-[#647494]">
                {cfg.footerText}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 3. SERVICE POINT VIEW
 * ========================================================================= */
export function ServicePointView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [selectedId, setSelectedId] = useState<string | null>(store.servicePoints[0]?.id ?? null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServicePointConfig | null>(null);

  const [name, setName] = useState('');
  const [kind, setKind] = useState<ServicePointConfig['kind']>('Locker');
  const [zone, setZone] = useState(store.zones[0]?.name ?? 'Manama');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [hours, setHours] = useState('24/7 Access');
  const [capacity, setCapacity] = useState('60');
  const [coords, setCoords] = useState({ x: 430, y: 200 });

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const openEdit = (sp: ServicePointConfig | null) => {
    setEditing(sp);
    setName(sp?.name ?? '');
    setKind(sp?.kind ?? 'Locker');
    setZone(sp?.zone ?? store.zones[0]?.name ?? 'Manama');
    setAddress(sp?.address ?? '');
    setPhone(sp?.phone ?? '+973 1700 4100');
    setHours(sp?.hours ?? '24/7 Access');
    setCapacity(String(sp?.capacityParcels ?? 60));
    setCoords(sp?.coords ?? { x: 430, y: 220 });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: ServicePointConfig = {
      id: editing?.id ?? `sp-${Date.now()}`,
      name: name.trim(),
      kind,
      zone,
      address: address.trim() || `${zone}, Bahrain`,
      phone: phone.trim(),
      hours: hours.trim(),
      capacityParcels: Math.max(10, Number(capacity) || 50),
      coords,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      servicePoints: editing
        ? store.servicePoints.map((s) => (s.id === editing.id ? rec : s))
        : [...store.servicePoints, rec],
    });
    setSelectedId(rec.id);
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Service point updated' : 'Service point created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'نقاط الخدمة' : 'Service Point'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Service Point']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'نقطة جديدة' : 'New Service Point', onClick: () => openEdit(null) }}
      />

      <BahrainMapPicker
        zones={store.zones}
        markers={store.servicePoints.map((sp) => ({
          id: sp.id,
          label: sp.name,
          x: sp.coords.x,
          y: sp.coords.y,
          color: sp.kind === 'Locker' ? '#0066ff' : sp.kind === 'Branch' ? '#10b981' : '#6366f1',
          active: sp.active,
          highlight: sp.id === selectedId,
        }))}
        onSelectMarker={(id) => setSelectedId(id)}
        heightClass="h-[300px]"
        ariaLabel="Service points map"
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Name</th>
                <th className="px-4 py-3 text-start">Kind</th>
                <th className="px-4 py-3 text-start">Zone</th>
                <th className="px-4 py-3 text-start">Hours</th>
                <th className="px-4 py-3 text-end">Capacity</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.servicePoints.map((sp) => (
                <tr
                  key={sp.id}
                  onClick={() => setSelectedId(sp.id)}
                  className={`cursor-pointer ${selectedId === sp.id ? 'bg-[#f1f6ff]' : 'hover:bg-[#f8fafd]'}`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#0066ff] shrink-0" />
                      <div>
                        <p className="font-semibold text-[#001036]">{sp.name}</p>
                        <p className="text-[11px] text-[#647494]">{sp.address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{sp.kind}</td>
                  <td className="px-4 py-3">{sp.zone}</td>
                  <td className="px-4 py-3 text-[#475569]">{sp.hours}</td>
                  <td className="px-4 py-3 text-end font-semibold tabular-nums">{sp.capacityParcels} parcels</td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sp.active}
                        onChange={() =>
                          commit({
                            ...store,
                            servicePoints: store.servicePoints.map((x) =>
                              x.id === sp.id ? { ...x, active: !x.active } : x,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {sp.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(sp)} aria-label={`Edit ${sp.name}`} className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          commit({ ...store, servicePoints: store.servicePoints.filter((x) => x.id !== sp.id) });
                          pushToast({ type: 'info', title: `${sp.name} deleted` });
                        }}
                        aria-label={`Delete ${sp.name}`}
                        className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Service Point — ${editing.name}` : 'Create Service Point'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Type</span>
              <select value={kind} onChange={(e) => setKind(e.target.value as ServicePointConfig['kind'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Locker">Locker</option>
                <option value="Branch">Branch</option>
                <option value="Partner Shop">Partner Shop</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone</span>
              <select value={zone} onChange={(e) => setZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {store.zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Hours</span>
              <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Capacity (parcels)</span>
              <input type="number" min={10} value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Address</span>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
          <BahrainMapPicker
            zones={store.zones}
            pin={{ x: coords.x, y: coords.y, label: name || 'Pin' }}
            onMapClick={setCoords}
            heightClass="h-[220px]"
          />
          <div className="pt-1 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Point</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 4. WAREHOUSES VIEW
 * ========================================================================= */
export function WarehousesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [selectedId, setSelectedId] = useState<string | null>(store.warehouses[0]?.id ?? null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WarehouseConfig | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [zone, setZone] = useState(store.zones[0]?.name ?? 'Isa Town Hub');
  const [address, setAddress] = useState('');
  const [manager, setManager] = useState('');
  const [phone, setPhone] = useState('');
  const [hours, setHours] = useState('06:00 – 00:00 (Daily)');
  const [capacity, setCapacity] = useState('2500');
  const [isPrimaryHub, setIsPrimaryHub] = useState(false);
  const [coords, setCoords] = useState({ x: 445, y: 365 });

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const openEdit = (wh: WarehouseConfig | null) => {
    setEditing(wh);
    setName(wh?.name ?? '');
    setCode(wh?.code ?? `HUB-${String(store.warehouses.length + 1).padStart(2, '0')}`);
    setZone(wh?.zone ?? store.zones[0]?.name ?? 'Isa Town Hub');
    setAddress(wh?.address ?? '');
    setManager(wh?.manager ?? '');
    setPhone(wh?.phone ?? '+973 1768 9000');
    setHours(wh?.hours ?? '06:00 – 00:00 (Daily)');
    setCapacity(String(wh?.capacityParcels ?? 2500));
    setIsPrimaryHub(wh?.isPrimaryHub ?? false);
    setCoords(wh?.coords ?? { x: 445, y: 365 });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: WarehouseConfig = {
      id: editing?.id ?? `wh-${Date.now()}`,
      name: name.trim(),
      code: (code.trim() || 'HUB').toUpperCase(),
      zone,
      address: address.trim() || `${zone}, Bahrain`,
      manager: manager.trim() || 'Shift Supervisor',
      phone: phone.trim(),
      hours: hours.trim(),
      capacityParcels: Math.max(100, Number(capacity) || 1000),
      coords,
      isPrimaryHub,
      active: editing?.active ?? true,
    };
    let nextList = editing
      ? store.warehouses.map((w) => (w.id === editing.id ? rec : w))
      : [...store.warehouses, rec];
    if (isPrimaryHub) {
      nextList = nextList.map((w) => ({ ...w, isPrimaryHub: w.id === rec.id }));
    }
    commit({ ...store, warehouses: nextList });
    setSelectedId(rec.id);
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Warehouse updated' : 'Warehouse created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'المستودعات ومراكز الفرز' : 'Warehouses'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Warehouses']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'مستودع جديد' : 'New Warehouse', onClick: () => openEdit(null) }}
      />

      <BahrainMapPicker
        zones={store.zones}
        markers={store.warehouses.map((wh) => ({
          id: wh.id,
          label: wh.name,
          x: wh.coords.x,
          y: wh.coords.y,
          badge: wh.isPrimaryHub ? 'HUB' : 'WH',
          color: '#001036',
          active: wh.active,
          highlight: wh.isPrimaryHub || wh.id === selectedId,
        }))}
        onSelectMarker={(id) => setSelectedId(id)}
        heightClass="h-[320px]"
        ariaLabel="Warehouses and sorting hubs map"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {store.warehouses.map((wh) => (
          <div
            key={wh.id}
            onClick={() => setSelectedId(wh.id)}
            className={`rounded-xl bg-white border p-5 space-y-3 cursor-pointer transition-colors ${
              selectedId === wh.id ? 'border-[#001036] ring-1 ring-[#001036]' : 'border-[#dce3ef] hover:border-[#94a3b8]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                  <WarehouseIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="app-display text-sm font-bold text-[#001036] truncate">{wh.name}</h2>
                  <p className="font-mono text-[10.5px] text-[#52658a]">{wh.code}</p>
                </div>
              </div>
              {wh.isPrimaryHub && (
                <span className="px-2 py-0.5 rounded bg-[#001036] text-[#7bfa00] text-[10px] font-bold shrink-0">
                  PRIMARY
                </span>
              )}
            </div>

            <div className="text-xs text-[#475569] space-y-1">
              <p>{wh.address}</p>
              <p className="text-[11px] text-[#647494]">Manager: <strong className="text-[#001036]">{wh.manager}</strong></p>
              <p className="text-[11px] font-mono text-[#52658a]">{wh.phone} · {wh.hours}</p>
            </div>

            <div className="pt-3 border-t border-[#eef2f9] flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
              <span className="font-semibold tabular-nums text-[#001036]">
                {wh.capacityParcels.toLocaleString()} parcels
              </span>
              <div className="inline-flex gap-1.5">
                <button type="button" onClick={() => openEdit(wh)} aria-label={`Edit ${wh.name}`} className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (wh.isPrimaryHub) {
                      pushToast({ type: 'warning', title: 'Cannot delete primary sorting hub' });
                      return;
                    }
                    commit({ ...store, warehouses: store.warehouses.filter((x) => x.id !== wh.id) });
                    pushToast({ type: 'info', title: `${wh.name} removed` });
                  }}
                  aria-label={`Delete ${wh.name}`}
                  className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Warehouse — ${editing.name}` : 'Create Warehouse / Hub'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Warehouse name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Hub code</span>
              <input type="text" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone</span>
              <select value={zone} onChange={(e) => setZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {store.zones.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Manager</span>
              <input type="text" value={manager} onChange={(e) => setManager(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Capacity (parcels)</span>
              <input type="number" min={100} value={capacity} onChange={(e) => setCapacity(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Address</span>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Hours</span>
              <input type="text" value={hours} onChange={(e) => setHours(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Phone</span>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#001036] pt-4 cursor-pointer">
              <input type="checkbox" checked={isPrimaryHub} onChange={(e) => setIsPrimaryHub(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Set as Primary Sorting Hub
            </label>
          </div>
          <BahrainMapPicker
            zones={store.zones}
            pin={{ x: coords.x, y: coords.y, label: name || 'Hub' }}
            onMapClick={setCoords}
            heightClass="h-[220px]"
          />
          <div className="pt-1 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Warehouse</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
