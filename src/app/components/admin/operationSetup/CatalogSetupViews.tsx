import { useState } from 'react';
import {
  Bike,
  Car,
  Clock,
  Edit2,
  PackageCheck,
  Plus,
  Radar,
  Trash2,
  Truck,
} from 'lucide-react';
import {
  loadOperationSetupStore,
  saveOperationSetupStore,
  type DeliveryMethodConfig,
  type DynamicRadiusZoneRule,
  type ServiceConfig,
  type VehicleTypeConfig,
  type ZoneConfig,
} from '../../../data/operationSetupStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
  onOpenDispatching?: () => void;
}

export function DynamicRadiusModal({
  open,
  onClose,
  vehicle,
  zones,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  vehicle: VehicleTypeConfig | null;
  zones: ZoneConfig[];
  onSave: (vehicleId: string, rules: DynamicRadiusZoneRule[]) => void;
}) {
  const { pushToast } = useToast();
  const [rules, setRules] = useState<DynamicRadiusZoneRule[]>(vehicle?.dynamicRadiusRules ?? []);
  const [zoneId, setZoneId] = useState(zones[0]?.id ?? '');
  const [baseMeters, setBaseMeters] = useState('2500');
  const [stepMeters, setStepMeters] = useState('1000');
  const [maxMeters, setMaxMeters] = useState('8000');

  if (!vehicle) return null;

  const handleAddRule = () => {
    const zone = zones.find((z) => z.id === zoneId);
    const base = Number(baseMeters);
    const step = Number(stepMeters);
    const max = Number(maxMeters);
    if (!zone || base <= 0 || step <= 0 || max < base) {
      pushToast({
        type: 'warning',
        title: 'Invalid radius progression',
        description: 'Base and step must be above 0, and max must be >= base.',
      });
      return;
    }
    const nextRule: DynamicRadiusZoneRule = {
      id: `dr-${Date.now()}`,
      zoneId: zone.id,
      zoneName: zone.name,
      baseMeters: base,
      stepMeters: step,
      maxMeters: max,
    };
    setRules((prev) => [...prev.filter((r) => r.zoneId !== zone.id), nextRule]);
  };

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title={`Dynamic Radius — ${vehicle.name}`}
      description="Expanding search radius (base → step → max meters) overrides the static radius per zone."
      size="md"
    >
      <div className="space-y-4">
        <div className="rounded-lg border border-[#dce3ef] bg-[#f8fafd] p-3 space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
            Add zone rule
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <select
              aria-label="Select zone"
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="h-9 px-2 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={500}
              step={500}
              value={baseMeters}
              onChange={(e) => setBaseMeters(e.target.value)}
              placeholder="Base (m)"
              aria-label="Base meters"
              className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs tabular-nums"
            />
            <input
              type="number"
              min={100}
              step={250}
              value={stepMeters}
              onChange={(e) => setStepMeters(e.target.value)}
              placeholder="Step (m)"
              aria-label="Step meters"
              className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs tabular-nums"
            />
            <input
              type="number"
              min={500}
              step={500}
              value={maxMeters}
              onChange={(e) => setMaxMeters(e.target.value)}
              placeholder="Max (m)"
              aria-label="Max meters"
              className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs tabular-nums"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleAddRule}
              className="h-8 px-3 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Rule
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {rules.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs"
            >
              <div>
                <p className="font-semibold text-[#001036]">{r.zoneName}</p>
                <p className="text-[11px] text-[#52658a] font-mono tabular-nums">
                  {r.baseMeters.toLocaleString()}m → +{r.stepMeters.toLocaleString()}m → {r.maxMeters.toLocaleString()}m
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRules((prev) => prev.filter((item) => item.id !== r.id))}
                aria-label={`Remove ${r.zoneName} rule`}
                className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {rules.length === 0 && (
            <p className="text-center text-xs text-[#647494] py-4 border border-dashed border-[#c8d4e6] rounded-lg">
              No dynamic rules configured. Dispatching uses static radius ({vehicle.searchRadiusMeters.toLocaleString()} m).
            </p>
          )}
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(vehicle.id, rules);
              onClose();
            }}
            className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
          >
            Save Rules
          </button>
        </div>
      </div>
    </AppModal>
  );
}

