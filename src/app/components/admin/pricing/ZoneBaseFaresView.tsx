import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Edit2, Grid3X3, List, Trash2 } from 'lucide-react';
import { formatBHD } from '../../../data/mockOperations';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import { downloadCsv } from '../../../data/orderLifecycle';
import {
  computeLiveQuote,
  loadPricingStore,
  savePricingStore,
  type ZoneBaseFareRule,
} from '../../../data/pricingStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

export function ZoneBaseFaresView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPricingStore);
  const ops = loadOperationSetupStore();
  const zoneNames = ops.zones.map((z) => z.name);
  const serviceNames = store.serviceRates.map((s) => s.service);
  const vehicleNames = store.vehicleRates.map((v) => v.vehicle);

  const [viewMode, setViewMode] = useState<'table' | 'matrix'>('table');
  const [serviceFilter, setServiceFilter] = useState('All');
  const [vehicleFilter, setVehicleFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ZoneBaseFareRule | null>(null);
  const [originZone, setOriginZone] = useState(zoneNames[0] ?? 'Manama');
  const [destinationZone, setDestinationZone] = useState(zoneNames[1] ?? 'Seef District');
  const [service, setService] = useState(serviceNames[0] ?? 'On-Demand');
  const [vehicle, setVehicle] = useState(vehicleNames[0] ?? 'Bike');
  const [fixedFare, setFixedFare] = useState('2.200');

  // Live Quote Calculator state
  const [calcOpen, setCalcOpen] = useState(false);
  const [qOrigin, setQOrigin] = useState(zoneNames[0] ?? 'Manama');
  const [qDest, setQDest] = useState(zoneNames[1] ?? 'Seef District');
  const [qService, setQService] = useState(serviceNames[0] ?? 'On-Demand');
  const [qVehicle, setQVehicle] = useState(vehicleNames[0] ?? 'Bike');
  const [qDist, setQDist] = useState('9');
  const [qStops, setQStops] = useState('1');
  const [qCoeffIds, setQCoeffIds] = useState<string[]>([]);
  const [qPricingZoneId, setQPricingZoneId] = useState<string>('');

  const commit = (next: typeof store) => {
    setStore(next);
    savePricingStore(next);
  };

  const filtered = useMemo(
    () =>
      store.zoneBaseFares.filter((z) => {
        if (serviceFilter !== 'All' && z.service !== serviceFilter) return false;
        if (vehicleFilter !== 'All' && z.vehicle !== vehicleFilter) return false;
        return true;
      }),
    [store.zoneBaseFares, serviceFilter, vehicleFilter],
  );

  const matrixZones = useMemo(() => {
    const set = new Set<string>();
    filtered.forEach((r) => {
      set.add(r.originZone);
      set.add(r.destinationZone);
    });
    return Array.from(set);
  }, [filtered]);

  const quote = useMemo(
    () =>
      computeLiveQuote({
        service: qService,
        vehicle: qVehicle,
        distanceKm: Number(qDist) || 0,
        stopCount: Math.max(1, Number(qStops) || 1),
        originZone: qOrigin,
        destinationZone: qDest,
        coefficientIds: qCoeffIds,
        pricingZoneId: qPricingZoneId || null,
        store,
      }),
    [qService, qVehicle, qDist, qStops, qOrigin, qDest, qCoeffIds, qPricingZoneId, store],
  );

  const openEdit = (rule: ZoneBaseFareRule | null, presetOrigin?: string, presetDest?: string) => {
    setEditing(rule);
    setOriginZone(rule?.originZone ?? presetOrigin ?? zoneNames[0] ?? 'Manama');
    setDestinationZone(rule?.destinationZone ?? presetDest ?? zoneNames[1] ?? 'Seef District');
    setService(rule?.service ?? serviceNames[0] ?? 'On-Demand');
    setVehicle(rule?.vehicle ?? vehicleNames[0] ?? 'Bike');
    setFixedFare((rule?.fixedFare ?? 2.2).toFixed(3));
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const fare = Number(fixedFare);
    if (!Number.isFinite(fare) || fare <= 0) {
      pushToast({ type: 'warning', title: 'Enter a fixed fare above 0 BHD' });
      return;
    }
    const rec: ZoneBaseFareRule = {
      id: editing?.id ?? `zbf-${Date.now()}`,
      originZone,
      destinationZone,
      service,
      vehicle,
      fixedFare: Number(fare.toFixed(3)),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      zoneBaseFares: editing
        ? store.zoneBaseFares.map((z) => (z.id === editing.id ? rec : z))
        : [rec, ...store.zoneBaseFares],
    });
    setModalOpen(false);
    pushToast({
      type: 'success',
      title: 'Zone base fare saved',
      description: `${originZone} → ${destinationZone}: ${formatBHD(rec.fixedFare)}`,
    });
  };

  const handleExport = () => {
    downloadCsv(
      'mandoob-zone-base-fares.csv',
      ['Origin Zone', 'Destination Zone', 'Service', 'Vehicle', 'Fixed Fare (BHD)', 'Active'],
      filtered.map((r) => [r.originZone, r.destinationZone, r.service, r.vehicle, r.fixedFare.toFixed(3), r.active ? 'Yes' : 'No']),
    );
    pushToast({ type: 'success', title: 'Zone base fares CSV exported' });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'أسعار ما بين المناطق' : 'Zone Base Fares'}
        breadcrumb={['Home', 'Settings', 'Pricing & Rates', 'Zone Base Fares']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        onExport={handleExport}
        extraActions={
          <button
            type="button"
            onClick={() => setCalcOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f1f5fc] cursor-pointer whitespace-nowrap"
          >
            <Calculator className="w-3.5 h-3.5 text-[#0066ff]" />
            Fare Calculator
          </button>
        }
        primaryAction={{ label: isAr ? 'تعريفة مسار' : 'New Route Fare', onClick: () => openEdit(null) }}
      />

      {/* Filter & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by service"
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs"
          >
            <option value="All">All services</option>
            {serviceNames.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            aria-label="Filter by vehicle"
            value={vehicleFilter}
            onChange={(e) => setVehicleFilter(e.target.value)}
            className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs"
          >
            <option value="All">All vehicles</option>
            {vehicleNames.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>

        <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5">
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${
              viewMode === 'table' ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode('matrix')}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${
              viewMode === 'matrix' ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            Matrix
          </button>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                  <th className="px-4 py-3 text-start">Origin → Destination</th>
                  <th className="px-4 py-3 text-start">Service</th>
                  <th className="px-4 py-3 text-start">Vehicle</th>
                  <th className="px-4 py-3 text-end">Fixed Base Fare</th>
                  <th className="px-4 py-3 text-start">Status</th>
                  <th className="px-4 py-3 text-end">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-[#f8fafd]">
                    <td className="px-4 py-3 font-semibold text-[#001036]">
                      <span className="inline-flex items-center gap-2">
                        <span>{r.originZone}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#8997b3]" />
                        <span>{r.destinationZone}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3">{r.service}</td>
                    <td className="px-4 py-3">{r.vehicle}</td>
                    <td className="px-4 py-3 text-end font-mono font-bold tabular-nums text-[#001036]">
                      {formatBHD(r.fixedFare)}
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={r.active}
                          onChange={() =>
                            commit({
                              ...store,
                              zoneBaseFares: store.zoneBaseFares.map((x) =>
                                x.id === r.id ? { ...x, active: !x.active } : x,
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
                        <button type="button" onClick={() => openEdit(r)} aria-label="Edit fare" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            commit({ ...store, zoneBaseFares: store.zoneBaseFares.filter((x) => x.id !== r.id) });
                            pushToast({ type: 'info', title: 'Route fare removed' });
                          }}
                          aria-label="Delete fare"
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
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#647494]">
                      No fixed route fares match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Matrix View */
        <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd]">
                  <th className="px-3 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-[#52658a] text-start sticky start-0 bg-[#f8fafd]">
                    Origin \ Dest
                  </th>
                  {matrixZones.map((dz) => (
                    <th key={dz} className="px-3 py-2.5 text-[10.5px] font-semibold text-[#001036] text-center whitespace-nowrap">
                      {dz}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {matrixZones.map((oz) => (
                  <tr key={oz}>
                    <th className="px-3 py-2.5 text-start font-semibold text-[#001036] bg-[#f8fafd] sticky start-0 whitespace-nowrap">
                      {oz}
                    </th>
                    {matrixZones.map((dz) => {
                      const match = filtered.find((r) => r.originZone === oz && r.destinationZone === dz);
                      return (
                        <td key={dz} className="px-2 py-2 text-center border-s border-[#eef2f9]">
                          {match ? (
                            <button
                              type="button"
                              onClick={() => openEdit(match)}
                              className="w-full rounded-md bg-[#001036] text-[#7bfa00] px-2 py-1 text-[11px] font-mono font-bold tabular-nums hover:bg-[#0b1f4d] cursor-pointer"
                            >
                              {match.fixedFare.toFixed(3)}
                            </button>
                          ) : oz === dz ? (
                            <span className="text-[11px] text-[#cbd5e1]">—</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openEdit(null, oz, dz)}
                              className="w-full rounded-md border border-dashed border-[#cbd5e1] text-[#8997b3] hover:border-[#001036] hover:text-[#001036] px-2 py-1 text-[10.5px] cursor-pointer"
                            >
                              + Set
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Route Fare Modal */}
      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Zone Base Fare' : 'Create Zone Base Fare'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Origin zone</span>
              <select value={originZone} onChange={(e) => setOriginZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Destination zone</span>
              <select value={destinationZone} onChange={(e) => setDestinationZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
              </select>
            </label>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service</span>
              <select value={service} onChange={(e) => setService(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {serviceNames.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle</span>
              <select value={vehicle} onChange={(e) => setVehicle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                {vehicleNames.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Fixed fare (BHD)</span>
              <input type="number" step="0.001" min="0.1" required value={fixedFare} onChange={(e) => setFixedFare(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
            </label>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Route Fare</button>
          </div>
        </form>
      </AppModal>

      {/* Interactive Live Quote Calculator */}
      <AppModal
        open={calcOpen}
        onClose={() => setCalcOpen(false)}
        title="Live Fare Quote Calculator"
        description="Simulates final BHD pricing using your configured Services, Vehicles, Coefficients, Pricing Zones, and Base Fare Matrix."
        size="lg"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Origin</span>
                <select value={qOrigin} onChange={(e) => setQOrigin(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Destination</span>
                <select value={qDest} onChange={(e) => setQDest(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {zoneNames.map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Service</span>
                <select value={qService} onChange={(e) => setQService(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {serviceNames.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Vehicle</span>
                <select value={qVehicle} onChange={(e) => setQVehicle(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                  {vehicleNames.map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Distance (km)</span>
                <input type="number" min="0" step="0.5" value={qDist} onChange={(e) => setQDist(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1">Drop-off stops</span>
                <input type="number" min="1" max="20" value={qStops} onChange={(e) => setQStops(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
              </label>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Pricing zone surcharge (optional)</span>
              <select value={qPricingZoneId} onChange={(e) => setQPricingZoneId(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="">None</option>
                {store.pricingZones.filter((p) => p.active).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.multiplier.toFixed(2)}× + {formatBHD(p.flatSurcharge)})
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Active coefficients</span>
              <div className="space-y-1.5">
                {store.coefficients.filter((c) => c.active).map((c) => {
                  const checked = qCoeffIds.includes(c.id);
                  return (
                    <label key={c.id} className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border border-[#dce3ef] text-xs cursor-pointer hover:bg-[#f8fafd]">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setQCoeffIds((prev) =>
                              checked ? prev.filter((id) => id !== c.id) : [...prev, c.id],
                            )
                          }
                          className="w-3.5 h-3.5 accent-[#001036]"
                        />
                        <span className="font-medium text-[#001036]">{c.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#52658a]">
                        {c.mode === 'multiplier' ? `${c.value.toFixed(2)}×` : `+${formatBHD(c.value)}`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="md:col-span-5 rounded-xl bg-[#001036] text-white p-5 flex flex-col justify-between">
            <div className="space-y-2.5 text-xs">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#7bfa00]">
                Estimated Breakdown
              </p>
              {quote.appliedZoneMatrixRule && (
                <div className="rounded-md bg-white/10 px-2.5 py-1.5 text-[11px] text-[#7bfa00]">
                  Fixed matrix rule applied ({qOrigin} → {qDest})
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-white/75">Base fare</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.baseFare)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Distance fee</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.distanceFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Vehicle surcharge</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.vehicleSurcharge)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Extra stops</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.extraStopFee)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/75">Surge / Zone adj.</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.coefficientSurge)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/15">
                <span className="text-white/75">VAT ({quote.vatPercent}%)</span>
                <span className="font-mono tabular-nums">{formatBHD(quote.vat)}</span>
              </div>
            </div>
            <div className="pt-4 mt-4 border-t border-white/20">
              {quote.minFareApplied && (
                <p className="text-[10.5px] text-amber-300 mb-1">Minimum service fare enforced</p>
              )}
              <p className="text-[11px] text-white/75">Total Customer Price</p>
              <p className="app-display text-2xl font-bold text-[#7bfa00] tabular-nums">
                {formatBHD(quote.total)}
              </p>
            </div>
          </div>
        </div>
      </AppModal>
    </div>
  );
}
