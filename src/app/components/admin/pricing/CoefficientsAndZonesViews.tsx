import { useMemo, useState } from 'react';
import { Edit2, Trash2, TrendingUp } from 'lucide-react';
import { formatBHD } from '../../../data/mockOperations';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import {
  loadPricingStore,
  savePricingStore,
  type CoefficientCategory,
  type PricingCoefficient,
  type PricingZonePolygon,
} from '../../../data/pricingStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';
import { BahrainMapPicker } from '../operationSetup/BahrainMapPicker';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. COEFFICIENTS (SURGE & ADJUSTMENTS) VIEW
 * ========================================================================= */
const CATEGORIES: CoefficientCategory[] = ['Peak Hours', 'Weekday', 'Holiday', 'Distance'];
const CATEGORY_STYLES: Record<CoefficientCategory, string> = {
  'Peak Hours': 'bg-amber-50 text-amber-800',
  Weekday: 'bg-blue-50 text-blue-700',
  Holiday: 'bg-purple-50 text-purple-700',
  Distance: 'bg-emerald-50 text-emerald-700',
};

export function CoefficientsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const [catFilter, setCatFilter] = useState<'All' | CoefficientCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PricingCoefficient | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<CoefficientCategory>('Peak Hours');
  const [mode, setMode] = useState<'multiplier' | 'flat'>('multiplier');
  const [value, setValue] = useState('1.25');
  const [windowLabel, setWindowLabel] = useState('');
  const [priority, setPriority] = useState('1');
  const [applyToServices, setApplyToServices] = useState('All');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const filtered = useMemo(
    () =>
      store.coefficients
        .filter((c) => catFilter === 'All' || c.category === catFilter)
        .sort((a, b) => a.priority - b.priority),
    [store.coefficients, catFilter],
  );

  const openEdit = (c: PricingCoefficient | null) => {
    setEditing(c);
    setName(c?.name ?? '');
    setCategory(c?.category ?? 'Peak Hours');
    setMode(c?.mode ?? 'multiplier');
    setValue(String(c?.value ?? 1.25));
    setWindowLabel(c?.windowLabel ?? '');
    setPriority(String(c?.priority ?? store.coefficients.length + 1));
    setApplyToServices(c?.applyToServices ?? 'All');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: PricingCoefficient = {
      id: editing?.id ?? `cf-${Date.now()}`,
      name: name.trim(),
      category,
      mode,
      value: Math.max(0, Number(value) || 0),
      windowLabel: windowLabel.trim() || 'Always active',
      priority: Math.max(1, Number(priority) || 1),
      applyToServices: applyToServices.trim() || 'All',
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      coefficients: editing
        ? store.coefficients.map((item) => (item.id === editing.id ? rec : item))
        : [...store.coefficients, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Coefficient updated' : 'Coefficient created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'معاملات التسعير' : 'Coefficients'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Coefficients']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'معامل جديد' : 'New Coefficient', onClick: () => openEdit(null) }}
      />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <div className="inline-flex flex-wrap rounded-lg border border-[#dce3ef] bg-white p-0.5">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                catFilter === cat ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a] hover:text-[#001036]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Priority</th>
                <th className="px-4 py-3 text-start">Rule Name</th>
                <th className="px-4 py-3 text-start">Category</th>
                <th className="px-4 py-3 text-end">Adjustment</th>
                <th className="px-4 py-3 text-start">Condition Window</th>
                <th className="px-4 py-3 text-start">Services</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 font-mono font-bold text-[#52658a] tabular-nums">#{c.priority}</td>
                  <td className="px-4 py-3 font-semibold text-[#001036]">
                    <span className="inline-flex items-center gap-2">
                      <TrendingUp className="w-3.5 h-3.5 text-[#0066ff] shrink-0" />
                      {c.name}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${CATEGORY_STYLES[c.category]}`}>
                      {c.category}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end font-mono font-bold tabular-nums text-[#001036]">
                    {c.mode === 'multiplier' ? `${c.value.toFixed(2)}×` : `+${formatBHD(c.value)}`}
                  </td>
                  <td className="px-4 py-3 text-[#475569]">{c.windowLabel}</td>
                  <td className="px-4 py-3 text-[#52658a]">{c.applyToServices}</td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={c.active}
                        onChange={() =>
                          commit({
                            ...store,
                            coefficients: store.coefficients.map((item) =>
                              item.id === c.id ? { ...item, active: !item.active } : item,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {c.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(c)} aria-label={`Edit ${c.name}`} className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          commit({ ...store, coefficients: store.coefficients.filter((item) => item.id !== c.id) });
                          pushToast({ type: 'info', title: `"${c.name}" deleted` });
                        }}
                        aria-label={`Delete ${c.name}`}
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
                  <td colSpan={8} className="px-4 py-10 text-center text-xs text-[#647494]">
                    No coefficients in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Coefficient — ${editing.name}` : 'Create Coefficient Rule'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Rule name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Rain Surge" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as CoefficientCategory)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Mode</span>
              <select value={mode} onChange={(e) => setMode(e.target.value as 'multiplier' | 'flat')} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="multiplier">Multiplier (×)</option>
                <option value="flat">Flat (+BHD)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Value</span>
              <input type="number" step="0.01" min="0" value={value} onChange={(e) => setValue(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Priority</span>
              <input type="number" min="1" value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Condition / Window</span>
              <input type="text" value={windowLabel} onChange={(e) => setWindowLabel(e.target.value)} placeholder="e.g., 17:00 – 20:00" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Applies to services</span>
              <input type="text" value={applyToServices} onChange={(e) => setApplyToServices(e.target.value)} placeholder="All" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Coefficient</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. PRICING ZONES VIEW (Separate from Operational Zones)
 * ========================================================================= */
const PZ_COLORS = ['#001036', '#6366f1', '#f59e0b', '#10b981', '#ec4899', '#0066ff'];

export function PricingZonesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const opsZones = loadOperationSetupStore().zones;
  const [showOpsOverlay, setShowOpsOverlay] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(store.pricingZones[0]?.id ?? null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PricingZonePolygon | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [multiplier, setMultiplier] = useState('1.10');
  const [flatSurcharge, setFlatSurcharge] = useState('0.300');
  const [radius, setRadius] = useState(58);
  const [color, setColor] = useState('#6366f1');
  const [center, setCenter] = useState({ x: 460, y: 260 });
  const [notes, setNotes] = useState('');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const openEdit = (pz: PricingZonePolygon | null) => {
    setEditing(pz);
    setName(pz?.name ?? '');
    setCode(pz?.code ?? '');
    setMultiplier((pz?.multiplier ?? 1.1).toFixed(2));
    setFlatSurcharge((pz?.flatSurcharge ?? 0.3).toFixed(3));
    setRadius(pz?.radius ?? 58);
    setColor(pz?.color ?? '#6366f1');
    setCenter(pz ? { x: pz.centerX, y: pz.centerY } : { x: 460, y: 260 });
    setNotes(pz?.notes ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: PricingZonePolygon = {
      id: editing?.id ?? `pz-${Date.now()}`,
      name: name.trim(),
      code: (code.trim() || name.trim().slice(0, 3)).toUpperCase(),
      centerX: center.x,
      centerY: center.y,
      radius,
      color,
      multiplier: Math.max(0.5, Number(multiplier) || 1),
      flatSurcharge: Math.max(0, Number(flatSurcharge) || 0),
      active: editing?.active ?? true,
      notes: notes.trim(),
    };
    commit({
      ...store,
      pricingZones: editing
        ? store.pricingZones.map((p) => (p.id === editing.id ? rec : p))
        : [...store.pricingZones, rec],
    });
    setSelectedId(rec.id);
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Pricing zone updated' : 'Pricing zone created' });
  };

  const mapZones = [
    ...(showOpsOverlay
      ? opsZones.map((z) => ({ ...z, color: '#94a3b8' }))
      : []),
    ...store.pricingZones.map((p) => ({
      id: p.id,
      name: p.name,
      code: p.code,
      centerX: p.centerX,
      centerY: p.centerY,
      radius: p.radius,
      radiusKm: Number((p.radius * 0.12).toFixed(1)),
      color: p.color,
      active: p.active,
    })),
  ];

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'مناطق التسعير' : 'Pricing Zones'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Zones']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        extraActions={
          <label className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] cursor-pointer">
            <input
              type="checkbox"
              checked={showOpsOverlay}
              onChange={(e) => setShowOpsOverlay(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#001036]"
            />
            Compare Ops Zones
          </label>
        }
        primaryAction={{ label: isAr ? 'منطقة تسعير جديدة' : 'New Pricing Zone', onClick: () => openEdit(null) }}
      />

      <BahrainMapPicker
        zones={mapZones}
        selectedZoneId={selectedId}
        onSelectZone={(id) => {
          if (store.pricingZones.some((p) => p.id === id)) setSelectedId(id);
        }}
        heightClass="h-[340px]"
        ariaLabel="Pricing zones polygon map"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {store.pricingZones.map((pz) => (
          <div
            key={pz.id}
            onClick={() => setSelectedId(pz.id)}
            className={`rounded-xl bg-white border p-4 space-y-2.5 cursor-pointer ${
              selectedId === pz.id ? 'border-[#001036] ring-1 ring-[#001036]' : 'border-[#dce3ef]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: pz.color }} />
                <p className="text-xs font-bold text-[#001036] truncate">{pz.name}</p>
              </div>
              <span className="font-mono text-[10px] text-[#647494]">{pz.code}</span>
            </div>
            <div className="flex items-center justify-between text-xs pt-1 tabular-nums">
              <span className="font-mono font-bold text-[#001036]">{pz.multiplier.toFixed(2)}×</span>
              <span className="text-[#475569]">+{formatBHD(pz.flatSurcharge)}</span>
            </div>
            {pz.notes && <p className="text-[11px] text-[#647494]">{pz.notes}</p>}
            <div className="pt-2 border-t border-[#eef2f9] flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => openEdit(pz)} aria-label={`Edit ${pz.name}`} className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const remaining = store.pricingZones.filter((x) => x.id !== pz.id);
                  commit({ ...store, pricingZones: remaining });
                  if (selectedId === pz.id) {
                    setSelectedId(remaining[0]?.id ?? null);
                  }
                  pushToast({ type: 'info', title: `${pz.name} removed` });
                }}
                aria-label={`Delete ${pz.name}`}
                className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Pricing Zone — ${editing.name}` : 'Create Pricing Zone'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Zone name *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Code</span>
              <input type="text" maxLength={5} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Multiplier (×)</span>
              <input type="number" step="0.05" min="0.5" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Flat surcharge (BHD)</span>
              <input type="number" step="0.001" min="0" value={flatSurcharge} onChange={(e) => setFlatSurcharge(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Notes</span>
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          </div>
          <BahrainMapPicker
            zones={mapZones.filter((z) => z.id !== editing?.id)}
            pin={{ x: center.x, y: center.y, label: name || 'Tariff Zone', radius, color }}
            onMapClick={setCenter}
            heightClass="h-[240px]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] flex justify-between mb-1">
                <span>Polygon radius</span>
                <span className="font-mono tabular-nums">{(radius * 0.12).toFixed(1)} km</span>
              </span>
              <input type="range" min={25} max={130} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-[#001036]" />
            </label>
            <div className="flex flex-wrap gap-2">
              {PZ_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full cursor-pointer border-2 ${color === c ? 'border-[#7bfa00] ring-2 ring-[#001036]' : 'border-white shadow-xs'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="pt-1 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Pricing Zone</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
