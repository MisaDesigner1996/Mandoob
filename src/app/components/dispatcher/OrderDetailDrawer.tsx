import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  MapPin,
  Phone,
  Route,
  UserCheck,
  X,
  AlertTriangle,
} from 'lucide-react';
import {
  ORDER_STATUS_META,
  formatBHD,
  type DispatchDriver,
  type DispatchOrder,
  type OrderStatus,
} from '../../data/mockOperations';
import { loadOperationSetupStore } from '../../data/operationSetupStore';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { useToast } from '../ToastContext';

interface OrderDetailDrawerProps {
  order: DispatchOrder | null;
  drivers: DispatchDriver[];
  onClose: () => void;
  onAssignDriver: (orderId: string, driverId: string) => void;
  onUpdateStatus: (orderId: string, status: OrderStatus, reason?: string) => void;
  onTogglePath: () => void;
  showEstimatedPath: boolean;
  language: AppLanguage;
}

const NEXT_STATUS: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  Pending: { next: 'Unassigned', label: 'Release to Queue' },
  Assigned: { next: 'Started', label: 'Mark Started' },
  Started: { next: 'Pickedup', label: 'Mark Pickedup' },
  Pickedup: { next: 'Done', label: 'Mark Delivered' },
};

export function OrderDetailDrawer({
  order,
  drivers,
  onClose,
  onAssignDriver,
  onUpdateStatus,
  onTogglePath,
  showEstimatedPath,
  language,
}: OrderDetailDrawerProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [tab, setTab] = useState<'overview' | 'events' | 'price'>('overview');
  const [driverDraft, setDriverDraft] = useState('');
  const [reasonModal, setReasonModal] = useState<'Failed' | 'Canceled' | null>(null);
  const [selectedReason, setSelectedReason] = useState('');

  const configuredReasons = loadOperationSetupStore().failureReasons.filter((r) => r.active);
  const modalReasons = reasonModal === 'Canceled'
    ? configuredReasons.filter((r) => r.type === 'Cancellation')
    : configuredReasons.filter((r) => r.type !== 'Cancellation');
  const activeReasonsList = modalReasons.length > 0 ? modalReasons : configuredReasons;

  useEffect(() => {
    if (order) {
      setTab('overview');
      setDriverDraft(order.driverId ?? '');
    }
  }, [order?.id]);

  useEffect(() => {
    if (!order) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !reasonModal) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [order, reasonModal, onClose]);

  if (!order) return null;

  const meta = ORDER_STATUS_META[order.status];
  const nextStep = NEXT_STATUS[order.status];
  const isTerminal = order.status === 'Done' || order.status === 'Canceled' || order.status === 'Failed';

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    pushToast({ type: 'info', title: `${label} copied`, description: text });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[60] flex justify-end pointer-events-none"
        role="dialog"
        aria-modal="false"
        aria-labelledby="order-detail-title"
      >
        <div className="pointer-events-auto relative w-full max-w-md h-full bg-white border-s border-[#dce3ef] shadow-[-16px_0_40px_-18px_rgba(0,16,54,0.25)] flex flex-col">
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#e8edf5] shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2
                    id="order-detail-title"
                    className="app-display text-lg font-bold text-[#001036] tabular-nums"
                  >
                    #{order.code}
                  </h2>
                  <button
                    type="button"
                    onClick={() => copyText(order.code, 'Order code')}
                    aria-label="Copy order code"
                    className="p-1 rounded text-[#647494] hover:text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <span
                    className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                    style={{
                      color: meta.color,
                      backgroundColor: meta.bg,
                      border: `1px solid ${meta.border}`,
                    }}
                  >
                    {isAr ? meta.labelAr : order.status}
                  </span>
                </div>
                <p className="text-xs text-[#52658a] mt-1">
                  {order.customerName} · {order.service} · {order.vehicleType}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order details"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#52658a] hover:bg-[#f4f7fc] hover:text-[#001036] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="mt-4 flex items-center gap-1 border-b border-[#e8edf5] -mb-4">
              {(
                [
                  { id: 'overview', label: isAr ? 'نظرة عامة' : 'Overview' },
                  { id: 'events', label: `${isAr ? 'الأحداث' : 'Events'} (${order.events.length})` },
                  { id: 'price', label: isAr ? 'التسعير' : 'Price details' },
                ] as const
              ).map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-[#001036] text-[#001036]'
                        : 'border-transparent text-[#647494] hover:text-[#001036]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {tab === 'overview' && (
              <>
                {order.failureReason && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-red-700">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Recorded Reason</p>
                      <p>{order.failureReason}</p>
                    </div>
                  </div>
                )}

                {/* Driver Assignment */}
                <section className="rounded-xl bg-[#f4f7fc] border border-[#dce3ef] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#001036] flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" />
                      Assigned Driver
                    </span>
                    {order.driverName && (
                      <span className="text-xs font-medium text-[#52658a]">{order.driverName}</span>
                    )}
                  </div>
                  {!isTerminal && (
                    <div className="flex items-center gap-2">
                      <select
                        value={driverDraft}
                        onChange={(e) => setDriverDraft(e.target.value)}
                        aria-label="Select driver"
                        className="flex-1 min-w-0 h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs text-[#001036]"
                      >
                        <option value="">Choose available driver…</option>
                        {drivers
                          .filter((d) => d.status !== 'Offline')
                          .map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} · {d.vehicleType} ({d.status})
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        disabled={!driverDraft}
                        onClick={() => onAssignDriver(order.id, driverDraft)}
                        className="h-9 px-3 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        Assign
                      </button>
                    </div>
                  )}
                </section>

                {/* Stops */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#52658a]">
                      Route Stops ({order.distanceKm} km)
                    </h3>
                    <button
                      type="button"
                      onClick={onTogglePath}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#001036] hover:underline cursor-pointer"
                    >
                      <Route className="w-3.5 h-3.5" />
                      {showEstimatedPath ? 'Hide path' : 'Show Es. path'}
                    </button>
                  </div>

                  {/* Pickup */}
                  <div className="rounded-xl border border-[#dce3ef] p-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#001036] text-[#7bfa00] text-[10px] font-bold flex items-center justify-center shrink-0">
                          P
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#001036]">Pickup · {order.pickup.zone}</p>
                          <p className="text-xs text-[#475569] mt-0.5">{order.pickup.address}</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-[#eef2f9] flex items-center justify-between text-xs text-[#52658a]">
                      <span>{order.pickup.contactName}</span>
                      <button
                        type="button"
                        onClick={() => copyText(order.pickup.contactPhone, 'Phone')}
                        className="inline-flex items-center gap-1 font-medium text-[#001036] tabular-nums hover:underline cursor-pointer"
                      >
                        <Phone className="w-3 h-3" />
                        {order.pickup.contactPhone}
                      </button>
                    </div>
                    {order.pickup.notes && (
                      <p className="mt-2 text-[11.5px] text-[#647494] bg-[#f8fafd] rounded-lg px-2.5 py-1.5">
                        Note: {order.pickup.notes}
                      </p>
                    )}
                  </div>

                  {/* Dropoffs */}
                  {order.dropoffs.map((stop, idx) => (
                    <div key={stop.id} className="rounded-xl border border-[#dce3ef] p-3.5">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#7bfa00] text-[#001036] text-[10px] font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#001036]">
                            Drop-off {idx + 1} · {stop.zone}
                          </p>
                          <p className="text-xs text-[#475569] mt-0.5">{stop.address}</p>
                        </div>
                      </div>
                      <div className="mt-2 pt-2 border-t border-[#eef2f9] flex items-center justify-between text-xs text-[#52658a]">
                        <span>{stop.contactName}</span>
                        <button
                          type="button"
                          onClick={() => copyText(stop.contactPhone, 'Phone')}
                          className="inline-flex items-center gap-1 font-medium text-[#001036] tabular-nums hover:underline cursor-pointer"
                        >
                          <Phone className="w-3 h-3" />
                          {stop.contactPhone}
                        </button>
                      </div>
                    </div>
                  ))}
                </section>

                {/* Meta Grid */}
                <section className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-lg bg-[#f8fafd] border border-[#e8edf5] p-3">
                    <span className="text-[#647494] block">Payment</span>
                    <span className="font-semibold text-[#001036]">{order.paymentMethod}</span>
                  </div>
                  <div className="rounded-lg bg-[#f8fafd] border border-[#e8edf5] p-3">
                    <span className="text-[#647494] block">Delivery Method</span>
                    <span className="font-semibold text-[#001036]">{order.deliveryMethod}</span>
                  </div>
                  <div className="rounded-lg bg-[#f8fafd] border border-[#e8edf5] p-3">
                    <span className="text-[#647494] block">Created At</span>
                    <span className="font-semibold text-[#001036] tabular-nums">{order.createdAt}</span>
                  </div>
                  <div className="rounded-lg bg-[#f8fafd] border border-[#e8edf5] p-3">
                    <span className="text-[#647494] block">Reference ID</span>
                    <span className="font-semibold text-[#001036] font-mono">
                      {order.referenceId ?? '—'}
                    </span>
                  </div>
                </section>
              </>
            )}

            {tab === 'events' && (
              <div className="space-y-0">
                {order.events.map((ev, idx) => (
                  <div key={ev.id} className="flex gap-3 pb-4 relative">
                    {idx !== order.events.length - 1 && (
                      <span
                        className="absolute start-[9px] top-5 bottom-0 w-px bg-[#dce3ef]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="w-5 h-5 rounded-full bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0 mt-0.5 z-10">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#001036]">{ev.title}</p>
                      <p className="text-[11px] text-[#647494] mt-0.5 flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        <span className="tabular-nums">{ev.time}</span> · {ev.actor}
                      </p>
                      {ev.note && (
                        <p className="mt-1.5 text-[11.5px] text-[#475569] bg-[#f4f7fc] border border-[#e3e9f4] rounded-lg px-2.5 py-1.5">
                          {ev.note}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'price' && (
              <div className="space-y-3">
                <div className="rounded-xl border border-[#dce3ef] p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-[#475569]">
                    <span>Base fare ({order.service})</span>
                    <span className="tabular-nums font-medium">{formatBHD(order.price.baseFare)}</span>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <span>Distance fee ({order.distanceKm} km)</span>
                    <span className="tabular-nums font-medium">{formatBHD(order.price.distanceFee)}</span>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <span>Vehicle surcharge ({order.vehicleType})</span>
                    <span className="tabular-nums font-medium">{formatBHD(order.price.vehicleSurcharge)}</span>
                  </div>
                  {order.price.extraStopFee > 0 && (
                    <div className="flex justify-between text-[#475569]">
                      <span>Multi-stop fee</span>
                      <span className="tabular-nums font-medium">{formatBHD(order.price.extraStopFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#475569]">
                    <span>VAT (10%)</span>
                    <span className="tabular-nums font-medium">{formatBHD(order.price.vat)}</span>
                  </div>
                  <div className="pt-2.5 border-t border-[#e8edf5] flex justify-between text-sm font-bold text-[#001036]">
                    <span>Order Total</span>
                    <span className="tabular-nums">{formatBHD(order.price.total)}</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#f4f7fc] border border-[#dce3ef] p-4 space-y-2 text-xs">
                  <p className="font-bold text-[#001036] mb-1">Ledger Split Preview</p>
                  <div className="flex justify-between text-[#475569]">
                    <span>Driver income ({Math.round((1 - order.price.commissionRate) * 100)}%)</span>
                    <span className="tabular-nums font-semibold text-emerald-700">
                      +{formatBHD(order.price.driverPayout)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#475569]">
                    <span>Platform commission ({Math.round(order.price.commissionRate * 100)}%)</span>
                    <span className="tabular-nums font-semibold text-[#001036]">
                      {formatBHD(order.price.platformCommission)}
                    </span>
                  </div>
                  {order.price.codAmount > 0 && (
                    <div className="pt-2 border-t border-[#dce3ef] flex justify-between font-bold text-amber-800">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        COD to collect
                      </span>
                      <span className="tabular-nums">{formatBHD(order.price.codAmount)}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Action Footer */}
          {!isTerminal && (
            <div className="px-5 py-3.5 border-t border-[#e8edf5] bg-[#f8fafd] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const list = configuredReasons.filter((r) => r.type !== 'Cancellation');
                    setSelectedReason((list[0] ?? configuredReasons[0])?.text ?? 'Delivery failed');
                    setReasonModal('Failed');
                  }}
                  className="h-9 px-3 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Fail
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const list = configuredReasons.filter((r) => r.type === 'Cancellation');
                    setSelectedReason((list[0] ?? configuredReasons[0])?.text ?? 'Order canceled');
                    setReasonModal('Canceled');
                  }}
                  className="h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#475569] hover:bg-[#eef2f9] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              {nextStep && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(order.id, nextStep.next)}
                  className="h-9 px-4 rounded-lg bg-[#7bfa00] text-[#001036] text-xs font-bold hover:bg-[#6ee400] cursor-pointer"
                >
                  {nextStep.label}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Failure / Cancel Reason Modal */}
      <AppModal
        open={Boolean(reasonModal)}
        onClose={() => setReasonModal(null)}
        title={reasonModal === 'Failed' ? 'Mark delivery as failed' : 'Cancel order'}
        description="Select a structured reason from Operation Setup -> Failure reasons."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReasonModal(null)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] cursor-pointer"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (reasonModal) {
                  onUpdateStatus(order.id, reasonModal, selectedReason);
                }
                setReasonModal(null);
              }}
              className="h-9 px-4 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
            >
              Confirm {reasonModal}
            </button>
          </>
        }
      >
        <div className="space-y-2">
          {activeReasonsList.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-[#647494]">
                No active reasons are configured in Operation Setup. Enter a reason below:
              </p>
              <input
                type="text"
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                placeholder={reasonModal === 'Failed' ? 'Describe delivery failure reason...' : 'Describe cancellation reason...'}
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
              />
            </div>
          ) : (
            activeReasonsList.map((item) => (
              <label
                key={item.id}
                className={`flex items-center justify-between gap-2.5 p-3 rounded-lg border text-xs font-medium cursor-pointer ${
                  selectedReason === item.text
                    ? 'border-[#001036] bg-[#f4f7fc] text-[#001036]'
                    : 'border-[#e3e9f4] text-[#475569] hover:bg-[#f9fbfe]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="failure-reason"
                    checked={selectedReason === item.text}
                    onChange={() => setSelectedReason(item.text)}
                    className="accent-[#001036]"
                  />
                  {item.text}
                </span>
                <span className="text-[10px] font-semibold text-[#647494] shrink-0">
                  {item.type}
                </span>
              </label>
            ))
          )}
        </div>
      </AppModal>
    </>
  );
}
