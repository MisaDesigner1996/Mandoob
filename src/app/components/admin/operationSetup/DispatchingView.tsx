import { useState } from 'react';
import {
  AlertTriangle,
  Info,
  Link2,
  Radar,
  Save,
} from 'lucide-react';
import { loadFleetStore } from '../../../data/fleetStore';
import {
  WEIGHT_PRESETS,
  loadOperationSetupStore,
  saveOperationSetupStore,
  type DispatchWeights,
  type VehicleTypeConfig,
  type WeightPresetId,
} from '../../../data/operationSetupStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';
import { DynamicRadiusModal } from './CatalogSetupViews';

interface DispatchingViewProps {
  language: AppLanguage;
  onBackHome: () => void;
  onNavigate?: (pageId: string) => void;
}

function PresetDiagram({ id }: { id: Exclude<WeightPresetId, 'custom'> }) {
  if (id === 'nearest') {
    return (
      <svg viewBox="0 0 120 68" className="w-full h-[68px]" aria-hidden="true">
        <circle cx="60" cy="34" r="28" fill="#e8eef8" />
        <circle cx="60" cy="34" r="17" fill="#d5e1f5" />
        <rect x="51" y="25" width="18" height="18" rx="4" fill="#001036" />
        <circle cx="60" cy="34" r="3.5" fill="#7bfa00" />
        <circle cx="42" cy="24" r="3.5" fill="#0066ff" />
        <circle cx="77" cy="40" r="3" fill="#94a3b8" />
        <circle cx="32" cy="48" r="2.5" fill="#94a3b8" />
      </svg>
    );
  }
  if (id === 'fair') {
    return (
      <svg viewBox="0 0 120 68" className="w-full h-[68px]" aria-hidden="true">
        <rect x="34" y="28" width="9" height="28" rx="4" fill="#cbd5e1" />
        <rect x="55.5" y="12" width="9" height="44" rx="4" fill="#001036" />
        <rect x="55.5" y="12" width="9" height="10" rx="4" fill="#7bfa00" />
        <rect x="77" y="20" width="9" height="36" rx="4" fill="#94a3b8" />
        <text x="38.5" y="65" textAnchor="middle" fontSize="6.5" fill="#647494">short</text>
        <text x="60" y="65" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#001036">longest wait</text>
        <text x="81.5" y="65" textAnchor="middle" fontSize="6.5" fill="#647494">med</text>
      </svg>
    );
  }
  if (id === 'priority') {
    return (
      <svg viewBox="0 0 120 68" className="w-full h-[68px]" aria-hidden="true">
        <rect x="51" y="25" width="18" height="18" rx="4" fill="#001036" />
        <circle cx="60" cy="34" r="3.5" fill="#7bfa00" />
        <rect x="44" y="6" width="32" height="12" rx="4" fill="#001036" />
        <text x="60" y="14" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#7bfa00">Now</text>
        <rect x="10" y="34" width="34" height="12" rx="4" fill="#e2e8f0" />
        <text x="27" y="42" textAnchor="middle" fontSize="6" fill="#475569">Scheduled</text>
        <rect x="76" y="34" width="32" height="12" rx="4" fill="#fee2e2" />
        <text x="92" y="42" textAnchor="middle" fontSize="6" fill="#b91c1c">Delayed</text>
      </svg>
    );
  }
  if (id === 'rejection') {
    return (
      <svg viewBox="0 0 120 68" className="w-full h-[68px]" aria-hidden="true">
        <rect x="14" y="12" width="44" height="13" rx="3" fill="#001036" />
        <text x="36" y="20.5" textAnchor="middle" fontSize="5.8" fontWeight="700" fill="#7bfa00">Rejected 2x</text>
        <rect x="64" y="24" width="42" height="13" rx="3" fill="#334155" />
        <text x="85" y="32.5" textAnchor="middle" fontSize="5.8" fill="#ffffff">Rejected 1x</text>
        <rect x="51" y="42" width="18" height="18" rx="4" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
        <circle cx="60" cy="51" r="3.5" fill="#0066ff" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 68" className="w-full h-[68px]" aria-hidden="true">
      <rect x="51" y="25" width="18" height="18" rx="4" fill="#001036" />
      <circle cx="60" cy="34" r="3.5" fill="#7bfa00" />
      <rect x="68" y="8" width="40" height="12" rx="4" fill="#0066ff" />
      <text x="88" y="16" textAnchor="middle" fontSize="6" fontWeight="700" fill="#ffffff">in 10 min</text>
      <rect x="10" y="28" width="36" height="12" rx="4" fill="#cbd5e1" />
      <text x="28" y="36" textAnchor="middle" fontSize="6" fill="#334155">in 45 min</text>
      <rect x="74" y="42" width="36" height="12" rx="4" fill="#e2e8f0" />
      <text x="92" y="50" textAnchor="middle" fontSize="6" fill="#475569">in 18 min</text>
    </svg>
  );
}

function WeightSlider({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-xs font-semibold text-[#001036]" title={hint}>
          {label}
        </span>
        <span className="font-mono text-[11px] font-bold text-[#001036] bg-[#f4f7fc] border border-[#dce3ef] px-1.5 py-0.5 rounded tabular-nums">
          {value}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={100}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#001036] cursor-pointer"
        aria-label={label}
      />
      <div className="flex justify-between text-[9.5px] text-[#8997b3] font-mono tabular-nums -mt-0.5">
        <span>1</span>
        <span>20</span>
        <span>40</span>
        <span>60</span>
        <span>80</span>
        <span>100</span>
      </div>
    </div>
  );
}

function SectionCard({
  title,
  subtitle,
  sourceLabel,
  onSourceClick,
  onSave,
  children,
}: {
  title: string;
  subtitle: string;
  sourceLabel?: string;
  onSourceClick?: () => void;
  onSave: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="app-display text-sm font-bold text-[#001036]">{title}</h2>
            {sourceLabel && (
              <button
                type="button"
                onClick={onSourceClick}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#52658a] hover:text-[#0066ff] cursor-pointer"
              >
                <Link2 className="w-3 h-3" />
                from {sourceLabel}
              </button>
            )}
          </div>
          <p className="text-xs text-[#647494] mt-0.5">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] hover:border-[#001036] text-xs font-semibold text-[#001036] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Save className="w-3.5 h-3.5" />
          Save Changes
        </button>
      </div>
      {children}
    </section>
  );
}

function UnitInput({
  label,
  helper,
  unit,
  value,
  min = 0,
  onChange,
}: {
  label: string;
  helper?: string;
  unit: string;
  value: number;
  min?: number;
  onChange: (next: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-[#001036] block mb-1.5">
        {label} <span className="text-red-500">*</span>
      </span>
      <div className="flex h-9 rounded-lg border border-[#dce3ef] bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#0066ff]/20 focus-within:border-[#0066ff]">
        <input
          type="number"
          min={min}
          value={value}
          onChange={(e) => onChange(Math.max(min, Number(e.target.value) || 0))}
          className="flex-1 min-w-0 px-3 text-xs text-[#001036] tabular-nums focus:outline-none"
        />
        <span className="px-2.5 bg-[#f4f7fc] border-s border-[#dce3ef] text-[11px] font-medium text-[#52658a] flex items-center shrink-0">
          {unit}
        </span>
      </div>
      {helper && <p className="text-[10.5px] text-[#647494] mt-1 leading-snug">{helper}</p>}
    </label>
  );
}

export function DispatchingView({ language, onBackHome, onNavigate }: DispatchingViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadOperationSetupStore);
  const [workingTypes] = useState(() => loadFleetStore().workingTypes);
  const [changesOpen, setChangesOpen] = useState(false);
  const [dynTarget, setDynTarget] = useState<VehicleTypeConfig | null>(null);

  const d = store.dispatching;

  const updateDispatch = <K extends keyof typeof d>(key: K, val: (typeof d)[K]) => {
    setStore((prev) => ({
      ...prev,
      dispatching: { ...prev.dispatching, [key]: val },
    }));
  };

  const updateWeight = (key: keyof DispatchWeights, val: number) => {
    setStore((prev) => ({
      ...prev,
      dispatching: {
        ...prev.dispatching,
        activePreset: 'custom',
        weights: { ...prev.dispatching.weights, [key]: val },
      },
    }));
  };

  const applyPreset = (presetId: Exclude<WeightPresetId, 'custom'>) => {
    setStore((prev) => ({
      ...prev,
      dispatching: {
        ...prev.dispatching,
        activePreset: presetId,
        weights: { ...WEIGHT_PRESETS[presetId].weights },
      },
    }));
  };

  const saveSection = (sectionName: string) => {
    saveOperationSetupStore(store);
    pushToast({
      type: 'success',
      title: `${sectionName} saved`,
      description: 'Dispatch engine parameters persisted and synced.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'محرك التوزيع' : 'Dispatching'}
        breadcrumb={['Home', 'Settings', 'Operation Setup', 'Dispatching']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['How auto-dispatch scoring works', 'Static vs Dynamic search radius']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
      />

      {/* Consolidated Notice Banner */}
      <div className="rounded-xl border border-[#bfdbfe] bg-[#eff6ff] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#1e3a8a]">
        <div className="flex items-center gap-2 min-w-0">
          <Info className="w-4 h-4 shrink-0 text-[#0066ff]" />
          <span>
            Settings previously spread across <strong>Vehicle Types</strong>, <strong>Services</strong>, and{' '}
            <strong>Working Types</strong> are now managed here. Source pages stay in sync automatically.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setChangesOpen(true)}
          className="font-semibold text-[#0066ff] hover:underline cursor-pointer whitespace-nowrap"
        >
          See what has changed
        </button>
      </div>

      {/* 1. Offer & capacity rules */}
      <SectionCard
        title="Offer & capacity rules"
        subtitle="Timing windows, driver limits, and retry behavior"
        onSave={() => saveSection('Offer & capacity rules')}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UnitInput
            label="Driver offer response window"
            unit="sec"
            min={5}
            value={d.offerResponseWindowSec}
            onChange={(v) => updateDispatch('offerResponseWindowSec', v)}
            helper="Time a driver has to accept or reject before the offer auto-expires."
          />
          <UnitInput
            label="Max active orders per driver"
            unit="Orders"
            min={1}
            value={d.maxActiveOrdersPerDriver}
            onChange={(v) => updateDispatch('maxActiveOrdersPerDriver', v)}
            helper="Driver is excluded from dispatch once this limit is reached."
          />
          <UnitInput
            label="Simultaneous offer broadcast limit"
            unit="Drivers"
            min={1}
            value={d.simultaneousBroadcastLimit}
            onChange={(v) => updateDispatch('simultaneousBroadcastLimit', v)}
            helper="Eligible drivers receiving the same job offer at once — first to accept wins."
          />
          <UnitInput
            label="Max pending offers per driver"
            unit="Offers"
            min={1}
            value={d.maxPendingOffersPerDriver}
            onChange={(v) => updateDispatch('maxPendingOffersPerDriver', v)}
            helper="Max simultaneous jobs visible in a driver's 'For you' tab."
          />
          <UnitInput
            label="Max offer retries per driver"
            unit="Times"
            min={0}
            value={d.maxOfferRetriesPerDriver}
            onChange={(v) => updateDispatch('maxOfferRetriesPerDriver', v)}
            helper="Max times the same expired offer can be re-sent to one driver."
          />
          <UnitInput
            label="Early availability window"
            unit="min"
            min={0}
            value={d.earlyAvailabilityWindowMin}
            onChange={(v) => updateDispatch('earlyAvailabilityWindowMin', v)}
            helper="Begin offering new jobs to drivers nearing completion, even if at capacity."
          />
        </div>
      </SectionCard>

      {/* 2. Driver search & proximity */}
      <SectionCard
        title="Driver search & proximity"
        subtitle="Search radius per vehicle type and working type — consolidated from Vehicle Types and Working Types"
        onSave={() => saveSection('Driver search & proximity')}
      >
        <div className="rounded-lg border border-[#dbeafe] bg-[#f8fbff] px-3.5 py-2 text-[11px] text-[#334155] flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#0066ff] shrink-0" />
          <span>
            Search radius settings were previously split across <strong>Vehicle Types → Edit</strong> and{' '}
            <strong>Working Types → Edit</strong>. Both are managed below.
          </span>
        </div>
        <div className="max-w-xs">
          <UnitInput
            label="Driver re-scan trigger distance"
            unit="m"
            min={100}
            value={d.rescanTriggerDistanceMeters}
            onChange={(v) => updateDispatch('rescanTriggerDistanceMeters', v)}
            helper="Distance a driver must move before the algorithm re-scans nearby unassigned orders."
          />
        </div>
      </SectionCard>

      {/* 3. Auto-dispatch radius by vehicle type */}
      <SectionCard
        title="Auto-dispatch radius by vehicle type"
        subtitle="Static base radius used when dynamic radius is not configured. Click 'Dynamic Radius' for expanding zone rules."
        sourceLabel="Vehicle Types"
        onSourceClick={() => onNavigate?.('vehicle-types')}
        onSave={() => saveSection('Vehicle auto-dispatch radii')}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {store.vehicleTypes.map((v) => (
            <div
              key={v.id}
              className="rounded-lg border border-[#e3e9f4] bg-[#f8fafd] p-3 flex flex-wrap items-center gap-3 justify-between"
            >
              <span className="text-xs font-bold text-[#001036] min-w-[88px]">{v.name}</span>
              <div className="flex items-center gap-2 flex-1 min-w-[200px] justify-end">
                <div className="flex h-8 w-32 rounded-md border border-[#dce3ef] bg-white overflow-hidden">
                  <input
                    type="number"
                    min={500}
                    step={500}
                    aria-label={`${v.name} search radius in meters`}
                    value={v.searchRadiusMeters}
                    onChange={(e) => {
                      const val = Math.max(500, Number(e.target.value) || 500);
                      setStore((prev) => ({
                        ...prev,
                        vehicleTypes: prev.vehicleTypes.map((item) =>
                          item.id === v.id ? { ...item, searchRadiusMeters: val } : item,
                        ),
                      }));
                    }}
                    className="flex-1 min-w-0 px-2 text-xs tabular-nums focus:outline-none"
                  />
                  <span className="px-2 bg-[#f4f7fc] border-s border-[#dce3ef] text-[10.5px] text-[#52658a] flex items-center">
                    m
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setDynTarget(v)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-[#dce3ef] bg-white hover:bg-[#eef3fb] text-[11px] font-semibold text-[#001036] cursor-pointer whitespace-nowrap"
                >
                  <Radar className="w-3 h-3 text-[#0066ff]" />
                  Dynamic Radius
                  <span className="px-1.5 rounded-full bg-[#0066ff] text-white text-[10px] tabular-nums">
                    {v.dynamicRadiusRules.length}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 4. Orders tab search radius by working type */}
      <SectionCard
        title="Orders tab search radius by working type"
        subtitle="Controls how far drivers can see available orders in the 'Orders' pull-model tab globally."
        sourceLabel="Working Types"
        onSourceClick={() => onNavigate?.('working-types')}
        onSave={() => saveSection('Working type search radii')}
      >
        <div className="space-y-3">
          {workingTypes.map((wt) => (
            <div
              key={wt.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e3e9f4] bg-[#f8fafd] px-3.5 py-2.5 max-w-xl"
            >
              <span className="text-xs font-bold text-[#001036]">{wt.title}</span>
              <div className="flex h-8 w-44 rounded-md border border-[#dce3ef] bg-white overflow-hidden">
                <input
                  type="number"
                  min={500}
                  step={500}
                  aria-label={`${wt.title} search radius`}
                  value={d.workingTypeSearchRadius[wt.id] ?? 10000}
                  onChange={(e) => {
                    const val = Math.max(500, Number(e.target.value) || 500);
                    updateDispatch('workingTypeSearchRadius', {
                      ...d.workingTypeSearchRadius,
                      [wt.id]: val,
                    });
                  }}
                  className="flex-1 min-w-0 px-2.5 text-xs tabular-nums focus:outline-none"
                />
                <span className="px-2 bg-[#f4f7fc] border-s border-[#dce3ef] text-[10.5px] text-[#52658a] flex items-center">
                  m
                </span>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 5. Scheduled order timing */}
      <SectionCard
        title="Scheduled order timing"
        subtitle="How early the algorithm starts dispatching before each service's scheduled pickup"
        sourceLabel="Services"
        onSourceClick={() => onNavigate?.('services')}
        onSave={() => saveSection('Scheduled order timing')}
      >
        <div className="space-y-2.5">
          {store.services.map((srv) => (
            <div
              key={srv.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center rounded-lg border border-[#e3e9f4] bg-[#f8fafd] px-3.5 py-2.5"
            >
              <div className="sm:col-span-4">
                <p className="text-xs font-bold text-[#001036]">{srv.name}</p>
                <p className="text-[10.5px] text-[#647494]">{srv.active ? 'Active service' : 'Paused'}</p>
              </div>
              <div className="sm:col-span-4">
                <label className="text-[10.5px] font-semibold text-[#52658a] block mb-1">
                  Dispatch Threshold
                </label>
                <div className="flex h-8 rounded-md border border-[#dce3ef] bg-white overflow-hidden">
                  <input
                    type="number"
                    min={0}
                    value={srv.dispatchThresholdMin}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setStore((prev) => ({
                        ...prev,
                        services: prev.services.map((item) =>
                          item.id === srv.id ? { ...item, dispatchThresholdMin: val } : item,
                        ),
                      }));
                    }}
                    className="flex-1 min-w-0 px-2.5 text-xs tabular-nums focus:outline-none"
                  />
                  <span className="px-2 bg-[#f4f7fc] border-s border-[#dce3ef] text-[10.5px] text-[#52658a] flex items-center">
                    min
                  </span>
                </div>
              </div>
              <div className="sm:col-span-4">
                <label className="text-[10.5px] font-semibold text-[#52658a] block mb-1">
                  Service Priority Level (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={srv.priorityLevel}
                  onChange={(e) => {
                    const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                    setStore((prev) => ({
                      ...prev,
                      services: prev.services.map((item) =>
                        item.id === srv.id ? { ...item, priorityLevel: val } : item,
                      ),
                    }));
                  }}
                  className="w-full h-8 px-2.5 rounded-md border border-[#dce3ef] bg-white text-xs tabular-nums"
                />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* 6. Algorithm priority weights */}
      <SectionCard
        title="Algorithm priority weights"
        subtitle="Fine-tune how the algorithm ranks orders and drivers against each other"
        onSave={() => saveSection('Algorithm priority weights')}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(Object.keys(WEIGHT_PRESETS) as Exclude<WeightPresetId, 'custom'>[]).map((presetId) => {
            const meta = WEIGHT_PRESETS[presetId];
            const active = d.activePreset === presetId;
            return (
              <button
                key={presetId}
                type="button"
                onClick={() => applyPreset(presetId)}
                className={`rounded-xl border p-2.5 text-center transition-all cursor-pointer ${
                  active
                    ? 'border-[#001036] bg-[#f4f7fc] ring-2 ring-[#7bfa00]'
                    : 'border-[#dce3ef] bg-white hover:border-[#94a3b8]'
                }`}
              >
                <div className="rounded-lg bg-[#f8fafd] border border-[#eef2f9] p-1 mb-2">
                  <PresetDiagram id={presetId} />
                </div>
                <p className="text-xs font-bold text-[#001036]">{isAr ? meta.labelAr : meta.label}</p>
                <p className="text-[10.5px] text-[#647494]">{meta.subtitle}</p>
              </button>
            );
          })}
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-[11px] text-amber-900 flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
          <span>
            {d.activePreset === 'custom'
              ? 'Custom weights active. Choose any preset above to reset to an optimized profile.'
              : `Preset "${WEIGHT_PRESETS[d.activePreset].label}" applied. Adjust individual sliders below to fine-tune.`}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-1">
          <div className="space-y-4">
            <div className="border-b border-[#eef2f9] pb-2">
              <h3 className="text-xs font-bold text-[#001036]">Order weights</h3>
              <p className="text-[11px] text-[#647494]">When a driver is free, how to pick the next order.</p>
            </div>
            <WeightSlider
              label="Urgent"
              hint="Boost priority of ASAP and late orders"
              value={d.weights.orderUrgent}
              onChange={(v) => updateWeight('orderUrgent', v)}
            />
            <WeightSlider
              label="Service priority level"
              hint="Weight derived from the service tier priority score"
              value={d.weights.orderServicePriority}
              onChange={(v) => updateWeight('orderServicePriority', v)}
            />
            <WeightSlider
              label="Scheduled time proximity"
              hint="Favor scheduled orders approaching pickup window"
              value={d.weights.orderScheduledProximity}
              onChange={(v) => updateWeight('orderScheduledProximity', v)}
            />
            <WeightSlider
              label="Rejection penalty"
              hint="Boost orders previously rejected by drivers"
              value={d.weights.orderRejectionPenalty}
              onChange={(v) => updateWeight('orderRejectionPenalty', v)}
            />
            <WeightSlider
              label="Order–driver distance"
              hint="Favor orders closest to the free driver"
              value={d.weights.orderDriverDistance}
              onChange={(v) => updateWeight('orderDriverDistance', v)}
            />
          </div>

          <div className="space-y-4">
            <div className="border-b border-[#eef2f9] pb-2">
              <h3 className="text-xs font-bold text-[#001036]">Driver weights</h3>
              <p className="text-[11px] text-[#647494]">When an order is waiting, how to rank eligible drivers.</p>
            </div>
            <WeightSlider
              label="Driver–pickup distance"
              hint="Prefer drivers closest to pickup coordinate"
              value={d.weights.driverPickupDistance}
              onChange={(v) => updateWeight('driverPickupDistance', v)}
            />
            <WeightSlider
              label="Dispatch wait time"
              hint="Prefer drivers who have waited longest since last job"
              value={d.weights.driverDispatchWaitTime}
              onChange={(v) => updateWeight('driverDispatchWaitTime', v)}
            />
            <WeightSlider
              label="Rejection penalty"
              hint="Deprioritize drivers who repeatedly decline offers"
              value={d.weights.driverRejectionPenalty}
              onChange={(v) => updateWeight('driverRejectionPenalty', v)}
            />
          </div>
        </div>
        <div className="flex justify-between text-[10.5px] font-mono text-[#647494] pt-2 border-t border-[#eef2f9]">
          <span>← low influence</span>
          <span>high influence →</span>
        </div>
      </SectionCard>

      {/* 7. Tracking & sync intervals */}
      <SectionCard
        title="Tracking & sync intervals"
        subtitle="How frequently the system polls driver location and refreshes live views"
        onSave={() => saveSection('Tracking & sync intervals')}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <UnitInput
            label="Dispatcher map refresh"
            unit="sec"
            min={2}
            value={d.dispatcherMapRefreshSec}
            onChange={(v) => updateDispatch('dispatcherMapRefreshSec', v)}
            helper="How often driver positions update on the dispatcher map."
          />
          <UnitInput
            label="Driver app order list refresh"
            unit="sec"
            min={2}
            value={d.driverOrderListRefreshSec}
            onChange={(v) => updateDispatch('driverOrderListRefreshSec', v)}
            helper="How often the driver app polls for new or updated orders."
          />
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Nearby drivers scan interval <span className="text-red-500">*</span>
            </span>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={d.nearbyDriversScanEnabled}
                onChange={(e) => updateDispatch('nearbyDriversScanEnabled', e.target.checked)}
                className="w-4 h-4 accent-[#001036] shrink-0"
                aria-label="Enable nearby drivers scan"
              />
              <div className="flex flex-1 h-9 rounded-lg border border-[#dce3ef] bg-white overflow-hidden">
                <input
                  type="number"
                  min={2}
                  disabled={!d.nearbyDriversScanEnabled}
                  value={d.nearbyDriversScanSec}
                  onChange={(e) => updateDispatch('nearbyDriversScanSec', Math.max(2, Number(e.target.value) || 2))}
                  className="flex-1 min-w-0 px-3 text-xs tabular-nums disabled:opacity-50 focus:outline-none"
                />
                <span className="px-2.5 bg-[#f4f7fc] border-s border-[#dce3ef] text-[11px] text-[#52658a] flex items-center">
                  sec
                </span>
              </div>
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Driver update location type <span className="text-red-500">*</span>
            </span>
            <select
              value={d.driverLocationUpdateType}
              onChange={(e) => updateDispatch('driverLocationUpdateType', e.target.value as 'Timers' | 'Distance')}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
            >
              <option value="Timers">Timers (fixed interval)</option>
              <option value="Distance">Distance (on movement)</option>
            </select>
            <p className="text-[10.5px] text-[#647494] mt-1">
              Whether GPS updates fire on a fixed schedule or when moving.
            </p>
          </label>
          <UnitInput
            label="Location ping frequency"
            unit="sec"
            min={2}
            value={d.locationPingFrequencySec}
            onChange={(v) => updateDispatch('locationPingFrequencySec', v)}
            helper="How often the driver app sends a GPS coordinate update."
          />
        </div>
      </SectionCard>

      {/* 8. Route optimization */}
      <SectionCard
        title="Route optimization"
        subtitle="Daily window used for multi-stop batch route calculation"
        onSave={() => saveSection('Route optimization')}
      >
        <div className="max-w-xs">
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Route calculation start time <span className="text-red-500">*</span>
            </span>
            <input
              type="time"
              value={d.routeCalcStartTime}
              onChange={(e) => updateDispatch('routeCalcStartTime', e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-mono text-[#001036]"
            />
            <p className="text-[10.5px] text-[#647494] mt-1">
              Time from which the optimizer begins building routes for the following day.
            </p>
          </label>
        </div>
      </SectionCard>

      {/* "See what has changed" Modal */}
      <AppModal
        open={changesOpen}
        onClose={() => setChangesOpen(false)}
        title="What moved into Dispatching"
        description="Unified dispatch controls keep all source pages synchronized automatically."
        size="md"
      >
        <div className="space-y-3 text-xs text-[#334155]">
          {[
            {
              title: 'Vehicle static & dynamic radii',
              desc: 'Previously edited separately per vehicle under Vehicle Types → Edit. Now tunable side-by-side here with two-way sync.',
            },
            {
              title: 'Working type pull-model radius',
              desc: 'Moved from Working Types → Edit so fleet-wide visibility radii sit next to offer rules.',
            },
            {
              title: 'Service dispatch lead time & priority',
              desc: 'Moved from Services → Edit so dispatch thresholds for On-Demand, Express, Same-Day, and Scheduled can be compared together.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-lg border border-[#dce3ef] bg-[#f8fafd] p-3">
              <p className="font-bold text-[#001036]">{item.title}</p>
              <p className="text-[#52658a] mt-0.5 leading-relaxed">{item.desc}</p>
            </div>
          ))}
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={() => setChangesOpen(false)}
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      </AppModal>

      <DynamicRadiusModal
        key={dynTarget?.id ?? 'closed'}
        open={Boolean(dynTarget)}
        onClose={() => setDynTarget(null)}
        vehicle={dynTarget}
        zones={store.zones}
        onSave={(vehicleId, rules) => {
          const next = {
            ...store,
            vehicleTypes: store.vehicleTypes.map((v) =>
              v.id === vehicleId ? { ...v, dynamicRadiusRules: rules } : v,
            ),
          };
          setStore(next);
          saveOperationSetupStore(next);
          pushToast({ type: 'success', title: 'Dynamic radius rules updated' });
        }}
      />
    </div>
  );
}