/* =========================================================================
 * 1. SERVICES VIEW
 * ========================================================================= */
export function ServicesView({ language, onBackHome, onOpenDispatching }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceConfig | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [threshold, setThreshold] = useState('0');
  const [priority, setPriority] = useState('50');
  const [sla, setSla] = useState('60');
  const [allowScheduled, setAllowScheduled] = useState(true);

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const openEdit = (srv: ServiceConfig | null) => {
    setEditing(srv);
    setName(srv?.name ?? '');
    setDescription(srv?.description ?? '');
    setThreshold(String(srv?.dispatchThresholdMin ?? 0));
    setPriority(String(srv?.priorityLevel ?? 50));
    setSla(String(srv?.slaMinutes ?? 60));
    setAllowScheduled(srv?.allowScheduled ?? true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: ServiceConfig = {
      id: editing?.id ?? `srv-${Date.now()}`,
      name: name.trim(),
      description: description.trim() || 'Delivery service tier',
      dispatchThresholdMin: Math.max(0, Number(threshold) || 0),
      priorityLevel: Math.min(100, Math.max(0, Number(priority) || 0)),
      slaMinutes: Math.max(15, Number(sla) || 60),
      allowScheduled,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      services: editing
        ? store.services.map((s) => (s.id === editing.id ? rec : s))
        : [...store.services, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? `Service "${rec.name}" updated` : `Service "${rec.name}" created`,
      description: 'Synced automatically with Dispatching scheduled order timing.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'الخدمات' : 'Services'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Services']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        extraActions={
          onOpenDispatching && (
            <button
              type="button"
              onClick={onOpenDispatching}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] cursor-pointer whitespace-nowrap"
            >
              <Radar className="w-3.5 h-3.5 text-[#52658a]" />
              Tune in Dispatching
            </button>
          )
        }
        primaryAction={{ label: isAr ? 'خدمة جديدة' : 'New Service', onClick: () => openEdit(null) }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {store.services.map((srv) => (
          <div key={srv.id} className="rounded-xl bg-white border border-[#dce3ef] p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="app-display text-base font-bold text-[#001036]">{srv.name}</h2>
                <p className="text-xs text-[#52658a] mt-0.5">{srv.description}</p>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={srv.active}
                  onChange={() =>
                    commit({
                      ...store,
                      services: store.services.map((s) =>
                        s.id === srv.id ? { ...s, active: !s.active } : s,
                      ),
                    })
                  }
                  className="w-4 h-4 accent-[#001036]"
                />
                {srv.active ? 'Active' : 'Off'}
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#eef2f9] text-[11px]">
              <div className="rounded-lg bg-[#f8fafd] px-2.5 py-2">
                <p className="text-[#647494]">Dispatch Lead</p>
                <p className="font-bold text-[#001036] tabular-nums">{srv.dispatchThresholdMin} min</p>
              </div>
              <div className="rounded-lg bg-[#f8fafd] px-2.5 py-2">
                <p className="text-[#647494]">Priority</p>
                <p className="font-bold text-[#001036] tabular-nums">{srv.priorityLevel} / 100</p>
              </div>
              <div className="rounded-lg bg-[#f8fafd] px-2.5 py-2">
                <p className="text-[#647494]">Target SLA</p>
                <p className="font-bold text-[#001036] tabular-nums">{srv.slaMinutes} min</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-medium text-[#52658a]">
                Scheduled windows: <strong>{srv.allowScheduled ? 'Allowed' : 'ASAP only'}</strong>
              </span>
              <div className="inline-flex gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(srv)}
                  aria-label={`Edit ${srv.name}`}
                  className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (store.services.length <= 1) {
                      pushToast({ type: 'warning', title: 'At least one service is required' });
                      return;
                    }
                    commit({ ...store, services: store.services.filter((s) => s.id !== srv.id) });
                    pushToast({ type: 'info', title: `Service "${srv.name}" removed` });
                  }}
                  aria-label={`Delete ${srv.name}`}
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
        title={editing ? `Edit Service — ${editing.name}` : 'Create Delivery Service'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service name *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Cold-Chain Express"
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Description</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Dispatch lead (min)</span>
              <input
                type="number"
                min={0}
                value={threshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Priority (0–100)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Target SLA (min)</span>
              <input
                type="number"
                min={15}
                value={sla}
                onChange={(e) => setSla(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
              />
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#001036] cursor-pointer">
            <input
              type="checkbox"
              checked={allowScheduled}
              onChange={(e) => setAllowScheduled(e.target.checked)}
              className="w-4 h-4 accent-[#001036]"
            />
            Allow scheduled pickup windows
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Save Service
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. DELIVERY METHODS VIEW
 * ========================================================================= */
export function DeliveryMethodsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryMethodConfig | null>(null);
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'Address' | 'Service Point'>('Address');
  const [serviceTimeMin, setServiceTimeMin] = useState('6');
  const [description, setDescription] = useState('');
  const [codEnabled, setCodEnabled] = useState(true);
  const [popRequired, setPopRequired] = useState(true);
  const [podRequired, setPodRequired] = useState(true);
  const [schedulingEnabled, setSchedulingEnabled] = useState(true);

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const openEdit = (dm: DeliveryMethodConfig | null) => {
    setEditing(dm);
    setName(dm?.name ?? '');
    setMode(dm?.mode ?? 'Address');
    setServiceTimeMin(String(dm?.serviceTimeMin ?? 6));
    setDescription(dm?.description ?? '');
    setCodEnabled(dm?.codEnabled ?? true);
    setPopRequired(dm?.popRequired ?? true);
    setPodRequired(dm?.podRequired ?? true);
    setSchedulingEnabled(dm?.schedulingEnabled ?? true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: DeliveryMethodConfig = {
      id: editing?.id ?? `dm-${Date.now()}`,
      name: name.trim(),
      mode,
      serviceTimeMin: Math.max(1, Number(serviceTimeMin) || 5),
      codEnabled,
      popRequired,
      podRequired,
      schedulingEnabled,
      description: description.trim() || 'Configured delivery workflow',
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      deliveryMethods: editing
        ? store.deliveryMethods.map((m) => (m.id === editing.id ? rec : m))
        : [...store.deliveryMethods, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? 'Delivery method updated' : 'Delivery method created',
    });
  };

  const flagPill = (label: string, on: boolean) => (
    <span
      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
        on ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500 line-through'
      }`}
    >
      {label}
    </span>
  );

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'طرق التوصيل' : 'Delivery methods'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Delivery methods']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'طريقة جديدة' : 'New Method', onClick: () => openEdit(null) }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {store.deliveryMethods.map((dm) => (
          <div key={dm.id} className="rounded-xl bg-white border border-[#dce3ef] p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                  <PackageCheck className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="app-display text-sm font-bold text-[#001036] truncate">{dm.name}</h2>
                  <p className="text-[11px] text-[#52658a]">{dm.mode}</p>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={dm.active}
                  onChange={() =>
                    commit({
                      ...store,
                      deliveryMethods: store.deliveryMethods.map((m) =>
                        m.id === dm.id ? { ...m, active: !m.active } : m,
                      ),
                    })
                  }
                  className="w-3.5 h-3.5 accent-[#001036]"
                />
                {dm.active ? 'On' : 'Off'}
              </label>
            </div>

            <p className="text-xs text-[#475569] leading-relaxed">{dm.description}</p>

            <div className="flex flex-wrap gap-1.5">
              {flagPill('COD', dm.codEnabled)}
              {flagPill('POP', dm.popRequired)}
              {flagPill('POD', dm.podRequired)}
              {flagPill('Scheduling', dm.schedulingEnabled)}
            </div>

            <div className="mt-auto pt-3 border-t border-[#eef2f9] flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-[#52658a] tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {dm.serviceTimeMin} min stop time
              </span>
              <div className="inline-flex gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(dm)}
                  aria-label={`Edit ${dm.name}`}
                  className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (store.deliveryMethods.length <= 1) {
                      pushToast({ type: 'warning', title: 'Keep at least one delivery method' });
                      return;
                    }
                    commit({
                      ...store,
                      deliveryMethods: store.deliveryMethods.filter((m) => m.id !== dm.id),
                    });
                    pushToast({ type: 'info', title: `"${dm.name}" removed` });
                  }}
                  aria-label={`Delete ${dm.name}`}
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
        title={editing ? `Edit Method — ${editing.name}` : 'Create Delivery Method'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Method name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Mode</span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as 'Address' | 'Service Point')}
                className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs"
              >
                <option value="Address">Address</option>
                <option value="Service Point">Service Point</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Estimated service time per stop (min)</span>
            <input
              type="number"
              min={1}
              value={serviceTimeMin}
              onChange={(e) => setServiceTimeMin(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Description</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {[
              { label: 'Allow Cash on Delivery (COD)', checked: codEnabled, set: setCodEnabled },
              { label: 'Require Proof of Pickup (POP)', checked: popRequired, set: setPopRequired },
              { label: 'Require Proof of Delivery (POD)', checked: podRequired, set: setPodRequired },
              { label: 'Enable Scheduling', checked: schedulingEnabled, set: setSchedulingEnabled },
            ].map((opt) => (
              <label key={opt.label} className="flex items-center gap-2 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs text-[#001036] cursor-pointer">
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.set(e.target.checked)}
                  className="w-4 h-4 accent-[#001036]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Save Method
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. VEHICLE TYPES VIEW
 * ========================================================================= */
function renderVehicleIcon(name: string) {
  if (name === 'Bike' || name === 'Cargo Bike') return <Bike className="w-4 h-4" />;
  if (name === 'Car') return <Car className="w-4 h-4" />;
  return <Truck className="w-4 h-4" />;
}

export function VehicleTypesView({ language, onBackHome, onOpenDispatching }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VehicleTypeConfig | null>(null);
  const [dynTarget, setDynTarget] = useState<VehicleTypeConfig | null>(null);

  const [name, setName] = useState('');
  const [radius, setRadius] = useState('6000');
  const [maxWeight, setMaxWeight] = useState('25');
  const [maxVolume, setMaxVolume] = useState('60');
  const [codAllowed, setCodAllowed] = useState(true);
  const [visibleToCustomers, setVisibleToCustomers] = useState(true);

  const commit = (next: typeof store) => {
    setStore(next);
    saveOperationSetupStore(next);
  };

  const openEdit = (v: VehicleTypeConfig | null) => {
    setEditing(v);
    setName(v?.name ?? '');
    setRadius(String(v?.searchRadiusMeters ?? 6000));
    setMaxWeight(String(v?.maxWeightKg ?? 25));
    setMaxVolume(String(v?.maxVolumeLiters ?? 60));
    setCodAllowed(v?.codAllowed ?? true);
    setVisibleToCustomers(v?.visibleToCustomers ?? true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: VehicleTypeConfig = {
      id: editing?.id ?? `vt-${Date.now()}`,
      name: name.trim(),
      searchRadiusMeters: Math.max(500, Number(radius) || 5000),
      dynamicRadiusRules: editing?.dynamicRadiusRules ?? [],
      maxWeightKg: Math.max(1, Number(maxWeight) || 15),
      maxVolumeLiters: Math.max(1, Number(maxVolume) || 40),
      codAllowed,
      visibleToCustomers,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      vehicleTypes: editing
        ? store.vehicleTypes.map((v) => (v.id === editing.id ? rec : v))
        : [...store.vehicleTypes, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: editing ? `${rec.name} updated` : `${rec.name} added`,
      description: 'Search radius synced with Dispatching engine.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أنواع المركبات' : 'Vehicle Types'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Vehicle Types']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        extraActions={
          onOpenDispatching && (
            <button
              type="button"
              onClick={onOpenDispatching}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] cursor-pointer whitespace-nowrap"
            >
              <Radar className="w-3.5 h-3.5 text-[#52658a]" />
              Configure in Dispatching
            </button>
          )
        }
        primaryAction={{ label: isAr ? 'مركبة جديدة' : 'New Vehicle Type', onClick: () => openEdit(null) }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Vehicle</th>
                <th className="px-4 py-3 text-end">Static Radius</th>
                <th className="px-4 py-3 text-start">Dynamic Radius</th>
                <th className="px-4 py-3 text-end">Capacity</th>
                <th className="px-4 py-3 text-start">Options</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.vehicleTypes.map((v) => (
                <tr key={v.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                        {renderVehicleIcon(v.name)}
                      </span>
                      <span className="font-semibold text-[#001036]">{v.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end font-mono font-semibold tabular-nums text-[#001036]">
                    {v.searchRadiusMeters.toLocaleString()} m
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setDynTarget(v)}
                      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-[#f4f7fc] hover:bg-[#e8effa] text-[11px] font-semibold text-[#001036] cursor-pointer"
                    >
                      <Radar className="w-3 h-3 text-[#0066ff]" />
                      Dynamic Radius
                      <span className="px-1.5 py-0.2 rounded-full bg-[#0066ff] text-white text-[10px] tabular-nums">
                        {v.dynamicRadiusRules.length}
                      </span>
                    </button>
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums text-[#475569]">
                    {v.maxWeightKg} kg · {v.maxVolumeLiters} L
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${v.codAllowed ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {v.codAllowed ? 'COD' : 'No COD'}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10.5px] font-semibold ${v.visibleToCustomers ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                        {v.visibleToCustomers ? 'Public' : 'Internal'}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={v.active}
                        onChange={() =>
                          commit({
                            ...store,
                            vehicleTypes: store.vehicleTypes.map((item) =>
                              item.id === v.id ? { ...item, active: !item.active } : item,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {v.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(v)}
                        aria-label={`Edit ${v.name}`}
                        className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (store.vehicleTypes.length <= 1) {
                            pushToast({ type: 'warning', title: 'At least one vehicle type is required' });
                            return;
                          }
                          commit({
                            ...store,
                            vehicleTypes: store.vehicleTypes.filter((item) => item.id !== v.id),
                          });
                          pushToast({ type: 'info', title: `${v.name} deleted` });
                        }}
                        aria-label={`Delete ${v.name}`}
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

      <DynamicRadiusModal
        key={dynTarget?.id ?? 'closed'}
        open={Boolean(dynTarget)}
        onClose={() => setDynTarget(null)}
        vehicle={dynTarget}
        zones={store.zones}
        onSave={(vehicleId, rules) => {
          commit({
            ...store,
            vehicleTypes: store.vehicleTypes.map((v) =>
              v.id === vehicleId ? { ...v, dynamicRadiusRules: rules } : v,
            ),
          });
          pushToast({ type: 'success', title: 'Dynamic radius rules saved' });
        }}
      />

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Vehicle — ${editing.name}` : 'Create Vehicle Type'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle name *</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Refrigerated Van"
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Search radius (m)</span>
              <input
                type="number"
                min={500}
                step={500}
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Max weight (kg)</span>
              <input
                type="number"
                min={1}
                value={maxWeight}
                onChange={(e) => setMaxWeight(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Max volume (L)</span>
              <input
                type="number"
                min={1}
                value={maxVolume}
                onChange={(e) => setMaxVolume(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
              <input type="checkbox" checked={codAllowed} onChange={(e) => setCodAllowed(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Allow Cash on Delivery (COD)
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
              <input type="checkbox" checked={visibleToCustomers} onChange={(e) => setVisibleToCustomers(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Visible in customer checkout
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Save Vehicle
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
