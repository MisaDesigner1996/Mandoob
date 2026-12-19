import {useState} from 'react';
import {
  Bike,
  Camera,
  Car,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Headphones,
  ListChecks,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  MoreVertical,
  Navigation,
  Package,
  PenTool,
  Phone,
  Printer,
  RefreshCw,
  Route,
  ScanLine,
  Search,
  Send,
  Smartphone,
  Sparkles,
  Star,
  Truck,
  UploadCloud,
  User,
  Wallet,
  X,
} from 'lucide-react';
import {ASSETS} from '../data/onroAlignedData';

/* Shared small icon sphere used in Onro reference sidebars */
function BlueOrbIcon({children}: {children: React.ReactNode}) {
  return (
    <span className="glass-icon-bubble flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#2563eb]">
      {children}
    </span>
  );
}

/* Mandoob crisp geometric cube emblem (clean original mark inspired by reference style) */
function MandoobCubeMark({className = 'h-7 w-7'}: {className?: string}) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <path d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z" fill="#2563eb" />
      <path d="M18 8.5L26 13.1V22.9L18 27.5L10 22.9V13.1L18 8.5Z" fill="#ffffff" />
      <path d="M18 11.5L23.5 14.7L18 17.9L12.5 14.7L18 11.5Z" fill="#2563eb" />
      <path d="M12.5 16.5L17 19.1V24.2L12.5 21.6V16.5Z" fill="#60a5fa" />
      <path d="M23.5 16.5L19 19.1V24.2L23.5 21.6V16.5Z" fill="#1d4ed8" />
    </svg>
  );
}

/* Crisp custom colored vehicle mini-icon for Booking & White-Label cards */
function VehicleIllustration({kind}: {kind: 'bike' | 'pickup' | 'truck' | 'van'}) {
  if (kind === 'bike') {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f2ff] text-[#2563eb] shrink-0">
        <Bike className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }
  if (kind === 'pickup') {
    return (
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f2ff] text-[#1d4ed8] shrink-0">
        <Car className="h-4 w-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#e8f2ff] text-[#1e40af] shrink-0">
      <Truck className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

/* =====================================================================
   1. HERO WORKFLOW ORBIT (Matches reference image_fc03a5aa.png exactly)
   ===================================================================== */
export function HeroWorkflowOrbit() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] aspect-[1.15/1] select-none overflow-visible">
      {/* Ambient soft radial wash behind bubble cluster */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle_at_45%_45%,rgba(219,234,254,0.55)_0%,rgba(240,253,250,0.35)_45%,transparent_75%)] blur-2xl"
      />

      {/* Secondary soft white pearl bubbles (exact reference constellation) */}
      <div className="glass-orb absolute left-[22%] top-[7%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium text-[#4b5563]">
        Next Day
      </div>
      <div className="glass-orb absolute left-[52%] top-[5%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium text-[#4b5563]">
        Same Day
      </div>
      <div className="glass-orb absolute left-[18%] top-[33%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium text-[#4b5563]">
        Over Night
      </div>
      <div className="glass-orb absolute right-[3%] top-[19%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium text-[#4b5563]">
        Last Mile
      </div>
      <div className="glass-orb absolute right-[0%] top-[57%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium leading-tight text-[#4b5563] px-2">
        Central<br />Point
      </div>
      <div className="glass-orb absolute left-[14%] bottom-[13%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium text-[#4b5563]">
        On Demand
      </div>
      <div className="glass-orb absolute left-[51%] bottom-[2%] flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full text-center text-[11px] font-medium leading-tight text-[#4b5563] px-2">
        Pickup<br />& Delivery
      </div>

      {/* Role mini glowing spheres */}
      <div className="glass-orb-blue absolute left-[63%] top-[27%] z-10 flex h-14 w-14 sm:h-16 sm:w-16 flex-col items-center justify-center rounded-full">
        <Headphones className="h-4 w-4 text-[#2563eb]" aria-hidden="true" />
        <span className="mt-0.5 text-[10px] font-medium text-[#4b5563]">Admin</span>
      </div>
      <div className="glass-orb-blue absolute left-[31%] top-[50%] z-10 flex h-14 w-14 sm:h-16 sm:w-16 flex-col items-center justify-center rounded-full">
        <Truck className="h-4 w-4 text-[#2563eb]" aria-hidden="true" />
        <span className="mt-0.5 text-[10px] font-medium text-[#4b5563]">Driver</span>
      </div>
      <div className="glass-orb-blue absolute left-[65%] bottom-[18%] z-10 flex h-14 w-14 sm:h-16 sm:w-16 flex-col items-center justify-center rounded-full">
        <User className="h-4 w-4 text-[#2563eb]" aria-hidden="true" />
        <span className="mt-0.5 text-[10px] font-medium text-[#4b5563]">Customer</span>
      </div>

      {/* Center Violet AI / Smart Dispatch Sphere */}
      <div className="glass-orb-violet absolute left-[48%] top-[44%] z-20 flex h-20 w-20 sm:h-24 sm:w-24 flex-col items-center justify-center rounded-full">
        <Sparkles className="h-6 w-6 text-[#7c3aed] fill-[#a78bfa]/40" aria-hidden="true" />
        <span className="mt-1 text-xs font-semibold text-[#1f2937]">Smart</span>
      </div>

      {/* Primary Hero Orbs (Amber Hub Based, Mint Multi Stop, Rose Direct) */}
      <div className="glass-orb-amber absolute left-[31%] top-[14%] z-20 flex h-28 w-28 sm:h-34 sm:w-34 flex-col items-center justify-center rounded-full">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fef3c7]/80 text-[#d97706]">
          <svg viewBox="0 0 28 28" className="h-7 w-7" fill="none" aria-hidden="true">
            <path d="M4 12.5L14 5L24 12.5V22.5H4V12.5Z" stroke="#d97706" strokeWidth="2.2" strokeLinejoin="round" />
            <rect x="10.5" y="15" width="7" height="7" rx="1.5" fill="#f59e0b" fillOpacity="0.35" stroke="#d97706" strokeWidth="1.6" />
          </svg>
        </span>
        <span className="mt-1.5 text-sm font-semibold text-[#1f2937]">Hub Based</span>
      </div>

      <div className="glass-orb-mint absolute right-[4%] top-[33%] z-20 flex h-28 w-28 sm:h-34 sm:w-34 flex-col items-center justify-center rounded-full">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#d1fae5]/80 text-[#059669]">
          <MapPin className="h-7 w-7 fill-[#34d399]/40 stroke-[#059669]" aria-hidden="true" />
        </span>
        <span className="mt-1.5 text-sm font-semibold text-[#1f2937]">Multi Stop</span>
      </div>

      <div className="glass-orb-rose absolute left-[28%] bottom-[7%] z-20 flex h-28 w-28 sm:h-34 sm:w-34 flex-col items-center justify-center rounded-full">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffe4e6]/80 text-[#e11d48]">
          <Package className="h-7 w-7 fill-[#fb7185]/35 stroke-[#e11d48]" aria-hidden="true" />
        </span>
        <span className="mt-1.5 text-sm font-semibold text-[#1f2937]">Direct</span>
      </div>
    </div>
  );
}

