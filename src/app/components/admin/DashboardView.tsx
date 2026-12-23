import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bike,
  CheckCircle2,
  Clock,
  Route,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Users,
  XCircle,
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
import { downloadCsv } from '../../data/orderLifecycle';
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

/** Smooth ease-out count-up animation respecting prefers-reduced-motion. */
function useCountUp(target: number, duration = 560, decimals = 0): number {
  const [value, setValue] = useState(target);
  const prevRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setValue(target);
      prevRef.current = target;
      return;
    }

    const startVal = prevRef.current;
    const delta = target - startVal;
    if (Math.abs(delta) < 0.0001) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + delta * eased;
      setValue(decimals > 0 ? Number(current.toFixed(decimals)) : Math.round(current));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setValue(target);
        prevRef.current = target;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, decimals]);

  return value;
}

/** Smooth cubic Bezier path through chart points without overshoot. */
function toSmoothLinePath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cpx = (p0.x + p1.x) / 2;
    d += ` C ${cpx} ${p0.y}, ${cpx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function toSmoothAreaPath(pts: { x: number; y: number }[], baseline: number): string {
  if (pts.length === 0) return '';
  return `${toSmoothLinePath(pts)} L ${pts[pts.length - 1].x} ${baseline} L ${pts[0].x} ${baseline} Z`;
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
      .filter((o) => o.status !== 'Canceled' && o.status !== 'Failed')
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
      verifiedDrivers: Math.max(0, store.drivers.length - unauthorizedDrivers),
      totalOrders: store.orders.length,
      completed,
      inProgress,
      totalRevenue,
    };
  }, [store]);

  const animCustomers = useCountUp(stats.totalCustomers, 480);
  const animDrivers = useCountUp(stats.totalDrivers, 520);
  const animUnauth = useCountUp(stats.unauthorizedDrivers, 420);
  const animRevenue = useCountUp(stats.totalRevenue, 640, 3);

  const regData = REGISTRATION_SERIES[range];
  const regTotalCust = regData.customers.reduce((a, b) => a + b, 0);
  const regTotalDrv = regData.drivers.reduce((a, b) => a + b, 0);
  const regMax = Math.max(
    1,
    ...(showCustomersSeries ? regData.customers : [0]),
    ...(showDriversSeries ? regData.drivers : [0]),
  );

  const ordData = ORDER_VOLUME_SERIES[range];
  const ordTotalSum = ordData.total.reduce((a, b) => a + b, 0);
  const ordSuccessSum = ordData.successful.reduce((a, b) => a + b, 0);
  const successRate = ordTotalSum > 0 ? Math.round((ordSuccessSum / ordTotalSum) * 100) : 0;
  const ordMax = Math.max(1, ...ordData.total);

  // Build SVG points helper
  const buildPoints = (
    values: number[],
    width: number,
    height: number,
    padX: number,
    padY: number,
    max: number,
  ) => {
    const stepX = values.length > 1 ? (width - padX * 2) / (values.length - 1) : 0;
    return values.map((v, i) => ({
      x: padX + i * stepX,
      y: height - padY - (v / max) * (height - padY * 2),
      value: v,
    }));
  };

  const chartW = 520;
  const chartH = 220;
  const custPts = buildPoints(regData.customers, chartW, chartH, 40, 30, regMax);
  const drvPts = buildPoints(regData.drivers, chartW, chartH, 40, 30, regMax);
  const sparkPts = buildPoints(ordData.successful, 128, 34, 4, 4, Math.max(1, ...ordData.successful));

  const businessPct =
    stats.totalCustomers > 0
      ? Math.round((stats.businessCount / stats.totalCustomers) * 100)
      : 0;
  const onlinePct =
    stats.totalDrivers > 0 ? (stats.onlineDrivers / stats.totalDrivers) * 100 : 0;
  const busyPct =
    stats.totalDrivers > 0 ? (stats.busyDrivers / stats.totalDrivers) * 100 : 0;
  const verifiedPct =
    stats.totalDrivers > 0
      ? Math.round((stats.verifiedDrivers / stats.totalDrivers) * 100)
      : 100;

  const [revInt, revDec] = animRevenue.toFixed(3).split('.');

  const handleExportSummary = () => {
    downloadCsv(
      `mandoob-dashboard-${range}.csv`,
      ['Metric', 'Value'],
      [
        ['Total Customers', stats.totalCustomers],
        ['Total Drivers', stats.totalDrivers],
        ['Unauthorized Drivers', stats.unauthorizedDrivers],
        ['Live Orders', stats.totalOrders],
        ['Completed Orders', stats.completed],
        ['Revenue (BHD)', stats.totalRevenue.toFixed(3)],
      ],
    );
    pushToast({
      type: 'success',
      title: 'Dashboard summary exported',
      description: `Saved as mandoob-dashboard-${range}.csv`,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto space-y-6 pb-8">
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
          pushToast({
            type: 'info',
            title: topic,
            description: 'Documentation opens in the Help Center.',
          })
        }
        onExport={handleExportSummary}
        extraActions={
          <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5 shadow-2xs">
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
                className={`h-8 px-3 rounded-md text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                  range === opt.id
                    ? 'bg-[#001036] text-[#7bfa00] shadow-xs'
                    : 'text-[#52658a] hover:text-[#001036] hover:bg-[#f4f7fc]'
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

      {/* Modern KPI Row — single elevation, crisp icons, live proportional bars & sparkline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Customers */}
        <button
          type="button"
          onClick={onOpenCustomers}
          style={{ animationDelay: '0ms' }}
          className="dash-card-enter dash-kpi-card group text-start rounded-2xl bg-white border border-[#dce3ef] hover:border-[#001036]/30 p-5 cursor-pointer flex flex-col justify-between min-h-[164px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#52658a] tracking-[0.01em]">
                {isAr ? 'العملاء' : 'Customers'}
              </span>
              <p className="app-display text-[34px] leading-none font-bold text-[#001036] tabular-nums mt-2.5">
                {animCustomers}
              </p>
            </div>
            <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#eef3fc] to-[#e1ebfa] border border-[#d6e2f5] text-[#001036] flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3">
              <Users className="w-5 h-5 stroke-[2]" />
            </span>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-1.5 w-full rounded-full bg-[#edf2f9] overflow-hidden">
              <div
                className="dash-bar-h-grow h-full rounded-full bg-[#001036]"
                style={{ width: `${businessPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#52658a] tabular-nums">
              <span>
                <strong className="font-semibold text-[#001036]">{stats.businessCount}</strong> business
                <span aria-hidden="true" className="mx-1.5 text-[#cbd5e1]">·</span>
                <strong className="font-semibold text-[#001036]">{stats.individualCount}</strong> individual
              </span>
              <ArrowUpRight className={`w-3.5 h-3.5 text-[#94a3b8] transition-all duration-200 group-hover:text-[#001036] ${isAr ? 'group-hover:-translate-x-0.5 -scale-x-100' : 'group-hover:translate-x-0.5'} group-hover:-translate-y-0.5`} />
            </div>
          </div>
        </button>

        {/* KPI 2: Drivers */}
        <button
          type="button"
          onClick={() => onOpenDrivers(false)}
          style={{ animationDelay: '65ms' }}
          className="dash-card-enter dash-kpi-card group text-start rounded-2xl bg-white border border-[#dce3ef] hover:border-[#001036]/30 p-5 cursor-pointer flex flex-col justify-between min-h-[164px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#52658a] tracking-[0.01em]">
                {isAr ? 'السائقون' : 'Fleet Drivers'}
              </span>
              <p className="app-display text-[34px] leading-none font-bold text-[#001036] tabular-nums mt-2.5">
                {animDrivers}
              </p>
            </div>
            <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#f0fde0] to-[#dcf9b0] border border-[#c7ee8d] text-[#285900] flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-3">
              <Bike className="w-5 h-5 stroke-[2]" />
            </span>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-1.5 w-full rounded-full bg-[#edf2f9] overflow-hidden flex gap-px">
              <div
                className="dash-bar-h-grow h-full bg-[#5db800]"
                style={{ width: `${onlinePct}%` }}
              />
              <div
                className="dash-bar-h-grow h-full bg-[#001036]"
                style={{ width: `${busyPct}%`, animationDelay: '80ms' }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#52658a] tabular-nums">
              <span>
                <strong className="font-semibold text-[#2d6a00]">{stats.onlineDrivers}</strong> online
                <span aria-hidden="true" className="mx-1.5 text-[#cbd5e1]">·</span>
                <strong className="font-semibold text-[#001036]">{stats.busyDrivers}</strong> busy
                <span aria-hidden="true" className="mx-1.5 text-[#cbd5e1]">·</span>
                {stats.offlineDrivers} off
              </span>
              <ArrowUpRight className={`w-3.5 h-3.5 text-[#94a3b8] transition-all duration-200 group-hover:text-[#001036] ${isAr ? 'group-hover:-translate-x-0.5 -scale-x-100' : 'group-hover:translate-x-0.5'} group-hover:-translate-y-0.5`} />
            </div>
          </div>
        </button>

        {/* KPI 3: Compliance / Unauthorized drivers */}
        <button
          type="button"
          onClick={() => onOpenDrivers(true)}
          style={{ animationDelay: '130ms' }}
          className={`dash-card-enter dash-kpi-card group text-start rounded-2xl bg-white border p-5 cursor-pointer flex flex-col justify-between min-h-[164px] ${
            stats.unauthorizedDrivers > 0
              ? 'border-[#dce3ef] hover:border-amber-400'
              : 'border-[#dce3ef] hover:border-emerald-400'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#52658a] tracking-[0.01em]">
                {isAr ? 'سائقون غير معتمدين' : 'Unauthorized drivers'}
              </span>
              <p className="app-display text-[34px] leading-none font-bold text-[#001036] tabular-nums mt-2.5">
                {animUnauth}
              </p>
            </div>
            <span
              className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 ease-out group-hover:scale-105 ${
                stats.unauthorizedDrivers > 0
                  ? 'bg-gradient-to-br from-amber-50 to-amber-100/90 border-amber-200 text-amber-700'
                  : 'bg-gradient-to-br from-emerald-50 to-emerald-100/90 border-emerald-200 text-emerald-700'
              }`}
            >
              {stats.unauthorizedDrivers > 0 ? (
                <ShieldAlert className="w-5 h-5 stroke-[2]" />
              ) : (
                <ShieldCheck className="w-5 h-5 stroke-[2]" />
              )}
            </span>
          </div>

          <div className="mt-5 space-y-2">
            <div className="h-1.5 w-full rounded-full bg-[#edf2f9] overflow-hidden">
              <div
                className={`dash-bar-h-grow h-full rounded-full ${
                  stats.unauthorizedDrivers > 0 ? 'bg-amber-500' : 'bg-emerald-600'
                }`}
                style={{ width: `${verifiedPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-[11.5px]">
              <span
                className={`font-semibold ${
                  stats.unauthorizedDrivers > 0 ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {stats.unauthorizedDrivers > 0
                  ? isAr
                    ? 'مراجعة مستندات التحقق'
                    : 'Review KYC documents'
                  : isAr
                    ? 'جميع السائقين معتمدون'
                    : 'All drivers verified'}
              </span>
              <span className="text-[#647494] tabular-nums inline-flex items-center gap-1">
                {verifiedPct}% verified
                <ArrowRight className={`w-3 h-3 transition-transform duration-200 ${isAr ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'}`} />
              </span>
            </div>
          </div>
        </button>

        {/* KPI 4: Hero Dark Revenue Card */}
        <button
          type="button"
          onClick={onOpenOrders}
          style={{ animationDelay: '195ms' }}
          className="dash-card-enter dash-kpi-card dash-kpi-hero group text-start rounded-2xl border border-[#001036] p-5 cursor-pointer flex flex-col justify-between min-h-[164px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-white/75 tracking-[0.01em]">
                {isAr ? 'إجمالي الإيرادات الحية' : 'Live Orders & Revenue'}
              </span>
              <p className="app-display leading-none font-bold text-white tabular-nums mt-2.5 flex items-baseline gap-1.5">
                <span className="text-sm font-semibold text-white/65 tracking-normal">BHD</span>
                <span className="text-[32px] tracking-tight">{revInt}</span>
                <span className="text-xl text-white/60 font-medium">.{revDec}</span>
              </p>
            </div>
            <span className="w-11 h-11 rounded-xl bg-[#7bfa00] text-[#001036] flex items-center justify-center shrink-0 shadow-[0_8px_22px_-6px_rgba(123,250,0,0.55)] transition-transform duration-300 ease-out group-hover:scale-105 group-hover:-rotate-3">
              <TrendingUp className="w-5 h-5 stroke-[2.25]" />
            </span>
          </div>

          <div className="mt-4 flex items-end justify-between gap-3">
            <div className="text-[11.5px] text-[#7bfa00] font-semibold tabular-nums flex items-center gap-1 min-w-0">
              <span className="truncate">
                {stats.totalOrders} orders · {stats.inProgress} active · {stats.completed} done
              </span>
              <ArrowRight className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isAr ? 'rotate-180 group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
            </div>

            <svg
              key={`spark-${range}`}
              viewBox="0 0 128 34"
              className="w-[88px] h-[28px] shrink-0 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="dashHeroSparkFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7bfa00" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#7bfa00" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={toSmoothAreaPath(sparkPts, 33)}
                fill="url(#dashHeroSparkFill)"
                className="dash-area-fade"
              />
              <path
                d={toSmoothLinePath(sparkPts)}
                pathLength={100}
                fill="none"
                stroke="#7bfa00"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="dash-line-draw"
              />
            </svg>
          </div>
        </button>
      </div>

      {/* Two Interactive Animated Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Registrations Smooth Area Chart */}
        <section
          style={{ animationDelay: '240ms' }}
          className="dash-card-enter rounded-2xl bg-white border border-[#dce3ef] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,16,54,0.03)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="app-display text-base font-bold text-[#001036]">
                {isAr ? 'التسجيلات الجديدة' : 'Registrations'}
              </h2>
              <p className="text-xs text-[#52658a] mt-0.5 tabular-nums">
                <span className="font-semibold text-[#001036]">+{regTotalCust}</span> customers
                <span aria-hidden="true" className="mx-1.5 text-[#cbd5e1]">·</span>
                <span className="font-semibold text-[#001036]">+{regTotalDrv}</span> drivers in selected period
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setShowCustomersSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  showCustomersSeries
                    ? 'border-[#5db800]/35 bg-[#f2fdec] text-[#285900]'
                    : 'border-[#e3e9f4] bg-white text-[#94a3b8] hover:text-[#647494]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#5db800]" />
                Customers
              </button>
              <button
                type="button"
                onClick={() => setShowDriversSeries((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                  showDriversSeries
                    ? 'border-[#001036]/25 bg-[#f4f7fc] text-[#001036]'
                    : 'border-[#e3e9f4] bg-white text-[#94a3b8] hover:text-[#647494]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-[#001036]" />
                Drivers
              </button>
            </div>
          </div>

          <div className="relative">
            <svg
              key={`reg-${range}`}
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-[230px]"
              role="img"
              aria-label="Registrations area chart"
            >
              <defs>
                <linearGradient id="custAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7bfa00" stopOpacity="0.30" />
                  <stop offset="100%" stopColor="#7bfa00" stopOpacity="0.01" />
                </linearGradient>
                <linearGradient id="drvAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#001036" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#001036" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 30 + (1 - t) * (chartH - 60);
                return (
                  <g key={t}>
                    <line
                      x1="40"
                      y1={y}
                      x2={chartW - 40}
                      y2={y}
                      stroke="#edf2f9"
                      strokeDasharray={t === 0 ? undefined : '4 4'}
                      strokeWidth="1"
                    />
                    <text x="30" y={y + 3.5} textAnchor="end" fontSize="10" fill="#647494" className="tabular-nums">
                      {Math.round(regMax * t)}
                    </text>
                  </g>
                );
              })}

              {showCustomersSeries && (
                <>
                  <path
                    d={toSmoothAreaPath(custPts, chartH - 30)}
                    fill="url(#custAreaGrad)"
                    className="dash-area-fade"
                  />
                  <path
                    d={toSmoothLinePath(custPts)}
                    pathLength={100}
                    fill="none"
                    stroke="#5db800"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="dash-line-draw"
                  />
                </>
              )}
              {showDriversSeries && (
                <>
                  <path
                    d={toSmoothAreaPath(drvPts, chartH - 30)}
                    fill="url(#drvAreaGrad)"
                    className="dash-area-fade"
                  />
                  <path
                    d={toSmoothLinePath(drvPts)}
                    pathLength={100}
                    fill="none"
                    stroke="#001036"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="dash-line-draw"
                    style={{ animationDelay: '90ms' }}
                  />
                </>
              )}

              {regData.labels.map((label, idx) => {
                const x = custPts[idx].x;
                const active = hoveredRegIdx === idx;
                return (
                  <g key={label}>
                    {active && (
                      <line
                        x1={x}
                        y1="26"
                        x2={x}
                        y2={chartH - 30}
                        stroke="#94a3b8"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    )}
                    {showCustomersSeries && (
                      <circle
                        cx={x}
                        cy={custPts[idx].y}
                        r={active ? 5.5 : 3.25}
                        fill="#5db800"
                        stroke="#ffffff"
                        strokeWidth="2"
                        style={{ transition: 'r 160ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                      />
                    )}
                    {showDriversSeries && (
                      <circle
                        cx={x}
                        cy={drvPts[idx].y}
                        r={active ? 5.5 : 3.25}
                        fill="#001036"
                        stroke="#ffffff"
                        strokeWidth="2"
                        style={{ transition: 'r 160ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                      />
                    )}
                    <text
                      x={x}
                      y={chartH - 10}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill={active ? '#001036' : '#647494'}
                      fontWeight={active ? '700' : '500'}
                    >
                      {label}
                    </text>
                    <rect
                      x={x - 32}
                      y="18"
                      width="64"
                      height={chartH - 22}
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
              <div
                className="absolute top-2 rounded-xl bg-[#001036] text-white px-3 py-2 text-[11px] shadow-xl pointer-events-none tabular-nums transition-all duration-150 ease-out"
                style={{
                  left: `${Math.min(76, Math.max(10, (custPts[hoveredRegIdx].x / chartW) * 100 - 10))}%`,
                }}
              >
                <p className="font-bold text-[#7bfa00] mb-0.5">{regData.labels[hoveredRegIdx]}</p>
                {showCustomersSeries && (
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-white/75">Customers</span>
                    <span className="font-semibold">{regData.customers[hoveredRegIdx]}</span>
                  </p>
                )}
                {showDriversSeries && (
                  <p className="flex items-center justify-between gap-3">
                    <span className="text-white/75">Drivers</span>
                    <span className="font-semibold">{regData.drivers[hoveredRegIdx]}</span>
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Orders Grouped Bar Chart */}
        <section
          style={{ animationDelay: '300ms' }}
          className="dash-card-enter rounded-2xl bg-white border border-[#dce3ef] p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,16,54,0.03)]"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <h2 className="app-display text-base font-bold text-[#001036]">
                {isAr ? 'حركة الطلبات' : 'Orders Breakdown'}
              </h2>
              <p className="text-xs text-[#52658a] mt-0.5 tabular-nums">
                <span className="font-semibold text-[#001036]">{ordTotalSum}</span> total deliveries
                <span aria-hidden="true" className="mx-1.5 text-[#cbd5e1]">·</span>
                <span className="font-semibold text-[#2d6a00]">{successRate}%</span> completion rate
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-[#475569]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#001036]" />
                Total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#5db800]" />
                Successful
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-rose-500" />
                Unsuccessful
              </span>
            </div>
          </div>

          <div className="relative">
            <svg
              key={`ord-${range}`}
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-[230px]"
              role="img"
              aria-label="Orders grouped bar chart"
            >
              <defs>
                <linearGradient id="barTotalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f296b" />
                  <stop offset="100%" stopColor="#001036" />
                </linearGradient>
                <linearGradient id="barOkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7bfa00" />
                  <stop offset="100%" stopColor="#4ea600" />
                </linearGradient>
                <linearGradient id="barFailGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#fb7185" />
                  <stop offset="100%" stopColor="#e11d48" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 30 + (1 - t) * (chartH - 60);
                return (
                  <g key={t}>
                    <line
                      x1="40"
                      y1={y}
                      x2={chartW - 32}
                      y2={y}
                      stroke="#edf2f9"
                      strokeDasharray={t === 0 ? undefined : '4 4'}
                      strokeWidth="1"
                    />
                    <text x="30" y={y + 3.5} textAnchor="end" fontSize="10" fill="#647494" className="tabular-nums">
                      {Math.round(ordMax * t)}
                    </text>
                  </g>
                );
              })}

              {ordData.labels.map((label, idx) => {
                const usableW = chartW - 72;
                const slot = usableW / ordData.labels.length;
                const cx = 40 + slot * idx + slot / 2;
                const barW = Math.min(14, slot * 0.22);
                const plotH = chartH - 60;
                const base = chartH - 30;

                const hTot = (ordData.total[idx] / ordMax) * plotH;
                const hOk = (ordData.successful[idx] / ordMax) * plotH;
                const hFail = (ordData.unsuccessful[idx] / ordMax) * plotH;
                const active = hoveredBarIdx === idx;
                const delay = `${idx * 45}ms`;

                return (
                  <g
                    key={label}
                    onMouseEnter={() => setHoveredBarIdx(idx)}
                    onMouseLeave={() => setHoveredBarIdx(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={cx - slot * 0.44}
                      y="22"
                      width={slot * 0.88}
                      height={plotH + 14}
                      rx="8"
                      fill="#f4f7fc"
                      opacity={active ? 1 : 0}
                      style={{ transition: 'opacity 160ms ease' }}
                    />
                    <rect
                      x={cx - barW * 1.6}
                      y={base - hTot}
                      width={barW}
                      height={hTot}
                      rx="4"
                      fill="url(#barTotalGrad)"
                      className="dash-bar-grow"
                      style={{ animationDelay: delay }}
                    />
                    <rect
                      x={cx - barW * 0.5}
                      y={base - hOk}
                      width={barW}
                      height={hOk}
                      rx="4"
                      fill="url(#barOkGrad)"
                      className="dash-bar-grow"
                      style={{ animationDelay: `${idx * 45 + 40}ms` }}
                    />
                    <rect
                      x={cx + barW * 0.6}
                      y={base - hFail}
                      width={barW}
                      height={hFail}
                      rx="4"
                      fill="url(#barFailGrad)"
                      className="dash-bar-grow"
                      style={{ animationDelay: `${idx * 45 + 80}ms` }}
                    />
                    <text
                      x={cx}
                      y={chartH - 10}
                      textAnchor="middle"
                      fontSize="10.5"
                      fill={active ? '#001036' : '#647494'}
                      fontWeight={active ? '700' : '500'}
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {hoveredBarIdx !== null && (
              <div
                className="absolute top-2 rounded-xl bg-[#001036] text-white px-3 py-2 text-[11px] shadow-xl pointer-events-none tabular-nums transition-all duration-150 ease-out"
                style={{
                  left: `${Math.min(
                    74,
                    Math.max(
                      8,
                      ((40 + ((chartW - 72) / ordData.labels.length) * (hoveredBarIdx + 0.5)) / chartW) *
                        100 -
                        12,
                    ),
                  )}%`,
                }}
              >
                <p className="font-bold text-[#7bfa00] mb-0.5">{ordData.labels[hoveredBarIdx]}</p>
                <p className="flex items-center justify-between gap-3">
                  <span className="text-white/75">Total</span>
                  <span className="font-semibold">{ordData.total[hoveredBarIdx]}</span>
                </p>
                <p className="flex items-center justify-between gap-3">
                  <span className="text-white/75">Successful</span>
                  <span className="font-semibold">{ordData.successful[hoveredBarIdx]}</span>
                </p>
                <p className="flex items-center justify-between gap-3">
                  <span className="text-white/75">Unsuccessful</span>
                  <span className="font-semibold">{ordData.unsuccessful[hoveredBarIdx]}</span>
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Live Recent Orders Snapshot */}
      <section
        style={{ animationDelay: '360ms' }}
        className="dash-card-enter rounded-2xl bg-white border border-[#dce3ef] overflow-hidden shadow-[0_1px_2px_rgba(0,16,54,0.03)]"
      >
        <div className="px-5 py-4 border-b border-[#e8edf5] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-xl bg-[#f4f7fc] border border-[#dce3ef] text-[#001036] flex items-center justify-center shrink-0">
              <Route className="w-4 h-4" />
            </span>
            <div>
              <h2 className="app-display text-base font-bold text-[#001036]">
                {isAr ? 'أحدث الطلبات الحية' : 'Latest Live Orders'}
              </h2>
              <p className="text-xs text-[#52658a]">
                Synced directly with your Dispatcher Console
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenOrders}
            className="group inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] hover:border-[#001036]/30 transition-all duration-150 cursor-pointer whitespace-nowrap"
          >
            View all orders
            <ArrowRight className={`w-3.5 h-3.5 transition-transform duration-150 ${isAr ? 'rotate-180 group-hover:-translate-x-0.5' : 'group-hover:translate-x-0.5'}`} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-5 py-3 text-start">Code</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-start">Customer</th>
                <th className="px-4 py-3 text-start">Route</th>
                <th className="px-4 py-3 text-start">Driver</th>
                <th className="px-5 py-3 text-end">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9] text-xs">
              {store.orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[#647494]">
                    No live orders yet. Create an order in the Dispatcher Console to see it here.
                  </td>
                </tr>
              ) : (
                store.orders.slice(0, 5).map((o) => {
                  const meta = ORDER_STATUS_META[o.status];
                  const isNegative = o.status === 'Failed' || o.status === 'Canceled';
                  return (
                    <tr
                      key={o.id}
                      onClick={onOpenOrders}
                      className="hover:bg-[#f6f9fe] transition-colors duration-150 cursor-pointer"
                    >
                      <td className="px-5 py-3.5 font-mono font-bold text-[#001036] tabular-nums">
                        #{o.code}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold"
                          style={{
                            color: meta.color,
                            backgroundColor: meta.bg,
                            border: `1px solid ${meta.border}`,
                          }}
                        >
                          {o.status === 'Done' ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : isNegative ? (
                            <XCircle className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#001036]">{o.customerName}</td>
                      <td className="px-4 py-3.5 text-[#52658a]">
                        {o.pickup.zone} → {o.dropoffs.map((d) => d.zone).join(', ')}
                      </td>
                      <td className="px-4 py-3.5 text-[#334155]">{o.driverName ?? '—'}</td>
                      <td className="px-5 py-3.5 text-end font-bold text-[#001036] tabular-nums">
                        {formatBHD(o.price.total)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
