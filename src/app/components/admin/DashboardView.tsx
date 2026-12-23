import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  CheckCircle2,
  Clock,
  Package,
  Users,
} from 'lucide-react';
import {
  ORDER_STATUS_META,
  formatBHD,
} from '../../data/mockOperations';
import {
  loadDispatchStore,
  subscribeDispatchStore,
} from '../../data/dispatchStore';
import { loadCustomersStore } from '../../data/customerStore';
import { ensureDriverProfile, loadFleetStore } from '../../data/fleetStore';
import type { AppLanguage } from '../../types';
import { PageHeader } from '../DataPrimitives';
import { useToast } from '../ToastContext';

type RangeKey = 'week' | 'two_weeks' | 'month';

const REGISTRATION_SERIES: Record<
  RangeKey,
  { labels: string[]; customers: number[]; drivers: number[] }
> = {
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    customers: [4, 7, 5, 11, 9, 13, 10],
    drivers: [1, 2, 1, 3, 2, 4, 2],
  },
  two_weeks: {
    labels: ['D1', 'D3', 'D5', 'D7', 'D9', 'D11', 'D14'],
    customers: [9, 14, 12, 19, 17, 24, 21],
    drivers: [2, 4, 3, 5, 4, 7, 6],
  },
  month: {
    labels: ['W1', 'W2', 'W3', 'W4'],
    customers: [28, 36, 42, 51],
    drivers: [6, 9, 11, 14],
  },
};

const ORDER_VOLUME_SERIES: Record<
  RangeKey,
  { labels: string[]; total: number[]; successful: number[]; unsuccessful: number[] }
> = {
  week: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    total: [42, 56, 49, 68, 74, 82, 61],
    successful: [37, 51, 44, 62, 66, 75, 55],
    unsuccessful: [5, 5, 5, 6, 8, 7, 6],
  },
  two_weeks: {
    labels: ['D1', 'D3', 'D5', 'D7', 'D9', 'D11', 'D14'],
    total: [88, 104, 96, 128, 139, 152, 144],
    successful: [79, 95, 86, 118, 127, 141, 133],
    unsuccessful: [9, 9, 10, 10, 12, 11, 11],
  },
  month: {
    labels: ['W1', 'W2', 'W3', 'W4'],
    total: [310, 365, 412, 458],
    successful: [282, 334, 381, 425],
    unsuccessful: [28, 31, 31, 33],
  },
};

interface DashboardViewProps {
  language: AppLanguage;
  onBackHome: () => void;
  onOpenOrders: () => void;
  onOpenCustomers: () => void;
  onOpenDrivers: (unauthorizedOnly?: boolean) => void;
  onOpenDispatcher: () => void;
}