/* =====================================================================
   2. FLEXIBLE WORKFLOWS (Matches reference image_0ad17b99.png exactly)
   ===================================================================== */
export function FlexibleWorkflowsArt() {
  const [viewTab, setViewTab] = useState<'table' | 'map'>('table');

  const rows = [
    {code: '#1234', stage: 'P', status: 'Draft', tone: 'bg-[#f1f5f9] text-[#475569]', route: 'Route R-14', time: '22 May 22:13'},
    {code: '#1235', stage: 'P', status: 'Confirmed', tone: 'bg-[#fef3c7] text-[#b45309]', route: 'Route R-09', time: '22 May 22:13'},
    {code: '#1236', stage: 'D', status: 'Pickup Routed', tone: 'bg-[#dbeafe] text-[#1d4ed8]', route: 'Route R-14', time: '22 May 22:13'},
    {code: '#1237', stage: 'P', status: 'Ready For Pickup', tone: 'bg-[#e0f2fe] text-[#0369a1]', route: 'Route R-03', time: '22 May 22:13'},
    {code: '#1238', stage: 'P', status: 'Picked Up', tone: 'bg-[#dbeafe] text-[#1d4ed8]', route: 'Route R-09', time: '22 May 22:13'},
    {code: '#1239', stage: 'D', status: 'At Warehouse', tone: 'bg-[#ffedd5] text-[#c2410c]', route: 'Route R-06', time: '22 May 22:13'},
    {code: '#1240', stage: 'D', status: 'Delivery Routed', tone: 'bg-[#dbeafe] text-[#1d4ed8]', route: 'Route R-14', time: '22 May 22:13'},
    {code: '#1241', stage: 'D', status: 'Out For Delivery', tone: 'bg-[#dcfce7] text-[#15803d]', route: 'Route R-03', time: '22 May 22:13'},
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#e5ecf6] bg-gradient-to-br from-[#f2f7ff] via-[#f8fafc] to-[#fdf3e7] pt-8 pl-6 sm:pt-12 sm:pl-12 pb-8 sm:pb-0">
      <div className="grid gap-10 lg:grid-cols-12 items-end">
        {/* Left column copy + 2x2 glowing icon orbs */}
        <div className="lg:col-span-4 pr-6 sm:pr-4 pb-2 sm:pb-12">
          <h3 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-snug text-[#11151b]">
            Flexible Workflows in Courier System Match Your Operations
          </h3>

          <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] text-[#4b5563]">
            {['Direct delivery', 'Hub-based delivery', 'Multi-stop delivery', 'Scheduled delivery'].map((item) => (
              <span key={item} className="rounded-md border border-[#e2e8f0] bg-white/80 px-2.5 py-1">
                {item}
              </span>
            ))}
          </div>

          <p className="mt-4 text-xs sm:text-sm leading-relaxed text-[#64748b]">
            From on-demand to hub-based, multi-stop, and scheduled deliveries, run the workflows that fit your operations.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6">
            <div>
              <BlueOrbIcon><Navigation className="h-4 w-4" aria-hidden="true" /></BlueOrbIcon>
              <p className="mt-2.5 text-xs font-semibold text-[#11151b]">Real-time Tracking</p>
            </div>
            <div>
              <BlueOrbIcon><ListChecks className="h-4 w-4" aria-hidden="true" /></BlueOrbIcon>
              <p className="mt-2.5 text-xs font-semibold text-[#11151b]">Order Management</p>
            </div>
            <div>
              <BlueOrbIcon><UploadCloud className="h-4 w-4" aria-hidden="true" /></BlueOrbIcon>
              <p className="mt-2.5 text-xs font-semibold text-[#11151b]">Bulk Import & Actions</p>
            </div>
            <div>
              <BlueOrbIcon><Filter className="h-4 w-4" aria-hidden="true" /></BlueOrbIcon>
              <p className="mt-2.5 text-xs font-semibold text-[#11151b]">Advanced Filters</p>
            </div>
          </div>
        </div>

        {/* Right column macOS framed bleeding Dispatcher Browser Window */}
        <div className="lg:col-span-8 pr-6 lg:pr-0">
          <div className="rounded-t-2xl lg:rounded-tr-none border border-b-0 border-white/95 bg-gradient-to-b from-[#eaf2ff]/90 to-[#ffffff]/85 p-2.5 pb-0 shadow-[0_-4px_40px_-10px_rgba(37,99,235,0.18)]">
            <div className="overflow-hidden rounded-t-xl border border-[#e5ecf5] bg-white">
              {/* macOS top chrome */}
              <div className="flex items-center justify-between gap-2 border-b border-[#eef2f6] bg-gradient-to-r from-[#f8fbff] to-[#fef8ef] px-4 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-md bg-white/80 px-3 py-0.5 text-[11px] font-medium text-[#15803d] border border-[#e5ecf5]">
                  <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>dispatcher.mandoob.io</span>
                </div>
                <div className="w-10" aria-hidden="true" />
              </div>

              <div className="flex min-h-[340px]">
                {/* Left Sidebar inside app */}
                <div className="hidden sm:flex w-40 shrink-0 flex-col border-r border-[#eef2f6] bg-[#fafcff] p-3 text-[11px]">
                  <div className="flex items-center gap-2 px-1 pb-4">
                    <MandoobCubeMark className="h-5 w-5" />
                    <span className="font-display font-bold tracking-tight text-sm text-[#11151b]">MANDOOB</span>
                  </div>
                  <div className="space-y-1 text-[#475569]">
                    <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
                      <Package className="h-3.5 w-3.5 text-[#94a3b8]" /> On Demand
                    </div>
                    <div className="flex items-center gap-2 rounded-md px-2 py-1.5 font-medium text-[#11151b]">
                      <Truck className="h-3.5 w-3.5 text-[#64748b]" /> P_Hub_D
                    </div>
                    <div className="ml-3 rounded-md bg-[#e8f2ff] px-2.5 py-1.5 font-semibold text-[#1d4ed8]">
                      Orders
                    </div>
                    <div className="ml-3 rounded-md px-2.5 py-1.5 text-[#64748b]">Routes</div>
                    <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#94a3b8]" /> Delivery only
                    </div>
                    <div className="flex items-center gap-2 rounded-md px-2 py-1.5">
                      <ScanLine className="h-3.5 w-3.5 text-[#94a3b8]" /> Pickup only
                    </div>
                  </div>
                </div>

                {/* Main App Area */}
                <div className="flex-1 overflow-x-auto">
                  <div className="flex items-center justify-between gap-2 border-b border-[#eef2f6] px-4 py-2.5">
                    <div className="inline-flex items-center gap-1 rounded-md bg-[#f1f5f9] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setViewTab('table')}
                        className={`rounded px-3 py-1 font-medium transition-colors ${
                          viewTab === 'table' ? 'bg-white text-[#2563eb] shadow-xs' : 'text-[#64748b]'
                        }`}
                      >
                        Table
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewTab('map')}
                        className={`rounded px-3 py-1 font-medium transition-colors ${
                          viewTab === 'map' ? 'bg-white text-[#2563eb] shadow-xs' : 'text-[#64748b]'
                        }`}
                      >
                        Map
                      </button>
                    </div>
                    <RefreshCw className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
                  </div>

                  {viewTab === 'table' ? (
                    <>
                      <div className="flex flex-wrap items-center gap-1.5 border-b border-[#eef2f6] px-4 py-2 text-[10px] text-[#64748b]">
                        {['+ Code', '+ Stage', '+ Status', '+ Route', '+ Created At'].map((chip) => (
                          <span key={chip} className="rounded bg-[#f8fafc] border border-[#e2e8f0] px-2 py-0.5">
                            {chip}
                          </span>
                        ))}
                      </div>
                      <table className="w-full min-w-[460px] text-left text-[11px]">
                        <thead>
                          <tr className="border-b border-[#eef2f6] text-[#64748b]">
                            <th className="py-2 px-4 font-medium">Code</th>
                            <th className="py-2 px-2 font-medium">Stage</th>
                            <th className="py-2 px-2 font-medium">Status</th>
                            <th className="py-2 px-2 font-medium">Route</th>
                            <th className="py-2 px-4 font-medium text-right">Created At</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#f1f5f9]">
                          {rows.map((r) => (
                            <tr key={r.code}>
                              <td className="py-2 px-4 font-mono text-[#2563eb]">{r.code}</td>
                              <td className="py-2 px-2 font-mono text-[#64748b]">{r.stage}</td>
                              <td className="py-2 px-2">
                                <span className={`inline-block rounded px-2 py-0.5 text-[10px] font-medium ${r.tone}`}>
                                  {r.status}
                                </span>
                              </td>
                              <td className="py-2 px-2 text-[#475569]">{r.route}</td>
                              <td className="py-2 px-4 text-right font-mono text-[#64748b] tabular-nums">{r.time}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </>
                  ) : (
                    <div className="relative h-72 w-full bg-[#eef4fb]">
                      <img
                        src={ASSETS.bentoMap}
                        alt="Live dispatcher map view"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                      <svg viewBox="0 0 420 260" className="absolute inset-0 h-full w-full" aria-hidden="true">
                        <path
                          d="M 70 190 C 130 150, 175 110, 240 120 C 300 130, 325 75, 365 65"
                          fill="none"
                          stroke="#2563eb"
                          strokeWidth="3"
                        />
                        <circle cx="70" cy="190" r="6" fill="#2563eb" stroke="#fff" strokeWidth="2.5" />
                        <circle cx="240" cy="120" r="6" fill="#15803d" stroke="#fff" strokeWidth="2.5" />
                        <circle cx="365" cy="65" r="6" fill="#d97706" stroke="#fff" strokeWidth="2.5" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   3. FIRST MILE -> MID MILE -> LAST MILE LIFECYCLE BAR
   ===================================================================== */
export function LifecycleMileArt() {
  return (
    <div className="rounded-3xl border border-[#e5ecf6] bg-gradient-to-r from-[#fff4e4] via-[#f8fafc] to-[#eaf2ff] p-6 sm:p-10">
      <div className="grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-8">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {[
              {title: 'First Mile', color: 'from-[#60a5fa] to-[#3b82f6] text-white shadow-[#3b82f6]/30'},
              {title: 'Mid Mile', color: 'from-[#f472b6] to-[#ec4899] text-white shadow-[#ec4899]/30'},
              {title: 'Last Mile', color: 'from-[#fbbf24] to-[#f59e0b] text-white shadow-[#f59e0b]/30'},
            ].map((s, idx) => (
              <div key={s.title} className="w-full flex-1 flex items-center gap-3">
                <div className={`w-full rounded-full bg-gradient-to-r ${s.color} py-3.5 px-5 text-center text-sm font-bold shadow-lg`}>
                  {s.title}
                </div>
                {idx < 2 ? (
                  <ChevronRight className="hidden sm:block h-4 w-4 text-[#94a3b8] shrink-0" aria-hidden="true" />
                ) : null}
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4">
          <h3 className="text-xl font-bold text-[#11151b]">Full Logistics Lifecycle Management</h3>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#64748b]">
            From first-mile pickup to mid-mile hub transfers and final last-mile drop, manage every stage in one timeline.
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   4. ROUTE PLANNING & AUTO DISPATCH (Matches reference image_ddae87bc.png)
   ===================================================================== */
export function RoutePlanningArt() {
  return (
    <div className="relative h-72 rounded-2xl border border-[#edf2f9] bg-gradient-to-b from-white to-[#f6faff] overflow-hidden p-4 sm:p-5 flex items-end justify-end">
      {/* Main white frosted route card */}
      <div className="relative w-full max-w-[330px] rounded-2xl border border-[#e3edfa] bg-white p-4 shadow-[0_14px_40px_-14px_rgba(37,99,235,0.2)]">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#eef2f6]">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f1f5f9] text-[#475569]">
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold text-[#11151b] leading-none">Route name</p>
              <p className="text-[10px] text-[#2563eb] mt-0.5">Started</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[#64748b]">
            <MoreVertical className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#f1f5f9]">
              <MapPin className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-[10px] font-mono text-[#475569]">
          <span className="inline-flex items-center gap-1"><Package className="h-3 w-3 text-[#94a3b8]" /> 10</span>
          <span className="inline-flex items-center gap-1"><Route className="h-3 w-3 text-[#94a3b8]" /> 1000 km</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3 text-[#94a3b8]" /> 22:45</span>
        </div>

        <div className="flex items-center gap-2.5 py-2 border-y border-[#eef2f6]">
          <img
            src={ASSETS.driverPinB}
            alt="Assigned courier driver"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover border border-[#bfdbfe]"
          />
          <div>
            <p className="text-xs font-semibold text-[#11151b] leading-none">Karim Al-Harbi</p>
            <p className="text-[10px] text-[#64748b] mt-0.5 flex items-center gap-1">
              <Star className="h-2.5 w-2.5 fill-[#f59e0b] text-[#f59e0b]" /> 4.8 · @karim_r14
            </p>
          </div>
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-1.5 text-[10px] text-[#94a3b8]">
          <Search className="h-3 w-3" aria-hidden="true" /> Search stops
        </div>

        <div className="mt-2.5 flex items-center gap-3 text-[10px] font-medium text-[#475569]">
          <span>Delivery: <strong className="text-[#11151b]">4</strong></span>
          <span>Pickup: <strong className="text-[#11151b]">6</strong></span>
        </div>

        <div className="mt-2.5 space-y-2 text-[10px] text-[#64748b]">
          <div className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-[#dbeafe] text-[#1d4ed8] font-mono text-[9px] font-bold">1</span>
            <span className="h-2 w-28 rounded bg-[#f1f5f9]" />
            <span className="rounded bg-[#f1f5f9] px-1.5 py-0.5 text-[9px]">Delivery</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-4 w-4 items-center justify-center rounded bg-[#dbeafe] text-[#1d4ed8] font-mono text-[9px] font-bold">2</span>
            <span className="h-2 w-24 rounded bg-[#f1f5f9]" />
            <span className="rounded bg-[#f1f5f9] px-1.5 py-0.5 text-[9px]">Pickup</span>
          </div>
        </div>

        {/* Floating Frosted Popover Menu (exact reference detail!) */}
        <div className="glass-panel absolute -right-2 top-9 z-20 w-40 rounded-xl p-2 text-[11px] font-medium text-[#334155]">
          {[
            {icon: PenTool, label: 'Edit Route info'},
            {icon: User, label: 'Edit Status & Driver'},
            {icon: RefreshCw, label: 'Reorder Stops'},
            {icon: Sparkles, label: 'Optimize'},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#eff6ff]">
                <Icon className="h-3 w-3 text-[#2563eb]" aria-hidden="true" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function AutoDispatchArt() {
  return (
    <div className="relative h-72 rounded-2xl border border-[#edf2f9] bg-gradient-to-b from-white via-[#f7fbff] to-[#e9f2ff] overflow-hidden flex items-center justify-center">
      {/* Concentric soft radar rings */}
      <div aria-hidden="true" className="absolute h-44 w-44 rounded-full border border-[#dbeafe]/80 bg-[#eff6ff]/40" />
      <div aria-hidden="true" className="absolute h-72 w-72 rounded-full border border-[#e0edff]/60" />

      {/* Real Driver Portrait Map Pins */}
      <div className="absolute left-[54%] top-[24%] z-10 flex flex-col items-center">
        <span className="rounded-full p-0.5 bg-[#16a34a] shadow-lg">
          <img
            src={ASSETS.driverPinA}
            alt="Nearest available driver"
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded-full object-cover border-2 border-white"
          />
        </span>
        <span className="mt-1 h-2 w-4 rounded-full bg-[#3b82f6]/35 blur-[1px]" aria-hidden="true" />
      </div>

      <div className="absolute right-[10%] bottom-[16%] z-10 flex flex-col items-center">
        <span className="rounded-full p-0.5 bg-[#16a34a] shadow-lg">
          <img
            src={ASSETS.driverPinB}
            alt="Nearby available driver"
            referrerPolicy="no-referrer"
            className="h-11 w-11 rounded-full object-cover border-2 border-white"
          />
        </span>
        <span className="mt-1 h-2 w-4 rounded-full bg-[#3b82f6]/35 blur-[1px]" aria-hidden="true" />
      </div>

      {/* Frosted Offering Card */}
      <div className="glass-panel relative z-20 mr-16 mt-10 w-52 rounded-2xl p-4">
        <div className="h-2 w-28 rounded-full bg-[#dbeafe] mb-2" />
        <div className="h-2 w-20 rounded-full bg-[#e8f2ff] mb-4" />
        <div className="flex items-center gap-2 text-xs font-medium text-[#334155]">
          <Truck className="h-3.5 w-3.5 text-[#64748b]" aria-hidden="true" />
          <span>Offering to 3 drivers</span>
        </div>
      </div>
    </div>
  );
}

export function ShipmentLabelArt() {
  return (
    <div className="h-56 rounded-2xl border border-[#edf2f9] bg-gradient-to-br from-[#f8fbff] to-[#eef5ff] p-5 flex items-center justify-center gap-4">
      <div className="glass-tile w-44 rounded-xl p-3.5 text-[11px] space-y-2">
        <div className="flex items-center justify-between border-b border-[#e5ecf5] pb-2">
          <span className="font-semibold text-[#11151b]">10 Selected</span>
          <Printer className="h-3.5 w-3.5 text-[#2563eb]" aria-hidden="true" />
        </div>
        {['#1234 · Pickup', '#1235 · Warehouse', '#1236 · Delivery'].map((row) => (
          <div key={row} className="flex items-center gap-2 text-[#475569]">
            <Check className="h-3 w-3 text-[#2563eb] shrink-0" aria-hidden="true" />
            <span className="truncate">{row}</span>
          </div>
        ))}
      </div>

      <div className="glass-panel w-40 rounded-xl p-3.5 text-center">
        <p className="text-[10px] font-mono text-[#64748b]">AWB #MDB-4082</p>
        <svg viewBox="0 0 120 36" className="w-full h-9 my-2" aria-hidden="true">
          {[2, 6, 9, 14, 17, 23, 27, 30, 36, 40, 46, 51, 55, 62, 66, 70, 76, 80, 86, 92, 97, 102, 108, 113].map((x, idx) => (
            <rect key={x} x={x} y="0" width={idx % 3 === 0 ? 3.2 : 1.5} height="36" fill="#11151b" />
          ))}
        </svg>
        <p className="text-[11px] font-bold text-[#11151b]">COD: $64.00</p>
      </div>
    </div>
  );
}

export function HubInboundScanArt() {
  return (
    <div className="relative h-56 overflow-hidden rounded-2xl border border-[#edf2f9]">
      <img
        src={ASSETS.driverPod}
        alt="Courier scanning parcel barcode with smartphone"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 text-white">
        <div className="text-xs">
          <p className="font-semibold">Inbound Hub Scan</p>
          <p className="text-[11px] text-white/80">Auto-routes bin rack & logs return custody</p>
        </div>
        <span className="glass-panel rounded-lg px-2.5 py-1 text-[10px] font-semibold text-[#15803d] inline-flex items-center gap-1">
          <ScanLine className="h-3 w-3" aria-hidden="true" /> Scanned
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   5. DRIVER DUAL PHONE SHOWCASE (Matches reference image_5284e43b.png)
   ===================================================================== */
export function DriverDualPhoneArt() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#d7e7ff] bg-gradient-to-br from-[#e7f1ff] via-[#d7e8ff] to-[#c4dfff] pt-8 px-6 sm:pt-12 sm:px-10 pb-0">
      <div className="grid gap-10 lg:grid-cols-12 items-end">
        {/* Left copy + 3 glowing circular icons */}
        <div className="lg:col-span-4 pb-8 lg:pb-12">
          <h3 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#11151b]">Route Execution</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            Follow optimized routes and complete pickups and deliveries step by step.
          </p>

          <div className="mt-8 space-y-5">
            {[
              {icon: Navigation, label: 'Smart Navigation'},
              {icon: ScanLine, label: 'Pickup & Delivery by Scan'},
              {icon: Package, label: 'Bulk Load by Scan'},
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3.5">
                  <BlueOrbIcon><Icon className="h-4 w-4" aria-hidden="true" /></BlueOrbIcon>
                  <span className="text-xs font-semibold text-[#11151b]">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dual Translucent Icy-Blue iPhone Mockups */}
        <div className="lg:col-span-8 relative flex flex-col sm:flex-row items-center sm:items-end justify-center gap-5 pt-4">
          {/* Left Phone: Stop Sequence */}
          <div className="glass-phone-bezel relative w-64 rounded-t-[34px] p-2 pb-0">
            <div className="rounded-t-[26px] bg-white px-4 pt-3 pb-6 min-h-[370px]">
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#11151b] mb-3">
                <span>9:41</span>
                <span className="h-3.5 w-14 rounded-full bg-[#f1f5f9]" aria-hidden="true" />
                <span>5G</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-[#eef2f6]">
                <div>
                  <p className="text-xs font-bold text-[#11151b]">Route Name</p>
                  <p className="text-[10px] text-[#2563eb]">Started</p>
                </div>
                <ScanLine className="h-4 w-4 text-[#64748b]" aria-hidden="true" />
              </div>

              <div className="flex items-center gap-2 py-2 text-[9px] font-mono text-[#64748b]">
                <span>10 stops</span>
                <span>·</span>
                <span>1000 km</span>
                <span>·</span>
                <span>10:30</span>
              </div>

              <div className="space-y-2.5 mt-1 text-[10px]">
                <div className="rounded-lg border border-[#e5ecf5] bg-[#fafcff] p-2.5">
                  <div className="flex items-center gap-1.5 font-mono font-bold text-[#11151b]">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[#2563eb] text-white text-[9px]">1</span>
                    #123456789
                  </div>
                  <p className="text-[#64748b] mt-1">Delivery · Fragile parcel</p>
                  <p className="text-[#11151b] mt-0.5 font-medium">Name: John Leo</p>
                </div>
                {[
                  {n: '2', tag: 'Pickup'},
                  {n: '3', tag: 'Delivery'},
                  {n: '4', tag: 'Delivery'},
                ].map((s) => (
                  <div key={s.n} className="flex items-center gap-2 px-1 py-1.5 border-b border-[#f1f5f9] text-[#64748b]">
                    <span className="flex h-4 w-4 items-center justify-center rounded bg-[#e0edff] text-[#2563eb] font-mono text-[9px] font-bold">{s.n}</span>
                    <span className="rounded bg-[#f1f5f9] px-1.5 py-0.5 text-[9px]">{s.tag}</span>
                    <span className="h-2 flex-1 rounded bg-[#f1f5f9]" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Floating Frosted Action Menu overlapping between the two phones */}
          <div className="glass-panel hidden md:block absolute left-[44%] top-[22%] z-30 -translate-x-1/2 w-36 rounded-xl p-2 text-[11px] font-medium text-[#334155]">
            {['Bulk Load', 'Bulk Pickup', 'Bulk Delivery', 'Complete Route'].map((label) => (
              <div key={label} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#eff6ff]">
                <Check className="h-3 w-3 text-[#2563eb]" aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </div>

          {/* Right Phone: Active Stop + COD Banner */}
          <div className="glass-phone-bezel relative w-64 rounded-t-[34px] p-2 pb-0">
            <div className="rounded-t-[26px] bg-white px-4 pt-3 pb-6 min-h-[340px]">
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#11151b] mb-3">
                <span>9:41</span>
                <span className="h-3.5 w-14 rounded-full bg-[#f1f5f9]" aria-hidden="true" />
                <span>5G</span>
              </div>

              <p className="text-[10px] text-[#64748b]">Delivery · Stop 1 · 5 May 22:30</p>

              <div className="mt-2.5 rounded-lg bg-[#eff6ff] border border-[#dbeafe] px-3 py-2 text-xs font-semibold text-[#1e40af] flex items-center gap-2">
                <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                Get $20 from Receiver
              </div>

              <div className="mt-3 flex items-center gap-2 text-[11px] font-semibold">
                <span className="flex-1 rounded-lg bg-[#2563eb] py-2 text-center text-white inline-flex items-center justify-center gap-1 shadow-sm">
                  <Send className="h-3 w-3" aria-hidden="true" /> Navigate
                </span>
                <span className="flex-1 rounded-lg bg-[#e8f8f0] py-2 text-center text-[#15803d] inline-flex items-center justify-center gap-1">
                  <Check className="h-3 w-3" aria-hidden="true" /> Delivered
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fee2e2] text-[#dc2626]">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-4 space-y-2.5 text-[11px] border-t border-[#eef2f6] pt-3">
                <p className="text-[#475569]">Box is fragile</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#11151b]">John Leo</p>
                    <p className="text-[10px] text-[#64748b]">Receiver</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                      <Phone className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#dbeafe] text-[#2563eb]">
                      <Mail className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-[#eef2f6]">
                  <p className="text-[10px] text-[#64748b]">Status</p>
                  <p className="font-semibold text-[#2563eb]">Out For Delivery</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   6. ORDER ASSIGNMENT & PROOF OF DELIVERY (Matches reference image_ea3111bd.png)
   ===================================================================== */
export function DriverAssignmentArt() {
  return (
    <div className="relative h-64 overflow-hidden rounded-2xl border border-[#edf2f9] bg-gradient-to-b from-white to-[#f2f7ff] pt-4 px-4">
      {/* Translucent phone displaying real clean map */}
      <div className="glass-phone-bezel mx-auto h-48 w-64 rounded-t-[30px] p-1.5 pb-0">
        <div className="relative h-full overflow-hidden rounded-t-[24px] bg-[#edf3fa]">
          <img
            src={ASSETS.bentoMap}
            alt="Driver assignment map preview"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute top-3 inset-x-3 flex items-center justify-between text-[10px]">
            <span className="rounded-full bg-[#16a34a] px-2 py-0.5 font-semibold text-white">Duty</span>
            <span className="rounded-md bg-white/95 px-2 py-0.5 font-medium text-[#11151b] shadow-xs">Map | List</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/95 text-[#2563eb]">
              <Headphones className="h-3 w-3" aria-hidden="true" />
            </span>
          </div>
          <span className="absolute left-[32%] top-[44%] h-3 w-3 rounded-full bg-[#2563eb] border-2 border-white shadow" aria-hidden="true" />
          <span className="absolute right-[26%] top-[60%] h-3 w-3 rounded-full bg-[#2563eb] border-2 border-white shadow" aria-hidden="true" />
        </div>
      </div>

      {/* 3-card fanning carousel overlay */}
      <div className="absolute inset-x-3 bottom-3 z-20 flex items-end justify-center gap-2.5">
        <div className="hidden sm:block w-28 rounded-xl border border-[#e5ecf5] bg-white/75 p-2.5 text-[10px] opacity-65 shadow-sm">
          <p className="font-semibold text-[#64748b] truncate">Box · Demand</p>
          <p className="mt-2 font-mono font-bold text-[#11151b]">$16</p>
        </div>

        <div className="glass-panel w-60 rounded-2xl p-3.5 shadow-[0_18px_40px_-14px_rgba(37,99,235,0.28)]">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-bold text-[#11151b]">Food <span className="font-normal text-[#64748b] text-[10px] ml-1">On Demand</span></span>
          </div>
          <div className="space-y-1 text-[10px] text-[#64748b] mb-3">
            <p>• Pickup address</p>
            <p>• Dropoff address</p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-display text-base font-bold text-[#11151b] leading-none">$20</p>
              <p className="text-[9px] text-[#64748b]">Price</p>
            </div>
            <span className="text-[10px] font-mono text-[#64748b]">01:24</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e2e8f0] text-[#64748b]">
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="rounded-full bg-[#2563eb] px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm">
              Accept
            </span>
          </div>
        </div>

        <div className="hidden sm:block w-28 rounded-xl border border-[#e5ecf5] bg-white/80 p-2.5 text-[10px] opacity-75 shadow-sm">
          <p className="font-semibold text-[#11151b] truncate">Box · Demand</p>
          <p className="mt-2 font-mono font-bold text-[#11151b]">$24</p>
        </div>
      </div>
    </div>
  );
}

export function DriverPodArt() {
  const [podTab, setPodTab] = useState<'success' | 'failed'>('success');

  return (
    <div className="h-64 rounded-2xl border border-[#edf2f9] bg-gradient-to-b from-white to-[#f6faff] p-5 flex flex-col justify-center">
      <div className="mx-auto w-full max-w-xs space-y-4">
        {/* Success / Failed frosted switch */}
        <div className="grid grid-cols-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => setPodTab('success')}
            className={`rounded-md py-1.5 transition-colors ${
              podTab === 'success' ? 'bg-[#dcfce7] text-[#15803d]' : 'text-[#64748b]'
            }`}
          >
            Success
          </button>
          <button
            type="button"
            onClick={() => setPodTab('failed')}
            className={`rounded-md py-1.5 transition-colors ${
              podTab === 'failed' ? 'bg-[#fee2e2] text-[#b91c1c]' : 'text-[#64748b]'
            }`}
          >
            Failed
          </button>
        </div>

        {/* 3 Frosted square action tiles */}
        <div className="grid grid-cols-3 gap-2.5 text-center text-[11px] font-medium text-[#11151b]">
          <div className="glass-tile rounded-xl py-3">
            <PenTool className="h-4 w-4 mx-auto text-[#2563eb] mb-1" aria-hidden="true" />
            Signature
          </div>
          <div className="glass-tile rounded-xl py-3">
            <Camera className="h-4 w-4 mx-auto text-[#2563eb] mb-1" aria-hidden="true" />
            Photo
          </div>
          <div className="glass-tile rounded-xl py-3">
            <ScanLine className="h-4 w-4 mx-auto text-[#2563eb] mb-1" aria-hidden="true" />
            Barcode
          </div>
        </div>

        {/* Uploaded proofs: barcodes, cursive SVG signatures, REAL doorstep parcel photos */}
        <div>
          <p className="text-[10px] font-medium text-[#64748b] mb-2">Uploaded</p>
          <div className="flex items-center gap-2">
            {/* Mini barcode 1 */}
            <div className="glass-tile h-11 w-12 rounded-lg flex flex-col items-center justify-center p-1">
              <ScanLine className="h-4 w-4 text-[#15803d]" aria-hidden="true" />
              <span className="text-[7px] font-mono text-[#475569]">#123</span>
            </div>
            {/* Handwritten cursive SVG Signature 1 */}
            <div className="glass-tile h-11 w-14 rounded-lg flex items-center justify-center p-1">
              <svg viewBox="0 0 60 28" className="w-full h-full" aria-hidden="true">
                <path d="M8 20 C 14 4, 20 26, 28 12 C 32 6, 36 22, 42 14 C 46 8, 49 18, 54 15" fill="none" stroke="#11151b" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            {/* Real generated Doorstep Parcel Photos */}
            <img
              src={ASSETS.parcelA}
              alt="Doorstep cardboard parcel proof photo"
              referrerPolicy="no-referrer"
              className="h-11 w-12 rounded-lg object-cover border border-white shadow-sm"
            />
            <img
              src={ASSETS.parcelB}
              alt="Entrance glass parcel proof photo"
              referrerPolicy="no-referrer"
              className="h-11 w-12 rounded-lg object-cover border border-white shadow-sm"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   7. CUSTOMER PORTAL & MOBILE TRACKING (Matches reference image_6ba5bf85.png)
   ===================================================================== */
export function CustomerPortalShowcaseArt() {
  const [phoneTab, setPhoneTab] = useState<'ongoing' | 'scheduled' | 'history'>('ongoing');

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#d7e7ff] bg-gradient-to-br from-[#e9f2ff] via-[#d7e9ff] to-[#bedbff] pt-8 px-6 sm:pt-12 sm:px-10 pb-0">
      <div className="grid gap-10 lg:grid-cols-12 items-end">
        <div className="lg:col-span-4 pb-8 lg:pb-12">
          <h3 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#11151b]">
            Booking & Tracking Orders
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
            Let business clients book orders, track deliveries, receive updates, and manage invoices in one clean branded app.
          </p>

          <div className="mt-8 space-y-4">
            {[
              {icon: MonitorIcon, label: 'Web Portal'},
              {icon: Smartphone, label: 'Android App'},
              {icon: Smartphone, label: 'iOS App'},
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3.5">
                  <BlueOrbIcon><Icon className="h-4 w-4" aria-hidden="true" /></BlueOrbIcon>
                  <span className="text-xs font-semibold text-[#11151b]">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Booking Window + Overlapping iPhone */}
        <div className="lg:col-span-8 flex flex-col sm:flex-row items-center sm:items-end justify-center gap-4">
          <div className="glass-phone-bezel w-full max-w-[300px] rounded-t-2xl p-2 pb-0">
            <div className="rounded-t-xl bg-white p-4 pb-6 min-h-[340px]">
              <div className="flex items-center gap-1.5 mb-3" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                <span className="h-2 w-2 rounded-full bg-[#28c840]" />
              </div>

              <div className="rounded-lg border border-[#e5ecf5] bg-[#f8fafc] px-3 py-2 text-xs font-semibold text-[#11151b]">
                Parcel · Express
              </div>

              <div className="mt-3 space-y-2 text-[10px]">
                <div className="rounded-lg border border-[#e5ecf5] px-3 py-2 text-[#64748b]">
                  <span className="font-semibold text-[#11151b] block">Pickup *</span>
                  Search and select address
                </div>
                <div className="rounded-lg border border-[#e5ecf5] px-3 py-2 text-[#64748b]">
                  <span className="font-semibold text-[#11151b] block">Dropoff *</span>
                  Search and select address
                </div>
              </div>

              <p className="mt-4 mb-2 text-[10px] font-semibold text-[#11151b]">Vehicle *</p>
              <div className="space-y-2 text-[11px]">
                {[
                  {kind: 'bike' as const, name: 'Bike', cap: 'Capacity 12 kg'},
                  {kind: 'pickup' as const, name: 'Pickup', cap: 'Capacity 120 kg'},
                  {kind: 'van' as const, name: 'Van', cap: 'Capacity 450 kg'},
                  {kind: 'truck' as const, name: 'Truck', cap: 'Capacity 2,500 kg'},
                ].map((v) => (
                  <div key={v.name} className="flex items-center justify-between gap-2 rounded-lg border border-[#eef2f6] px-2.5 py-1.5">
                    <div className="flex items-center gap-2.5">
                      <VehicleIllustration kind={v.kind} />
                      <div>
                        <p className="font-semibold text-[#11151b] leading-none">{v.name}</p>
                        <p className="text-[9px] text-[#64748b] mt-0.5">{v.cap}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-[#94a3b8]" aria-hidden="true" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="glass-phone-bezel w-64 rounded-t-[34px] p-2 pb-0 shrink-0">
            <div className="rounded-t-[26px] bg-white px-4 pt-3 pb-6 min-h-[370px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-[10px] font-semibold text-[#11151b] mb-3">
                  <span>9:41</span>
                  <span className="h-3.5 w-14 rounded-full bg-[#f1f5f9]" aria-hidden="true" />
                  <span>5G</span>
                </div>

                <div className="grid grid-cols-3 rounded-lg bg-[#f1f5f9] p-0.5 text-[10px] font-medium mb-3">
                  {(['ongoing', 'scheduled', 'history'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setPhoneTab(t)}
                      className={`rounded-md py-1 capitalize transition-colors ${
                        phoneTab === t ? 'bg-white text-[#11151b] shadow-xs' : 'text-[#64748b]'
                      }`}
                    >
                      {t === 'ongoing' ? 'On Going' : t}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5 text-[10px]">
                  {[
                    {title: 'Box', status: 'Pickup Routed', tone: 'text-[#2563eb]'},
                    {title: 'Document', status: 'Ready For Pickup', tone: 'text-[#0284c7]'},
                    {title: 'Furniture', status: 'At Warehouse', tone: 'text-[#d97706]'},
                    {title: 'Gift', status: 'Out For Delivery', tone: 'text-[#15803d]'},
                  ].map((o) => (
                    <div key={o.title} className="rounded-xl border border-[#eef2f6] bg-[#fafcff] p-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#11151b]">{o.title}</span>
                        <span className={`font-semibold text-[9px] ${o.tone}`}>{o.status}</span>
                      </div>
                      <p className="text-[9px] text-[#64748b] mt-1">Al Olaya District · 2 May 22:30</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-[#eef2f6] grid grid-cols-3 text-center text-[9px] font-medium text-[#64748b]">
                <span>New</span>
                <span className="text-[#2563eb]">Orders</span>
                <span>Profile</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonitorIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <rect x="2" y="4" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 18v3" />
    </svg>
  );
}

export function SmartNotificationsArt() {
  const channels = [
    {icon: MessageSquare, name: 'WhatsApp', text: 'Your parcel is 15 mins away.', time: '2m ago', tone: 'text-[#15803d] bg-[#ecfdf3]'},
    {icon: Smartphone, name: 'SMS Alert', text: 'Track live: track.yourbrand.com/1234', time: '14m ago', tone: 'text-[#2563eb] bg-[#eff6ff]'},
    {icon: Mail, name: 'Email', text: 'Delivered with signed POD attached.', time: 'Now', tone: 'text-[#64748b] bg-[#f1f5f9]'},
  ];

  return (
    <div className="h-56 rounded-2xl border border-[#edf2f9] bg-gradient-to-b from-white to-[#f4f8ff] p-5 flex flex-col justify-center gap-2.5">
      {channels.map((c) => {
        const Icon = c.icon;
        return (
          <div key={c.name} className="glass-tile flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${c.tone}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#11151b]">{c.name}</p>
                <p className="text-[11px] text-[#64748b] truncate">{c.text}</p>
              </div>
            </div>
            <span className="text-[10px] font-mono text-[#94a3b8] shrink-0">{c.time}</span>
          </div>
        );
      })}
    </div>
  );
}

export function BulkImportArt() {
  const batches = [
    {time: '25 Jan, 11:09', label: 'Uploading', color: 'bg-[#dbeafe] text-[#1d4ed8]', file: 'On-Demand'},
    {time: '25 Jan, 11:09', label: 'Processing', color: 'bg-[#fef3c7] text-[#b45309]', file: 'Pickup Only'},
    {time: '25 Jan, 11:08', label: 'Finished', color: 'bg-[#dcfce7] text-[#15803d]', file: '240 Orders'},
    {time: '25 Jan, 11:04', label: 'Draft', color: 'bg-[#f1f5f9] text-[#475569]', file: 'Hub Batch'},
  ];

  return (
    <div className="h-56 rounded-2xl border border-[#edf2f9] bg-gradient-to-b from-white to-[#f4f8ff] p-5 flex items-center justify-center gap-3">
      <div className="glass-tile w-full rounded-xl p-3.5 divide-y divide-[#f1f5f9] text-[11px]">
        {batches.map((b) => (
          <div key={b.label} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
            <span className="font-mono text-[10px] text-[#64748b]">{b.time}</span>
            <span className={`rounded px-2 py-0.5 text-[10px] font-semibold ${b.color}`}>{b.label}</span>
            <span className="text-[#475569]">{b.file}</span>
          </div>
        ))}
      </div>
      <div className="hidden sm:flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#bbf7d0] bg-[#ecfdf3] text-[#15803d] text-[10px] font-semibold shadow-sm">
        <UploadCloud className="h-6 w-6 mb-1" aria-hidden="true" />
        CSV / Excel
      </div>
    </div>
  );
}

/* =====================================================================
   8. INTEGRATIONS ORBITAL CLOUD (Matches reference image_ace9f9c8.png)
   ===================================================================== */
export function IntegrationsHubArt() {
  const logos = [
    {label: 'S', sub: 'Shopify', x: '50%', y: '14%', color: 'text-[#5e8e3e] font-bold'},
    {label: 'FOODICS', x: '37%', y: '21%', color: 'text-[#5b21b6] font-extrabold text-[10px] tracking-wider'},
    {label: 'ezCater', x: '63%', y: '21%', color: 'text-[#16a34a] font-bold text-[11px]'},
    {label: 'Maps', x: '25%', y: '37%', color: 'text-[#2563eb] font-bold text-[11px]'},
    {label: 'Zapiet', x: '75%', y: '35%', color: 'text-[#11151b] font-bold text-[12px]'},
    {label: 'VIP VOIP', x: '36%', y: '51%', color: 'text-[#0284c7] font-bold text-[10px]'},
    {label: 'PayPal', x: '67%', y: '51%', color: 'text-[#003087] font-extrabold text-[12px] italic'},
    {label: 'bux', x: '13%', y: '52%', color: 'text-[#ea580c] font-bold text-[12px]'},
    {label: 'Twilio', x: '86%', y: '52%', color: 'text-[#dc2626] font-bold text-[11px]'},
    {label: 'Apple Maps', x: '25%', y: '67%', color: 'text-[#11151b] font-semibold text-[10px]'},
    {label: 'Salla', x: '76%', y: '69%', color: 'text-[#059669] font-bold text-[11px]'},
    {label: 'Woo', x: '38%', y: '81%', color: 'text-[#7e22ce] font-extrabold text-[13px]'},
    {label: 'stripe', x: '50%', y: '85%', color: 'text-[#635bff] font-extrabold text-[13px]'},
    {label: 'Mail', x: '62%', y: '81%', color: 'text-[#dc2626] font-bold text-[11px]'},
  ];

  return (
    <div className="relative mx-auto h-80 sm:h-96 max-w-4xl overflow-hidden">
      {/* Radiant soft oval ambient sky glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 inset-y-8 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(214,234,255,0.75)_0%,rgba(235,245,255,0.35)_55%,transparent_75%)] blur-2xl"
      />

      {/* Giant glowing frosted center sphere */}
      <div className="glass-orb-blue absolute left-1/2 top-1/2 z-20 flex h-28 w-28 sm:h-36 sm:w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full">
        <MandoobCubeMark className="h-12 w-12 sm:h-16 sm:w-16" />
      </div>

      {/* Pure white glass logo spheres */}
      {logos.map((l) => (
        <div
          key={l.label}
          style={{left: l.x, top: l.y}}
          className={`glass-orb absolute z-10 flex h-14 w-14 sm:h-16 sm:w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full px-1 text-center leading-none ${l.color}`}
        >
          {l.label === 'S' ? (
            <span className="text-xl font-extrabold text-[#5e8e3e]">S</span>
          ) : (
            <span>{l.label}</span>
          )}
        </div>
      ))}
    </div>
  );
}

/* =====================================================================
   9. WHITE-LABEL 9-TILE GRID (Matches reference image_e2185f6e.png)
   ===================================================================== */
export function WhiteLabelGridArt() {
  return (
    <div className="grid gap-5 md:grid-cols-3 items-stretch">
      {/* Column 1: Your Logo + Your Services */}
      <div className="flex flex-col gap-5">
        <div className="wl-card-bg rounded-2xl p-6">
          {/* Translucent overlapping frosted blue shapes */}
          <div className="relative h-14 w-16 mb-3" aria-hidden="true">
            <span className="absolute left-0 top-2 h-9 w-9 rounded-lg bg-[#93c5fd]/55 border border-white/80 backdrop-blur-sm shadow-sm" />
            <span className="absolute left-4 top-0 h-9 w-9 rounded-full bg-[#60a5fa]/45 border border-white/80 backdrop-blur-sm shadow-sm" />
          </div>
          <h3 className="text-base font-bold text-[#11151b]">Your Logo</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
            Display your own brand logo across the entire courier software.
          </p>
        </div>

        <div className="wl-card-bg rounded-2xl p-6 flex-1">
          <h3 className="text-base font-bold text-[#11151b]">Your Services</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
            Offer and manage your own delivery services with branded icons.
          </p>
          <div className="mt-5 space-y-2.5">
            {[
              {title: 'Express', desc: 'Delivers within an hour', icon: Package},
              {title: 'Same-Day / Next-Day', desc: 'Delivers within 24/48 hours', icon: Truck},
              {title: 'Scheduled', desc: 'Choose exact time window', icon: Clock},
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="glass-tile flex items-center gap-3 rounded-xl px-3.5 py-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e8f2ff] text-[#2563eb]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#11151b]">{s.title}</p>
                    <p className="text-[10px] text-[#64748b] truncate">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Column 2: Your Colors (color wheel + frosted cursor) + Your Language */}
      <div className="flex flex-col gap-5">
        <div className="wl-card-bg rounded-2xl p-6 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-[#11151b]">Your Colors</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
              Customize the delivery platform with your brand colors.
            </p>
          </div>

          <div className="relative mx-auto my-6 h-40 w-40">
            <svg viewBox="0 0 160 160" className="h-full w-full" aria-hidden="true">
              {/* Crisp 8-segment donut color wheel */}
              <circle cx="80" cy="80" r="56" fill="none" stroke="#99f6e4" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="0" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#fca5a5" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-44" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#f87171" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-88" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#fb923c" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-132" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#fcd34d" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-176" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#60a5fa" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-220" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#818cf8" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-264" />
              <circle cx="80" cy="80" r="56" fill="none" stroke="#6ee7b7" strokeWidth="26" strokeDasharray="44 308" strokeDashoffset="-308" />
            </svg>
            {/* Translucent frosted glass pointer cursor hovering over wheel */}
            <svg
              viewBox="0 0 44 44"
              className="absolute right-0 bottom-3 h-11 w-11 drop-shadow-md"
              aria-hidden="true"
            >
              <path
                d="M10 8 L36 22 L23 26 L18 39 Z"
                fill="rgba(255,255,255,0.82)"
                stroke="#bfdbfe"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <span className="glass-orb-blue absolute -right-3 top-14 h-6 w-6 rounded-full rounded-tr-none -rotate-45" aria-hidden="true" />
          </div>
        </div>

        <div className="wl-card-bg rounded-2xl p-6">
          <div className="flex flex-wrap gap-1.5 mb-4">
            {['English', 'French', 'Arabic (RTL)', 'Spanish', 'Hindi', 'Turkish', 'Urdu'].map((lang) => (
              <span key={lang} className="rounded-md bg-[#e8f1fd] px-2.5 py-1 text-[10px] font-medium text-[#334155]">
                {lang}
              </span>
            ))}
          </div>
          <h3 className="text-base font-bold text-[#11151b]">Your Language</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#64748b]">
            Provide courier software in your team’s preferred languages.
          </p>
        </div>
      </div>

      {/* Column 3: Your Domain + Your Vehicles */}
      <div className="flex flex-col gap-5">
        <div className="wl-card-bg rounded-2xl p-6">
          <div className="glass-tile mb-5 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-medium text-[#334155]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
              <Lock className="h-3 w-3" aria-hidden="true" />
            </span>
            <span className="font-mono">
              <span className="text-[#64748b]">manage.</span>
              <strong className="text-[#11151b]">yourdomain.com</strong>
            </span>
          </div>
          <h3 className="text-base font-bold text-[#11151b]">Your Domain</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
            Use your own domain for dispatch console, customer portal, and mobile apps.
          </p>
        </div>

        <div className="wl-card-bg rounded-2xl p-6 flex-1">
          <h3 className="text-base font-bold text-[#11151b]">Your Vehicles</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#64748b]">
            Define vehicle classes, capacity rules, and pricing per fleet type.
          </p>
          <div className="mt-5 space-y-2.5">
            {[
              {kind: 'bike' as const, name: 'Bike', desc: 'Small boxes & express'},
              {kind: 'pickup' as const, name: 'Car', desc: 'Medium parcels'},
              {kind: 'truck' as const, name: 'Truck / Van', desc: 'Heavy & hub cargo'},
            ].map((v) => (
              <div key={v.name} className="glass-tile flex items-center gap-3 rounded-xl px-3.5 py-2.5">
                <VehicleIllustration kind={v.kind} />
                <div>
                  <p className="text-xs font-semibold text-[#11151b]">{v.name}</p>
                  <p className="text-[10px] text-[#64748b]">{v.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 3 clean customization tiles */}
      <div className="wl-card-bg rounded-2xl p-5">
        <p className="text-xs font-bold text-[#11151b]">Custom Zones</p>
        <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
          Per country · Per city · Overlapping polygons · Branch routing
        </p>
      </div>
      <div className="wl-card-bg rounded-2xl p-5">
        <p className="text-xs font-bold text-[#11151b]">Driver Working Types</p>
        <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
          Commission · Fixed income · Rider teams · COD wallet limits
        </p>
      </div>
      <div className="wl-card-bg rounded-2xl p-5">
        <p className="text-xs font-bold text-[#11151b]">Custom Pricing Engine</p>
        <p className="mt-1 text-xs text-[#64748b] leading-relaxed">
          Distance-based · Zone-based · Vehicle tier · Return fees
        </p>
      </div>
    </div>
  );
}
