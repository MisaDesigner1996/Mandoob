import { useEffect, useMemo, useState } from 'react';
import {
  Bike,
  Calendar,
  Car,
  Clock,
  Download,
  Map as MapIcon,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Truck,
  List,
  X,
} from 'lucide-react';
import {
  ORDER_STATUS_META,
  formatBHD,
  type DispatchOrder,
  type OrderStatus,
} from '../../data/mockOperations';
import {
  loadDispatchStore,
  subscribeDispatchStore,
} from '../../data/dispatchStore';
import {
  assignDriverWithSync,
  createOrderWithSync,
  downloadCsv,
  transitionOrderStatusWithSync,
} from '../../data/orderLifecycle';
import type { AppLanguage, WorkflowId } from '../../types';
import { AppModal } from '../AppModal';
import { useToast } from '../ToastContext';
import { CreateOrderDrawer } from './CreateOrderDrawer';
import { DispatchMap } from './DispatchMap';
import { OrderDetailDrawer } from './OrderDetailDrawer';

const STATUS_TABS: ('All' | OrderStatus)[] = [
  'All',
  'Unassigned',
  'Pending',
  'Assigned',
  'Started',
  'Pickedup',
  'Done',
  'Failed',
  'Canceled',
];

interface DispatcherConsoleProps {
  language: AppLanguage;
  selectedWorkflows: WorkflowId[];
  onOpenAdmin: () => void;
  onRerunOnboarding: () => void;
  initialOrderId?: string | null;
  onConsumeInitialOrder?: () => void;
}