export function DashboardView({
  language,
  onBackHome,
  onOpenOrders,
  onOpenCustomers,
  onOpenDrivers,
  onOpenDispatcher,
}: DashboardViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadDispatchStore);
  const [range, setRange] = useState<RangeKey>('week');

  const [showCustomersSeries, setShowCustomersSeries] = useState(true);
  const [showDriversSeries, setShowDriversSeries] = useState(true);
  const [hoveredRegIdx, setHoveredRegIdx] = useState<number | null>(null);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  useEffect(() => subscribeDispatchStore(() => setStore(loadDispatchStore())), []);

  const stats = useMemo(() => {
    const customers = loadCustomersStore();
    const businessCount = customers.filter((c) => c.type === 'Business').length;
    const individualCount = customers.filter((c) => c.type === 'Individual').length;
    const onlineDrivers = store.drivers.filter((d) => d.status === 'Online').length;
    const busyDrivers = store.drivers.filter((d) => d.status === 'Busy').length;
    const offlineDrivers = store.drivers.filter((d) => d.status === 'Offline').length;
    const completed = store.orders.filter((o) => o.status === 'Done').length;
    const inProgress = store.orders.filter((o) =>
      ['Assigned', 'Started', 'Pickedup'].includes(o.status),
    ).length;
    const totalRevenue = store.orders
      .filter((o) => o.status !== 'Canceled')
      .reduce((sum, o) => sum + o.price.total, 0);

    const fleet = loadFleetStore();
    const unauthorizedDrivers = store.drivers.filter(
      (d) => !ensureDriverProfile(fleet.profiles, d.id, d.name, d.vehicleType).authorized,
    ).length;

    return {
      totalCustomers: customers.length,
      businessCount,
      individualCount,
      totalDrivers: store.drivers.length,
      onlineDrivers,
      busyDrivers,
      offlineDrivers,
      unauthorizedDrivers,
      totalOrders: store.orders.length,
      completed,
      inProgress,
      totalRevenue,
    };
  }, [store]);

  const regData = REGISTRATION_SERIES[range];
  const regMax = Math.max(
    1,
    ...(showCustomersSeries ? regData.customers : [0]),
    ...(showDriversSeries ? regData.drivers : [0]),
  );

  const ordData = ORDER_VOLUME_SERIES[range];
  const ordMax = Math.max(1, ...ordData.total);

  // Build SVG area path helper
  const buildPolyline = (values: number[], width: number, height: number, padX: number, padY: number, max: number) => {
    const stepX = values.length > 1 ? (width - padX * 2) / (values.length - 1) : 0;
    return values.map((v, i) => ({
      x: padX + i * stepX,
      y: height - padY - (v / max) * (height - padY * 2),
      value: v,
    }));
  };

  const custPts = buildPolyline(regData.customers, 520, 210, 38, 28, regMax);
  const drvPts = buildPolyline(regData.drivers, 520, 210, 38, 28, regMax);

  const toLinePath = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const toAreaPath = (pts: { x: number; y: number }[], baseline: number) =>
    `${toLinePath(pts)} L ${pts[pts.length - 1].x} ${baseline} L ${pts[0].x} ${baseline} Z`;

  const handleExportSummary = () => {
    const lines = [
      'Metric,Value',
      `Total Customers,${stats.totalCustomers}`,
      `Total Drivers,${stats.totalDrivers}`,
      `Unauthorized Drivers,${stats.unauthorizedDrivers}`,
      `Live Orders,${stats.totalOrders}`,
      `Completed Orders,${stats.completed}`,
      `Revenue (BHD),${stats.totalRevenue.toFixed(3)}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mandoob-dashboard-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      type: 'success',
      title: 'Dashboard summary exported',
      description: `Saved as mandoob-dashboard-${range}.csv`,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-6">
      <PageHeader
        title={isAr ? 'لوحة المؤشرات' : 'Dashboard'}
        breadcrumb={['Home', 'Operation', 'Dashboard']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={[
          'How dashboard metrics are calculated',
          'Understanding unauthorized drivers',
          'Exporting operational summaries',
        ]}
        onLearnClick={(topic) =>
          pushToast({ type: 'info', title: topic, description: 'Documentation opens in the Help Center.' })
        }
        onExport={handleExportSummary}
        extraActions={
          <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5">
            {(
              [
                { id: 'week', label: isAr ? 'أسبوع' : 'Week' },
                { id: 'two_weeks', label: isAr ? 'أسبوعان' : '2 Weeks' },
                { id: 'month', label: isAr ? 'شهر' : 'Month' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setRange(opt.id);
                  setHoveredRegIdx(null);
                  setHoveredBarIdx(null);
                }}
                className={`h-8 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  range === opt.id
                    ? 'bg-[#001036] text-[#7bfa00]'
                    : 'text-[#52658a] hover:text-[#001036]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
        primaryAction={{
          label: isAr ? 'فتح الموزع' : 'Dispatcher',
          onClick: onOpenDispatcher,
        }}
      />

      {/* Primary KPI Row (matching Onro's 3 core KPIs + live ops summary) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={onOpenCustomers}
          className="text-start rounded-xl bg-white border border-[#dce3ef] hover:border-[#001036]/40 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-[#52658a]">
              {isAr ? 'العملاء' : 'Customers'}
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#f4f7fc] text-[#001036] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </span>
          </div>
          <p className="app-display text-3xl font-bold text-[#001036] tabular-nums">
            {stats.totalCustomers}
          </p>
          <p className="text-xs text-[#52658a] mt-1.5 tabular-nums">
            {stats.businessCount} business · {stats.individualCount} individual
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenDrivers(false)}
          className="text-start rounded-xl bg-white border border-[#dce3ef] hover:border-[#001036]/40 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-[#52658a]">
              {isAr ? 'السائقون' : 'Drivers'}
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#f4f7fc] text-[#001036] flex items-center justify-center">
              <Bike className="w-4 h-4" />
            </span>
          </div>
          <p className="app-display text-3xl font-bold text-[#001036] tabular-nums">
            {stats.totalDrivers}
          </p>
          <p className="text-xs text-[#52658a] mt-1.5 tabular-nums">
            {stats.onlineDrivers} online · {stats.busyDrivers} busy · {stats.offlineDrivers} offline
          </p>
        </button>

        <button
          type="button"
          onClick={() => onOpenDrivers(true)}
          className="text-start rounded-xl bg-white border border-[#dce3ef] hover:border-amber-400 p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-[#52658a]">
              {isAr ? 'سائقون غير معتمدين' : 'Unauthorized drivers'}
            </span>
            <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <p className="app-display text-3xl font-bold text-[#001036] tabular-nums">
            {stats.unauthorizedDrivers}
          </p>
          <p className="text-xs text-amber-700 font-medium mt-1.5">
            Review KYC documents →
          </p>
        </button>

        <button
          type="button"
          onClick={onOpenOrders}
          className="text-start rounded-xl bg-[#001036] border border-[#001036] p-5 hover:bg-[#0b1f4d] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-semibold text-white/75">
              {isAr ? 'إجمالي الإيرادات الحية' : 'Live Orders & Revenue'}
            </span>
            <span className="w-8 h-8 rounded-lg bg-[#7bfa00] text-[#001036] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <p className="app-display text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {formatBHD(stats.totalRevenue)}
          </p>
          <p className="text-xs text-[#7bfa00] font-medium mt-1.5 tabular-nums flex items-center gap-1">
            {stats.totalOrders} orders · {stats.inProgress} active · {stats.completed} done
            <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          </p>
        </button>
      </div>

      {/* Two Interactive Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Registrations Area Chart */}
        <section className="rounded-xl bg-white border border-[#dce3ef] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="app-display text-base font-bold text-[#001036]">
                {isAr ? 'التسجيلات الجديدة' : 'Registrations'}
              </h2>
              <p className="text-xs text-[#52658a]">
                New customer and driver accounts over selected period
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowCustomersSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-medium cursor-pointer ${
                  showCustomersSeries
                    ? 'border-[#001036]/20 bg-[#f4f7fc] text-[#001036]'
                    : 'border-[#e3e9f4] text-[#94a3b8]'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#5db800]" />
                Customers
              </button>
              <button
                type="button"
                onClick={() => setShowDriversSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border font-medium cursor-pointer ${
                  showDriversSeries
                    ? 'border-[#001036]/20 bg-[#f4f7fc] text-[#001036]'
                    : 'border-[#e3e9f4] text-[#94a3b8]'
                }`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#001036]" />
                Drivers
              </button>
            </div>
          </div>

          <div className="relative">
            <svg viewBox="0 0 520 210" className="w-full h-[220px]" role="img" aria-label="Registrations area chart">
              {/* Horizontal Grid */}
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 28 + (1 - t) * (210 - 56);
                return (
                  <g key={t}>
                    <line x1="38" y1={y} x2="482" y2={y} stroke="#edf2f9" strokeWidth="1" />
                    <text x="30" y={y + 3.5} textAnchor="end" fontSize="10" fill="#647494">
                      {Math.round(regMax * t)}
                    </text>
                  </g>
                );
              })}

              {/* Areas & Lines */}
              {showCustomersSeries && (
                <>
                  <path d={toAreaPath(custPts, 182)} fill="rgba(123, 250, 0, 0.18)" />
                  <path d={toLinePath(custPts)} fill="none" stroke="#5db800" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
              {showDriversSeries && (
                <>
                  <path d={toAreaPath(drvPts, 182)} fill="rgba(0, 16, 54, 0.10)" />
                  <path d={toLinePath(drvPts)} fill="none" stroke="#001036" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}

              {/* Hover Points & X labels */}
              {regData.labels.map((label, idx) => {
                const x = custPts[idx].x;
                const active = hoveredRegIdx === idx;
                return (
                  <g key={label}>
                    {active && <line x1={x} y1="28" x2={x} y2="182" stroke="#cbd5e1" strokeDasharray="3 3" />}
                    {showCustomersSeries && (
                      <circle
                        cx={x}
                        cy={custPts[idx].y}
                        r={active ? 5 : 3}
                        fill="#5db800"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                    {showDriversSeries && (
                      <circle
                        cx={x}
                        cy={drvPts[idx].y}
                        r={active ? 5 : 3}
                        fill="#001036"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                    )}
                    <text x={x} y="200" textAnchor="middle" fontSize="10.5" fill={active ? '#001036' : '#647494'} fontWeight={active ? '700' : '500'}>
                      {label}
                    </text>
                    <rect
                      x={x - 28}
                      y="20"
                      width="56"
                      height="185"
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredRegIdx(idx)}
                      onMouseLeave={() => setHoveredRegIdx(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {hoveredRegIdx !== null && (
              <div className="absolute top-2 end-2 rounded-lg bg-[#001036] text-white px-3 py-2 text-[11px] shadow-lg pointer-events-none tabular-nums">
                <p className="font-bold text-[#7bfa00] mb-0.5">{regData.labels[hoveredRegIdx]}</p>
                {showCustomersSeries && <p>Customers: {regData.customers[hoveredRegIdx]}</p>}
                {showDriversSeries && <p>Drivers: {regData.drivers[hoveredRegIdx]}</p>}
              </div>
            )}
          </div>
        </section>

        {/* Orders Grouped Bar Chart */}
        <section className="rounded-xl bg-white border border-[#dce3ef] p-5">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="app-display text-base font-bold text-[#001036]">
                {isAr ? 'حركة الطلبات' : 'Orders Breakdown'}
              </h2>
              <p className="text-xs text-[#52658a]">
                Total vs. successful vs. unsuccessful deliveries
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#001036]" />
                Total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#5db800]" />
                Successful
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-rose-500" />
                Unsuccessful
              </span>
            </div>
          </div>

          <div className="relative">
            <svg viewBox="0 0 520 210" className="w-full h-[220px]" role="img" aria-label="Orders grouped bar chart">
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 28 + (1 - t) * (210 - 56);
                return (
                  <g key={t}>
                    <line x1="38" y1={y} x2="488" y2={y} stroke="#edf2f9" strokeWidth="1" />
                    <text x="30" y={y + 3.5} textAnchor="end" fontSize="10" fill="#647494">
                      {Math.round(ordMax * t)}
                    </text>
                  </g>
                );
              })}

              {ordData.labels.map((label, idx) => {
                const usableW = 450;
                const slot = usableW / ordData.labels.length;
                const cx = 38 + slot * idx + slot / 2;
                const barW = Math.min(14, slot * 0.22);
                const chartH = 154;
                const base = 182;

                const hTot = (ordData.total[idx] / ordMax) * chartH;
                const hOk = (ordData.successful[idx] / ordMax) * chartH;
                const hFail = (ordData.unsuccessful[idx] / ordMax) * chartH;
                const active = hoveredBarIdx === idx;

                return (
                  <g
                    key={label}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    className="cursor-pointer"
                  >
                    {active && (
                      <rect
                        x={cx - slot * 0.44}
                        y="22"
                        width={slot * 0.88}
                        height="164"
                        rx="6"
                        fill="#f4f7fc"
                      />
                    )}
                    <rect x={cx - barW * 1.6} y={base - hTot} width={barW} height={hTot} rx="3" fill="#001036" />
                    <rect x={cx - barW * 0.5} y={base - hOk} width={barW} height={hOk} rx="3" fill="#5db800" />
                    <rect x={cx + barW * 0.6} y={base - hFail} width={barW} height={hFail} rx="3" fill="#f43f5e" />
                    <text x={cx} y="200" textAnchor="middle" fontSize="10.5" fill={active ? '#001036' : '#647494'} fontWeight={active ? '700' : '500'}>
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredBarIdx !== null && (
              <div className="absolute top-2 end-2 rounded-lg bg-[#001036] text-white px-3 py-2 text-[11px] shadow-lg pointer-events-none tabular-nums">
                <p className="font-bold text-[#7bfa00] mb-0.5">{ordData.labels[hoveredBarIdx]}</p>
                <p>Total: {ordData.total[hoveredBarIdx]}</p>
                <p>Successful: {ordData.successful[hoveredBarIdx]}</p>
                <p>Unsuccessful: {ordData.unsuccessful[hoveredBarIdx]}</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Live Recent Orders Snapshot */}
      <section className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#e8edf5] flex items-center justify-between gap-3">
          <div>
            <h2 className="app-display text-base font-bold text-[#001036]">
              {isAr ? 'أحدث الطلبات الحية' : 'Latest Live Orders'}
            </h2>
            <p className="text-xs text-[#52658a]">
              Synced directly with your Dispatcher Console
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenOrders}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer whitespace-nowrap"
          >
            View all orders
            <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Code</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-start">Customer</th>
                <th className="px-4 py-3 text-start">Route</th>
                <th className="px-4 py-3 text-start">Driver</th>
                <th className="px-4 py-3 text-end">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9] text-xs">
              {store.orders.slice(0, 5).map((o) => {
                const meta = ORDER_STATUS_META[o.status];
                return (
                  <tr key={o.id} className="hover:bg-[#f8fafd]">
                    <td className="px-4 py-3 font-mono font-bold text-[#001036] tabular-nums">
                      #{o.code}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
                        style={{ color: meta.color, backgroundColor: meta.bg, border: `1px solid ${meta.border}` }}
                      >
                        {o.status === 'Done' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-[#001036]">{o.customerName}</td>
                    <td className="px-4 py-3 text-[#52658a]">
                      {o.pickup.zone} → {o.dropoffs.map((d) => d.zone).join(', ')}
                    </td>
                    <td className="px-4 py-3 text-[#334155]">{o.driverName ?? '—'}</td>
                    <td className="px-4 py-3 text-end font-bold text-[#001036] tabular-nums">
                      {formatBHD(o.price.total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
