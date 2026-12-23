import { useState } from 'react';
import { Bike, Car, Edit2, Plus, Truck } from 'lucide-react';
import { formatBHD } from '../../../data/mockOperations';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import {
  computeLiveQuote,
  loadPricingStore,
  savePricingStore,
  type ServicePricingRule,
  type VehiclePricingRule,
} from '../../../data/pricingStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. PRICING SERVICES VIEW
 * ========================================================================= */
export function PricingServicesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const opsServices = loadOperationSetupStore().services;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServicePricingRule | null>(null);

  const [service, setService] = useState('');
  const [baseFare, setBaseFare] = useState('1.500');
  const [perKmRate, setPerKmRate] = useState('0.180');
  const [minFare, setMinFare] = useState('1.800');
  const [extraStopFee, setExtraStopFee] = useState('0.750');
  const [cancellationFee, setCancellationFee] = useState('0.600');
  const [vatPercent, setVatPercent] = useState('10');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const openEdit = (rule: ServicePricingRule | null) => {
    setEditing(rule);
    setService(rule?.service ?? opsServices.find((s) => !store.serviceRates.some((r) => r.service === s.name))?.name ?? '');
    setBaseFare((rule?.baseFare ?? 1.5).toFixed(3));
    setPerKmRate((rule?.perKmRate ?? 0.18).toFixed(3));
    setMinFare((rule?.minFare ?? 1.8).toFixed(3));
    setExtraStopFee((rule?.extraStopFee ?? 0.75).toFixed(3));
    setCancellationFee((rule?.cancellationFee ?? 0.6).toFixed(3));
    setVatPercent(String(rule?.vatPercent ?? 10));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service.trim()) return;
    const rec: ServicePricingRule = {
      id: editing?.id ?? `ps-${Date.now()}`,
      service: service.trim(),
      baseFare: Math.max(0, Number(baseFare) || 0),
      perKmRate: Math.max(0, Number(perKmRate) || 0),
      minFare: Math.max(0, Number(minFare) || 0),
      extraStopFee: Math.max(0, Number(extraStopFee) || 0),
      cancellationFee: Math.max(0, Number(cancellationFee) || 0),
      vatPercent: Math.max(0, Number(vatPercent) || 0),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      serviceRates: editing
        ? store.serviceRates.map((r) => (r.id === editing.id ? rec : r))
        : [...store.serviceRates, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: `Tariff saved for ${rec.service}`,
      description: `Base ${formatBHD(rec.baseFare)} · ${formatBHD(rec.perKmRate)}/km`,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أسعار الخدمات' : 'Services Pricing'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Services']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'تعريفة جديدة' : 'Add Service Tariff', onClick: () => openEdit(null) }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {store.serviceRates.map((r) => {
          const sampleQuote = computeLiveQuote({
            service: r.service,
            vehicle: 'Bike',
            distanceKm: 8,
            stopCount: 1,
            store,
          });
          return (
            <div key={r.id} className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="app-display text-base font-bold text-[#001036]">{r.service}</h2>
                  <p className="text-xs text-[#52658a]">VAT {r.vatPercent}% applied at checkout</p>
                </div>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={r.active}
                    onChange={() =>
                      commit({
                        ...store,
                        serviceRates: store.serviceRates.map((item) =>
                          item.id === r.id ? { ...item, active: !item.active } : item,
                        ),
                      })
                    }
                    className="w-4 h-4 accent-[#001036]"
                  />
                  {r.active ? 'Active' : 'Off'}
                </label>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg bg-[#f8fafd] border border-[#eef2f9] px-3 py-2">
                  <p className="text-[10.5px] text-[#647494]">Base Fare</p>
                  <p className="font-bold tabular-nums text-[#001036]">{formatBHD(r.baseFare)}</p>
                </div>
                <div className="rounded-lg bg-[#f8fafd] border border-[#eef2f9] px-3 py-2">
                  <p className="text-[10.5px] text-[#647494]">Per km</p>
                  <p className="font-bold tabular-nums text-[#001036]">{formatBHD(r.perKmRate)}</p>
                </div>
                <div className="rounded-lg bg-[#f8fafd] border border-[#eef2f9] px-3 py-2">
                  <p className="text-[10.5px] text-[#647494]">Min Fare</p>
                  <p className="font-bold tabular-nums text-[#001036]">{formatBHD(r.minFare)}</p>
                </div>
                <div className="rounded-lg bg-[#f8fafd] border border-[#eef2f9] px-3 py-2">
                  <p className="text-[10.5px] text-[#647494]">Extra Stop</p>
                  <p className="font-bold tabular-nums text-[#001036]">{formatBHD(r.extraStopFee)}</p>
                </div>
                <div className="rounded-lg bg-[#f8fafd] border border-[#eef2f9] px-3 py-2">
                  <p className="text-[10.5px] text-[#647494]">Cancel Fee</p>
                  <p className="font-bold tabular-nums text-[#001036]">{formatBHD(r.cancellationFee)}</p>
                </div>
                <div className="rounded-lg bg-[#001036] px-3 py-2">
                  <p className="text-[10px] text-white/75">8 km Bike Est.</p>
                  <p className="font-bold tabular-nums text-[#7bfa00]">{formatBHD(sampleQuote.total)}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-[#eef2f9] flex justify-end">
                <button
                  type="button"
                  onClick={() => openEdit(r)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  Edit Tariff
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Tariff — ${editing.service}` : 'Add Service Tariff'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service *</span>
            <input
              type="text"
              required
              list="ops-services-list"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g., Cold-Chain Express"
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
            <datalist id="ops-services-list">
              {opsServices.map((s) => <option key={s.id} value={s.name} />)}
            </datalist>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Base fare (BHD)</span>
              <input type="number" step="0.001" min={0} value={baseFare} onChange={(e) => setBaseFare(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Per km (BHD)</span>
              <input type="number" step="0.001" min={0} value={perKmRate} onChange={(e) => setPerKmRate(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Min fare (BHD)</span>
              <input type="number" step="0.001" min={0} value={minFare} onChange={(e) => setMinFare(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Extra stop (BHD)</span>
              <input type="number" step="0.001" min={0} value={extraStopFee} onChange={(e) => setExtraStopFee(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Cancel fee (BHD)</span>
              <input type="number" step="0.001" min={0} value={cancellationFee} onChange={(e) => setCancellationFee(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">VAT (%)</span>
              <input type="number" step="0.5" min={0} value={vatPercent} onChange={(e) => setVatPercent(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Tariff</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. PRICING VEHICLES VIEW
 * ========================================================================= */
function vehicleIcon(name: string) {
  if (name === 'Bike' || name === 'Cargo Bike') return <Bike className="w-4 h-4" />;
  if (name === 'Car') return <Car className="w-4 h-4" />;
  return <Truck className="w-4 h-4" />;
}

export function PricingVehiclesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const opsVehicles = loadOperationSetupStore().vehicleTypes;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<VehiclePricingRule | null>(null);

  const [vehicle, setVehicle] = useState('');
  const [multiplier, setMultiplier] = useState('1.00');
  const [flatSurcharge, setFlatSurcharge] = useState('0.000');
  const [perKmOverride, setPerKmOverride] = useState('');
  const [freeWaitMinutes, setFreeWaitMinutes] = useState('5');
  const [waitFeePerMin, setWaitFeePerMin] = useState('0.050');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const openEdit = (v: VehiclePricingRule | null) => {
    setEditing(v);
    setVehicle(v?.vehicle ?? '');
    setMultiplier((v?.multiplier ?? 1).toFixed(2));
    setFlatSurcharge((v?.flatSurcharge ?? 0).toFixed(3));
    setPerKmOverride(v?.perKmOverride !== null && v?.perKmOverride !== undefined ? v.perKmOverride.toFixed(3) : '');
    setFreeWaitMinutes(String(v?.freeWaitMinutes ?? 5));
    setWaitFeePerMin((v?.waitFeePerMin ?? 0.05).toFixed(3));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicle.trim()) return;
    const rec: VehiclePricingRule = {
      id: editing?.id ?? `pv-${Date.now()}`,
      vehicle: vehicle.trim(),
      multiplier: Math.max(0.5, Number(multiplier) || 1),
      flatSurcharge: Math.max(0, Number(flatSurcharge) || 0),
      perKmOverride: perKmOverride.trim() === '' ? null : Math.max(0, Number(perKmOverride) || 0),
      freeWaitMinutes: Math.max(0, Number(freeWaitMinutes) || 0),
      waitFeePerMin: Math.max(0, Number(waitFeePerMin) || 0),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      vehicleRates: editing
        ? store.vehicleRates.map((item) => (item.id === editing.id ? rec : item))
        : [...store.vehicleRates, rec],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: `${rec.vehicle} pricing updated`,
      description: `${rec.multiplier.toFixed(2)}× multiplier · +${formatBHD(rec.flatSurcharge)}`,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'أسعار المركبات' : 'Vehicle Types Pricing'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Vehicle Types']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'إضافة مركبة' : 'Add Vehicle Rate', onClick: () => openEdit(null) }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Vehicle</th>
                <th className="px-4 py-3 text-end">Multiplier</th>
                <th className="px-4 py-3 text-end">Flat Surcharge</th>
                <th className="px-4 py-3 text-end">Per-km Override</th>
                <th className="px-4 py-3 text-end">Free Wait</th>
                <th className="px-4 py-3 text-end">Wait Fee/min</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.vehicleRates.map((v) => (
                <tr key={v.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                        {vehicleIcon(v.vehicle)}
                      </span>
                      <span className="font-semibold text-[#001036]">{v.vehicle}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end font-mono font-bold tabular-nums text-[#001036]">
                    {v.multiplier.toFixed(2)}×
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums font-medium">
                    {formatBHD(v.flatSurcharge)}
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums text-[#52658a]">
                    {v.perKmOverride !== null ? formatBHD(v.perKmOverride) : 'Use service rate'}
                  </td>
                  <td className="px-4 py-3 text-end tabular-nums">{v.freeWaitMinutes} min</td>
                  <td className="px-4 py-3 text-end tabular-nums">{formatBHD(v.waitFeePerMin)}</td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={v.active}
                        onChange={() =>
                          commit({
                            ...store,
                            vehicleRates: store.vehicleRates.map((item) =>
                              item.id === v.id ? { ...item, active: !item.active } : item,
                            ),
                          })
                        }
                        className="w-3.5 h-3.5 accent-[#001036]"
                      />
                      {v.active ? 'Active' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => openEdit(v)}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[11px] font-semibold text-[#001036] cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </button>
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
        title={editing ? `Edit Rate — ${editing.vehicle}` : 'Add Vehicle Rate'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle type *</span>
            <input
              type="text"
              required
              list="ops-vehicles-list"
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
            />
            <datalist id="ops-vehicles-list">
              {opsVehicles.map((v) => <option key={v.id} value={v.name} />)}
            </datalist>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Multiplier (×)</span>
              <input type="number" step="0.05" min="0.5" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Flat surcharge (BHD)</span>
              <input type="number" step="0.001" min="0" value={flatSurcharge} onChange={(e) => setFlatSurcharge(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Per-km override</span>
              <input type="number" step="0.001" min="0" placeholder="Optional" value={perKmOverride} onChange={(e) => setPerKmOverride(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Free wait (min)</span>
              <input type="number" min="0" value={freeWaitMinutes} onChange={(e) => setFreeWaitMinutes(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Wait fee/min (BHD)</span>
              <input type="number" step="0.001" min="0" value={waitFeePerMin} onChange={(e) => setWaitFeePerMin(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              Save Rate
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