export function DispatcherConsole({
  language,
  initialOrderId,
  onConsumeInitialOrder,
}: DispatcherConsoleProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [data, setData] = useState(loadDispatchStore);
  const { orders, drivers } = data;

  useEffect(() => subscribeDispatchStore(() => setData(loadDispatchStore())), []);

  const [panelOpen, setPanelOpen] = useState(true);
  const [leftTab, setLeftTab] = useState<'queue' | 'drivers'>('queue');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const [dateRange, setDateRange] = useState<'all' | 'today' | 'tomorrow' | 'week'>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [search, setSearch] = useState('');

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(initialOrderId ?? null);
  const [highlightedDriverId, setHighlightedDriverId] = useState<string | null>(null);
  const [showEstimatedPath, setShowEstimatedPath] = useState(true);

  useEffect(() => {
    if (initialOrderId) {
      setSelectedOrderId(initialOrderId);
      setShowEstimatedPath(true);
      onConsumeInitialOrder?.();
    }
  }, [initialOrderId, onConsumeInitialOrder]);

  const [createOpen, setCreateOpen] = useState(false);
  const [announcement, setAnnouncement] = useState(
    'Normal operations across Manama, Riffa & Muharraq hubs.',
  );
  const [editBannerOpen, setEditBannerOpen] = useState(false);
  const [draftBanner, setDraftBanner] = useState(announcement);

  // Filter orders by date bucket + search first (so status chips show live counts)
  const scopedOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (dateRange !== 'all' && o.dateBucket !== dateRange) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.driverName?.toLowerCase().includes(q) ?? false) ||
        o.pickup.zone.toLowerCase().includes(q) ||
        o.dropoffs.some((d) => d.zone.toLowerCase().includes(q) || d.address.toLowerCase().includes(q))
      );
    });
  }, [orders, dateRange, search]);

  const statusCounts = useMemo(() => {
    const map: Record<string, number> = { All: scopedOrders.length };
    for (const s of STATUS_TABS) {
      if (s !== 'All') map[s] = 0;
    }
    scopedOrders.forEach((o) => {
      map[o.status] = (map[o.status] ?? 0) + 1;
    });
    return map;
  }, [scopedOrders]);

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'All') return scopedOrders;
    return scopedOrders.filter((o) => o.status === statusFilter);
  }, [scopedOrders, statusFilter]);

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const handleCreateOrder = (newOrder: DispatchOrder) => {
    const next = createOrderWithSync(newOrder);
    setData(next);
    setStatusFilter('All');
    setDateRange('all');
    setSelectedOrderId(newOrder.id);
    setShowEstimatedPath(true);
    pushToast({
      type: 'success',
      title: `Order #${newOrder.code} created`,
      description: `${newOrder.customerName} · ${formatBHD(newOrder.price.total)}${
        newOrder.paymentMethod === 'Wallet' ? ' (Wallet hold placed)' : ''
      }`,
    });
  };

  const handleAssignDriver = (orderId: string, driverId: string) => {
    const { next, assignedName } = assignDriverWithSync(orderId, driverId);
    if (!assignedName) return;
    setData(next);
    setHighlightedDriverId(driverId);
    pushToast({
      type: 'success',
      title: `Driver assigned`,
      description: `${assignedName} assigned to order.`,
    });
  };

  const handleUpdateStatus = (orderId: string, status: OrderStatus, reason?: string) => {
    const next = transitionOrderStatusWithSync(orderId, status, reason);
    setData(next);
    pushToast({
      type: status === 'Done' ? 'success' : status === 'Failed' ? 'warning' : 'info',
      title: `Order marked as ${status}`,
      description:
        status === 'Done'
          ? 'Driver wallet & merchant ledger updated.'
          : status === 'Failed' || status === 'Canceled'
            ? reason ?? 'Any wallet hold has been refunded.'
            : reason,
    });
  };

  const handleExportCsv = () => {
    downloadCsv(
      `mandoob-dispatch-${dateRange}.csv`,
      ['Code', 'Status', 'Customer', 'Vehicle', 'Service', 'Pickup Zone', 'Dropoff Zones', 'Driver', 'Total BHD', 'Payment'],
      visibleOrders.map((o) => [
        o.code,
        o.status,
        o.customerName,
        o.vehicleType,
        o.service,
        o.pickup.zone,
        o.dropoffs.map((d) => d.zone).join(' | '),
        o.driverName ?? 'Unassigned',
        o.price.total.toFixed(3),
        o.paymentMethod,
      ]),
    );
    pushToast({
      type: 'success',
      title: `Exported ${visibleOrders.length} orders`,
      description: `Saved as mandoob-dispatch-${dateRange}.csv`,
    });
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftBanner.trim()) return;
    setAnnouncement(draftBanner.trim());
    setEditBannerOpen(false);
    pushToast({ type: 'success', title: 'Shift announcement updated' });
  };

  return (
    <div className="h-screen flex flex-col bg-[#f4f7fc] overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 shrink-0 bg-white border-b border-[#e3e9f4] px-3 sm:px-4 flex items-center justify-between gap-2 z-20">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? 'Hide queue panel' : 'Show queue panel'}
            className="hidden md:inline-flex w-8 h-8 rounded-lg border border-[#dce3ef] items-center justify-center text-[#334155] hover:bg-[#f4f7fc] cursor-pointer shrink-0"
          >
            {panelOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>

          <div className="relative flex items-center shrink-0">
            <Calendar className="w-3.5 h-3.5 text-[#52658a] absolute start-2.5 pointer-events-none" />
            <select
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as 'all' | 'today' | 'tomorrow' | 'week')}
              className="h-8 ps-8 pe-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036]"
            >
              <option value="all">{isAr ? 'الكل' : 'All Dates'}</option>
              <option value="today">{isAr ? 'اليوم' : 'Today'}</option>
              <option value="tomorrow">{isAr ? 'غداً' : 'Tomorrow'}</option>
              <option value="week">{isAr ? 'آخر 7 أيام' : 'Last 7 days'}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftBanner(announcement);
              setEditBannerOpen(true);
            }}
            className="hidden xl:inline-flex items-center gap-2 h-8 px-3 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] text-xs text-[#334155] hover:border-[#b7c4dc] max-w-[360px] cursor-pointer truncate"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#001036] shrink-0" />
            <span className="truncate">{announcement}</span>
          </button>

          {/* Mobile List/Map Toggle */}
          <div className="inline-flex md:hidden rounded-lg border border-[#dce3ef] p-0.5 bg-[#f4f7fc] shrink-0">
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                mobileView === 'list' ? 'bg-white text-[#001036] shadow-xs' : 'text-[#52658a]'
              }`}
            >
              <List className="w-3 h-3" />
              List
            </button>
            <button
              type="button"
              onClick={() => setMobileView('map')}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                mobileView === 'map' ? 'bg-white text-[#001036] shadow-xs' : 'text-[#52658a]'
              }`}
            >
              <MapIcon className="w-3 h-3" />
              Map
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#52658a]" />
            <span className="hidden sm:inline">{isAr ? 'تصدير' : 'Export'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#7bfa00] text-[#001036] text-xs font-bold hover:bg-[#6ee400] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            {isAr ? 'إنشاء طلب' : 'Create Order'}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Left Panel: Queue / Drivers */}
        <aside
          className={`${
            mobileView === 'list' ? 'flex w-full' : 'hidden'
          } ${
            panelOpen ? 'md:flex md:w-[370px] lg:w-[400px]' : 'md:hidden'
          } shrink-0 bg-white border-e border-[#e3e9f4] flex-col min-h-0 z-10`}
        >
          {/* Queue / Drivers Tabs */}
          <div className="px-3 pt-2.5 border-b border-[#e8edf5] flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setLeftTab('queue')}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                leftTab === 'queue'
                  ? 'border-[#001036] text-[#001036]'
                  : 'border-transparent text-[#647494] hover:text-[#001036]'
              }`}
            >
              {isAr ? 'قائمة الطلبات' : 'Order Queue'}{' '}
              <span className="tabular-nums font-semibold opacity-75">({scopedOrders.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setLeftTab('drivers')}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                leftTab === 'drivers'
                  ? 'border-[#001036] text-[#001036]'
                  : 'border-transparent text-[#647494] hover:text-[#001036]'
              }`}
            >
              {isAr ? 'السائقون' : 'Drivers'}{' '}
              <span className="tabular-nums font-semibold opacity-75">
                ({drivers.filter((d) => d.status !== 'Offline').length}/{drivers.length})
              </span>
            </button>
          </div>

          {leftTab === 'queue' ? (
            <>
              {/* Search + 8 Status Count Filter Chips */}
              <div className="p-3 border-b border-[#e8edf5] space-y-2.5 shrink-0">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[#647494] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={isAr ? 'ابحث برقم الطلب، التاجر، المنطقة…' : 'Search code, merchant, driver, zone…'}
                    className="w-full h-9 ps-8 pe-8 rounded-lg border border-[#dce3ef] bg-[#f8fafd] text-xs text-[#001036] placeholder:text-[#8997b3]"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 -translate-y-1/2 end-2.5 text-[#647494] hover:text-[#001036] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Status Counter Bar */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                  {STATUS_TABS.map((status) => {
                    const active = statusFilter === status;
                    const count = statusCounts[status] ?? 0;
                    const label =
                      status === 'All'
                        ? isAr
                          ? 'الكل'
                          : 'All'
                        : isAr
                          ? ORDER_STATUS_META[status].labelAr
                          : status;
                    return (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                            : 'bg-white border-[#dce3ef] text-[#415375] hover:bg-[#f4f7fc]'
                        }`}
                      >
                        <span>{label}</span>
                        <span
                          className={`tabular-nums px-1.5 rounded text-[10px] ${
                            active ? 'bg-white/15 text-white' : 'bg-[#eef2f9] text-[#001036]'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Order Cards List */}
              <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-20">
                {visibleOrders.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <p className="text-sm font-semibold text-[#001036]">No orders match</p>
                    <p className="text-xs text-[#52658a] mt-1">
                      Adjust filters or create a new order to dispatch.
                    </p>
                  </div>
                ) : (
                  visibleOrders.map((order) => {
                    const meta = ORDER_STATUS_META[order.status];
                    const selected = order.id === selectedOrderId;
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => {
                          setSelectedOrderId(order.id);
                          setHighlightedDriverId(order.driverId ?? null);
                        }}
                        className={`w-full text-start rounded-xl p-3 border transition-all cursor-pointer ${
                          selected
                            ? 'border-[#001036] bg-[#f4f7fc] ring-1 ring-[#001036]'
                            : 'border-[#e3e9f4] bg-white hover:border-[#b7c4dc]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-mono text-xs font-bold text-[#001036] tabular-nums">
                            #{order.code}
                          </span>
                          <span
                            className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold"
                            style={{
                              color: meta.color,
                              backgroundColor: meta.bg,
                              border: `1px solid ${meta.border}`,
                            }}
                          >
                            {isAr ? meta.labelAr : order.status}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-[#001036] truncate">
                          {order.customerName}
                        </p>
                        <p className="text-[11px] text-[#52658a] mt-0.5 truncate">
                          {order.pickup.zone} → {order.dropoffs.map((d) => d.zone).join(' → ')}
                        </p>

                        <div className="mt-2 pt-2 border-t border-[#e8edf5] flex items-center justify-between gap-2 text-[11px] text-[#475569]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <Clock className="w-3 h-3 text-[#647494] shrink-0" />
                            <span className="truncate">
                              {order.driverName ?? (isAr ? 'غير معين' : 'Unassigned')}
                            </span>
                          </span>
                          <span className="font-bold text-[#001036] tabular-nums shrink-0">
                            {formatBHD(order.price.total)}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            /* Drivers Fleet Tab */
            <div className="flex-1 overflow-y-auto p-3 space-y-2 pb-20">
              {drivers.map((drv) => {
                const VIcon =
                  drv.vehicleType === 'Bike' || drv.vehicleType === 'Cargo Bike'
                    ? Bike
                    : drv.vehicleType === 'Car'
                      ? Car
                      : Truck;
                const active = highlightedDriverId === drv.id;
                return (
                  <button
                    key={drv.id}
                    type="button"
                    onClick={() => {
                      setHighlightedDriverId(drv.id);
                      if (window.innerWidth < 768) setMobileView('map');
                    }}
                    className={`w-full text-start rounded-xl p-3 border transition-all cursor-pointer ${
                      active
                        ? 'border-[#001036] bg-[#f4f7fc] ring-1 ring-[#001036]'
                        : 'border-[#e3e9f4] bg-white hover:border-[#b7c4dc]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                          <VIcon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#001036] truncate">{drv.name}</p>
                          <p className="text-[11px] text-[#52658a] truncate">
                            {drv.zone} · {drv.vehicleType}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold shrink-0 ${
                          drv.status === 'Online'
                            ? 'bg-emerald-50 text-emerald-700'
                            : drv.status === 'Busy'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {drv.status}
                      </span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-[#e8edf5] flex items-center justify-between text-[11px] text-[#52658a] tabular-nums">
                      <span>{drv.activeOrders} active · {drv.completedToday} done</span>
                      <span className={drv.walletBalance < 0 ? 'text-red-600 font-semibold' : 'text-[#001036] font-semibold'}>
                        {formatBHD(drv.walletBalance)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Full-Bleed Interactive Map */}
        <main className={`${mobileView === 'map' ? 'flex' : 'hidden'} md:flex flex-1 min-w-0 h-full relative`}>
          <DispatchMap
            orders={visibleOrders}
            drivers={drivers}
            selectedOrderId={selectedOrderId}
            highlightedDriverId={highlightedDriverId}
            onSelectOrder={(id) => {
              setSelectedOrderId(id);
              const found = orders.find((o) => o.id === id);
              setHighlightedDriverId(found?.driverId ?? null);
            }}
            onSelectDriver={(id) => setHighlightedDriverId(id)}
            showEstimatedPath={showEstimatedPath}
            onToggleEstimatedPath={() => setShowEstimatedPath((v) => !v)}
            language={language}
          />
        </main>
      </div>

      {/* Create Order Drawer */}
      <CreateOrderDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        drivers={drivers}
        onCreateOrder={handleCreateOrder}
        language={language}
      />

      {/* Order Detail Drawer */}
      <OrderDetailDrawer
        order={selectedOrder}
        drivers={drivers}
        onClose={() => setSelectedOrderId(null)}
        onAssignDriver={handleAssignDriver}
        onUpdateStatus={handleUpdateStatus}
        onTogglePath={() => setShowEstimatedPath((v) => !v)}
        showEstimatedPath={showEstimatedPath}
        language={language}
      />

      {/* Edit Announcement Modal */}
      <AppModal
        open={editBannerOpen}
        onClose={() => setEditBannerOpen(false)}
        title="Edit shift announcement"
        description="Displayed in the top bar for all active dispatchers."
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditBannerOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="dispatch-banner-form"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              Save notice
            </button>
          </>
        }
      >
        <form id="dispatch-banner-form" onSubmit={handleSaveBanner}>
          <textarea
            rows={3}
            value={draftBanner}
            onChange={(e) => setDraftBanner(e.target.value)}
            className="w-full p-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036]"
          />
        </form>
      </AppModal>
    </div>
  );
}
