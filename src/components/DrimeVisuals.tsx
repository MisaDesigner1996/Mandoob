import {useState} from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Copy,
  Link2,
  Lock,
  MapPin,
  MessageSquare,
  Package,
  Route,
  ScanLine,
  ShieldCheck,
  Smartphone,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import heroVanImg from '../assets/images/mandoob_hero_dispatch_1797630567994.jpg';
import hubSortingImg from '../assets/images/mandoob_hub_sorting_1797630567582.jpg';
import driverPodImg from '../assets/images/mandoob_driver_pod_1797630568487.jpg';
import fleetRouteImg from '../assets/images/mandoob_fleet_route_1797630567608.jpg';
import parcelDoorstepImg from '../assets/images/mandoob_parcel_doorstep_a_1797632063220.jpg';
import driverPinA from '../assets/images/mandoob_driver_pin_a_1797632063948.jpg';
import driverPinB from '../assets/images/mandoob_driver_pin_b_1797632064503.jpg';

/* =====================================================================
   Drime-style Geometric 4-Leaf Clover Brand Mark for Mandoob
   ===================================================================== */
export function DrimeCloverMark({className = 'h-6 w-6'}: {className?: string}) {
  return (
    <svg viewBox="0 0 28 28" className={className} fill="currentColor" aria-hidden="true">
      <rect x="2" y="2" width="10.5" height="10.5" rx="3.2" transform="rotate(-8 7.25 7.25)" />
      <rect x="15.5" y="2" width="10.5" height="10.5" rx="3.2" transform="rotate(8 20.75 7.25)" />
      <rect x="2" y="15.5" width="10.5" height="10.5" rx="3.2" transform="rotate(8 7.25 20.75)" />
      <rect x="15.5" y="15.5" width="10.5" height="10.5" rx="3.2" transform="rotate(-8 20.75 20.75)" />
    </svg>
  );
}

/* =====================================================================
   Tiny Drime-style Cursor Pin Tag (Name + Circular Courier Portrait)
   ===================================================================== */
function DrimeCursorBadge({
  name,
  bg,
  textColor = '#032417',
  avatar,
  className = '',
}: {
  name: string;
  bg: string;
  textColor?: string;
  avatar: string;
  className?: string;
}) {
  return (
    <div className={`pointer-events-none select-none inline-flex items-center gap-1.5 ${className}`}>
      <svg viewBox="0 0 14 14" className="h-3.5 w-3.5 -mr-1 -mt-4 drop-shadow-sm" aria-hidden="true">
        <path
          d="M1.5 1.5L12.5 6.2L7.4 7.8L5.6 12.8L1.5 1.5Z"
          fill={bg}
          stroke="#ffffff"
          strokeWidth="1.2"
        />
      </svg>
      <span
        className="inline-flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 text-[11px] font-semibold shadow-[0_8px_20px_-6px_rgba(2,36,23,0.28)]"
        style={{backgroundColor: bg, color: textColor}}
      >
        <img
          src={avatar}
          alt=""
          referrerPolicy="no-referrer"
          className="h-4.5 w-4.5 rounded-full object-cover ring-1 ring-white/90"
        />
        {name}
      </span>
    </div>
  );
}

/* =====================================================================
   1. HERO COLLAGE (Overlapping crisp white Mandoob dispatch screens)
   ===================================================================== */
export function DrimeHeroCollage() {
  return (
    <div className="relative mx-auto mt-10 sm:mt-16 max-w-[1040px] px-1 sm:px-6 pb-2 sm:pb-4">
      <div className="relative flex items-center justify-center sm:min-h-[410px]">
        {/* Left tilted secondary panel — Hub Barcode Scan */}
        <div className="hidden md:flex flex-col absolute left-[0%] top-[14%] w-[270px] h-[270px] rounded-2xl border border-white/15 bg-[#f7faf8] shadow-[0_28px_60px_-18px_rgba(0,0,0,0.5)] -rotate-[4deg] overflow-hidden text-left z-10 anim-float-b">
          <div className="flex items-center justify-between border-b border-[#e5ebe7] px-3.5 py-2.5 bg-white">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#061b12]">
              <ScanLine className="h-3.5 w-3.5 text-[#17a34a]" aria-hidden="true" />
              Hub Sort Queue
            </span>
            <span className="text-[10px] font-medium text-[#55695f]">Rack B</span>
          </div>
          <div className="p-3 space-y-2 flex-1">
            {[
              {id: 'MDB-4082', status: 'Verified', zone: 'Al Olaya'},
              {id: 'MDB-4085', status: 'Bagged', zone: 'West Bay'},
              {id: 'MDB-4091', status: 'Out', zone: 'North Hub'},
              {id: 'MDB-4094', status: 'Verified', zone: 'Central'},
            ].map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg bg-white border border-[#e6ece8] px-2.5 py-2 text-[10.5px]"
              >
                <div>
                  <p className="font-semibold text-[#061b12] tabular-nums">{row.id}</p>
                  <p className="text-[9.5px] text-[#5c7066]">{row.zone}</p>
                </div>
                <span className="text-[9.5px] font-semibold text-[#15803d] bg-[#dcfce7] px-2 py-0.5 rounded-full">
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right tilted secondary panel — Branded Customer Tracking */}
        <div className="hidden md:flex flex-col absolute right-[0%] top-[16%] w-[265px] h-[258px] rounded-2xl border border-white/15 bg-white shadow-[0_28px_60px_-18px_rgba(0,0,0,0.5)] rotate-[3.5deg] overflow-hidden text-left z-10 anim-float-a">
          <div className="relative h-28 w-full overflow-hidden">
            <img
              src={fleetRouteImg}
              alt="Aerial view of active courier delivery vans"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#022417]/65 via-transparent to-transparent" />
            <span className="absolute bottom-2 left-3 text-[10px] font-semibold text-white">
              Live Tracking · 12 min away
            </span>
          </div>
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <img
                src={driverPinB}
                alt="Assigned courier Omar"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full object-cover ring-2 ring-[#dcfce7]"
              />
              <div>
                <p className="text-[11px] font-semibold text-[#061b12]">Omar Khalid</p>
                <p className="text-[9.5px] text-[#5c7066]">Express Van · #R-14</p>
              </div>
            </div>
            <div className="h-1.5 rounded-full bg-[#e6ece8] overflow-hidden">
              <div className="h-full w-4/5 rounded-full bg-[#2ed14b]" />
            </div>
            <p className="text-[10px] text-[#4c6156]">WhatsApp &amp; SMS alerts delivered</p>
          </div>
        </div>

        {/* CENTER MAIN WHITE DISPATCH WORKSPACE WINDOW */}
        <div className="relative z-20 w-full max-w-[680px] rounded-2xl border border-white/80 bg-white shadow-[0_32px_80px_-20px_rgba(0,0,0,0.62)] overflow-hidden text-left">
          {/* Top app bar */}
          <div className="flex items-center justify-between border-b border-[#e8eeea] bg-[#fbfdfb] px-3.5 sm:px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <DrimeCloverMark className="h-4.5 w-4.5 shrink-0 text-[#35d64f]" />
              <span className="text-[12px] font-bold tracking-tight text-[#061b12]">Mandoob</span>
              <span className="hidden sm:inline text-[11px] text-[#7a8c82] truncate">/ Central Hub Dispatch</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#061b12] px-2.5 py-0.5 text-[10px] font-semibold text-[#dfff70]">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Live fleet
              </span>
              <img
                src={driverPinA}
                alt="Operations lead avatar"
                referrerPolicy="no-referrer"
                className="h-6 w-6 rounded-full object-cover ring-1 ring-[#d1dbd4]"
              />
            </div>
          </div>

          {/* Interior 2-column dispatch dashboard */}
          <div className="grid sm:grid-cols-12">
            {/* Compact left rail */}
            <aside className="hidden sm:flex sm:col-span-3 flex-col gap-1 border-r border-[#edf2ee] bg-[#f8fbf9] p-3 text-[11px] text-[#4c6156]">
              {[
                {icon: Route, label: 'Routes', active: true},
                {icon: Package, label: 'Orders', active: false},
                {icon: ScanLine, label: 'Hub Scan', active: false},
                {icon: Wallet, label: 'COD Desk', active: false},
                {icon: Users, label: 'Merchants', active: false},
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 font-medium ${
                      item.active ? 'bg-[#e6f9ea] text-[#05351b] font-semibold' : ''
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                );
              })}

              <div className="mt-4 rounded-xl bg-white border border-[#e3ebe5] p-2.5">
                <p className="text-[9.5px] text-[#6a7d73]">Today’s COD</p>
                <p className="text-[14px] font-bold text-[#061b12] tabular-nums">$4,820</p>
                <p className="text-[9.5px] font-medium text-[#15803d]">100% matched</p>
              </div>
            </aside>

            {/* Main workspace grid */}
            <div className="sm:col-span-9 p-3 sm:p-4 space-y-3">
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                {[
                  {label: 'Active Orders', val: '1,248'},
                  {label: 'On-Time SLA', val: '96.8%'},
                  {label: 'Riders Live', val: '142'},
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-xl bg-[#f5faf6] border border-[#e6efe8] p-2 sm:p-2.5 min-w-0">
                    <p className="text-[9px] sm:text-[9.5px] text-[#5e7368] truncate">{kpi.label}</p>
                    <p className="mt-0.5 text-[13.5px] sm:text-[18px] font-bold tracking-tight text-[#061b12] tabular-nums">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-7 relative rounded-xl overflow-hidden border border-[#e4ece6] aspect-[16/9] sm:aspect-[16/10]">
                  <img
                    src={heroVanImg}
                    alt="Electric courier van outside modern logistics hub"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#022417]/70 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-semibold text-white">
                    <span>Morning Fleet · Zone A</span>
                    <span className="rounded bg-[#3ee059] px-1.5 py-0.5 text-[9px] font-bold text-[#032417]">
                      14/16 done
                    </span>
                  </div>
                </div>
                <div className="sm:col-span-5 rounded-xl bg-[#e3ff78] p-3 flex flex-row sm:flex-col items-center sm:items-stretch justify-between gap-2 text-[#032417]">
                  <div className="flex items-center gap-1.5 sm:justify-between shrink-0">
                    <span className="text-[10px] font-semibold">White-Label</span>
                    <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                  </div>
                  <p className="text-[11px] sm:text-[12px] font-bold leading-snug text-right sm:text-left">
                    Your logo on every link &amp; app
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e4ece6] bg-[#fafcfa] px-3 py-2 text-[10.5px]">
                <span className="font-semibold text-[#061b12]">Auto-assign Rule · Express Zone B</span>
                <span className="font-medium text-[#15803d]">Active · 1.4s match</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating green icon badges & status chips matching Drime's signature hero energy */}
        <div className="anim-float-a hidden lg:flex absolute left-[24%] -top-4 z-30 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-[0_14px_30px_-8px_rgba(0,0,0,0.42)] text-[11px] font-semibold text-[#061b12]">
          <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#35d64f] text-[#032417]">
            <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
          </span>
          COD shift matched
        </div>

        <div className="anim-float-b hidden lg:flex absolute right-[21%] -top-5 z-30 h-11 w-11 items-center justify-center rounded-xl bg-[#3be057] text-[#022417] shadow-[0_16px_30px_-8px_rgba(59,224,87,0.5)] rotate-6">
          <Package className="h-5 w-5" aria-hidden="true" />
        </div>

        <DrimeCursorBadge
          name="Tariq"
          bg="#3be057"
          avatar={driverPinA}
          className="anim-float-a hidden lg:inline-flex absolute left-[18%] bottom-6 z-30"
        />

        <DrimeCursorBadge
          name="Omar"
          bg="#dfff66"
          avatar={driverPinB}
          className="anim-float-b hidden lg:inline-flex absolute right-[13%] top-[36%] z-30"
        />

        <div className="anim-float-b hidden lg:flex absolute right-[19%] bottom-5 z-30 items-center gap-1.5 rounded-full bg-[#06291b] border border-white/15 px-3 py-1.5 shadow-xl text-[10.5px] font-semibold text-white">
          <Lock className="h-3 w-3 text-[#41e359]" aria-hidden="true" />
          <span>OTP proof verified</span>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   2. DYNAMIC ILLUSTRATION CARD INSIDE LIME TAB BANNER (Drime padlock style)
   ===================================================================== */
export function DrimeLimeFeatureArt({tab}: {tab: 'dispatch' | 'drivers' | 'hubs' | 'cod'}) {
  if (tab === 'drivers') {
    return (
      <div
        key="art-drivers"
        className="tab-pane-anim relative flex h-full min-h-[240px] sm:min-h-[260px] items-center justify-center rounded-xl bg-gradient-to-br from-[#efffb3] via-[#d9ff70] to-[#c6ff6a] p-5 sm:p-6 overflow-hidden"
      >
        <div className="relative w-full max-w-[184px] rounded-[26px] border-[4px] border-[#032417] bg-white p-3 shadow-[0_24px_50px_-14px_rgba(2,36,23,0.3)] text-left hover-lift">
          <div className="mx-auto mb-2.5 h-2 w-10 rounded-full bg-[#032417]" aria-hidden="true" />
          <div className="rounded-xl bg-[#e6fce9] p-2.5 text-[#043018]">
            <p className="text-[9.5px] font-semibold">Next Stop · 1.2 km</p>
            <p className="text-[12px] font-bold mt-0.5 tabular-nums">#MDB-4082</p>
            <p className="text-[9px] text-[#285e3c] mt-0.5">Collect $64.00 COD</p>
          </div>
          <div className="mt-2.5 space-y-1.5">
            <div className="flex items-center justify-between rounded-lg bg-[#f3f7f4] px-2.5 py-1.5 text-[9.5px] font-semibold text-[#061b12]">
              <span>Scan barcode</span>
              <ScanLine className="h-3 w-3 text-[#15803d]" aria-hidden="true" />
            </div>
            <div className="rounded-lg bg-[#35d64f] py-1.5 text-center text-[9.5px] font-bold text-[#032417]">
              Complete Delivery
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'hubs') {
    return (
      <div
        key="art-hubs"
        className="tab-pane-anim relative flex h-full min-h-[240px] sm:min-h-[260px] items-center justify-center rounded-xl bg-gradient-to-br from-[#efffb3] via-[#d9ff70] to-[#c6ff6a] p-5 sm:p-6 overflow-hidden"
      >
        <div className="relative w-full max-w-[236px] rounded-2xl bg-white p-4 shadow-[0_24px_50px_-14px_rgba(2,36,23,0.28)] text-left hover-lift">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#061b12]">
              <ScanLine className="h-4 w-4 text-[#16a34a]" aria-hidden="true" />
              Sorting Scan
            </span>
            <span className="text-[10px] font-semibold text-[#15803d]">4 hubs</span>
          </div>
          <div className="space-y-2.5">
            {[
              {rack: 'Rack A-04', count: '128 parcels', pct: 'w-4/5'},
              {rack: 'Rack B-11', count: '94 parcels', pct: 'w-3/5'},
              {rack: 'Express Cage', count: '42 parcels', pct: 'w-2/3'},
            ].map((item) => (
              <div key={item.rack} className="space-y-1">
                <div className="flex justify-between text-[9.5px] font-medium text-[#061b12]">
                  <span>{item.rack}</span>
                  <span className="text-[#51685c] tabular-nums">{item.count}</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#e5ece7] overflow-hidden">
                  <div className={`h-full rounded-full bg-[#2ed14b] transition-all duration-500 ${item.pct}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'cod') {
    return (
      <div
        key="art-cod"
        className="tab-pane-anim relative flex h-full min-h-[240px] sm:min-h-[260px] items-center justify-center rounded-xl bg-gradient-to-br from-[#efffb3] via-[#d9ff70] to-[#c6ff6a] p-5 sm:p-6 overflow-hidden"
      >
        <div className="relative flex flex-col items-center hover-lift">
          <div className="h-14 w-24 rounded-t-full border-[11px] border-b-0 border-[#4ee565] -mb-2 shadow-sm" aria-hidden="true" />
          <div className="relative flex flex-col items-center justify-center w-44 h-32 rounded-[26px] bg-gradient-to-b from-[#45e25f] to-[#1fc241] shadow-[0_26px_44px_-12px_rgba(14,104,38,0.42)] text-[#022417]">
            <Wallet className="h-8 w-8 mb-1" aria-hidden="true" />
            <p className="text-[18px] font-bold tabular-nums">$4,820</p>
            <p className="text-[10px] font-semibold opacity-85">3-party COD matched</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      key="art-dispatch"
      className="tab-pane-anim relative flex h-full min-h-[240px] sm:min-h-[260px] items-center justify-center rounded-xl bg-gradient-to-br from-[#f2ffbf] via-[#e2ff80] to-[#d0ff6a] p-5 sm:p-6 overflow-hidden"
    >
      <div className="relative flex flex-col items-center hover-lift">
        <div
          aria-hidden="true"
          className="h-16 w-24 rounded-t-full border-[14px] border-b-0 border-[#8df89f] -mb-2"
        />
        <div className="relative flex flex-col items-center justify-center w-44 h-32 rounded-[28px] bg-gradient-to-b from-[#6ef284] via-[#34dc52] to-[#1fc241] shadow-[0_28px_50px_-14px_rgba(12,112,38,0.45)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#022417] text-[#a7ff70] shadow-inner">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="mt-2 text-[10px] font-bold tracking-tight text-[#022417]">
            White-Label Protected
          </span>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   3. ALTERNATING SPLIT VISUALS (Drime's 3 crisp photo + floating UI frames)
   ===================================================================== */
export function DrimeWorkspacePhotoCard() {
  return (
    <div className="relative overflow-hidden rounded-[22px] aspect-[4/3.4] sm:aspect-[4/3.1] bg-[#ebf4ee] hover-lift">
      <img
        src={hubSortingImg}
        alt="Courier operations team inside modern sorting facility"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[#022417]/15" />

      {/* Centered floating workspace switcher card mirroring Drime Row 1 */}
      <div className="absolute inset-x-3 sm:inset-x-10 lg:inset-x-12 top-1/2 -translate-y-1/2 rounded-2xl bg-white/95 backdrop-blur-md p-3 sm:p-4 shadow-[0_24px_60px_-16px_rgba(2,36,23,0.45)] border border-white/80 text-left">
        <div className="flex items-center gap-2.5 border-b border-[#e8eeea] pb-2.5 sm:pb-3 mb-2.5 sm:mb-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#35d64f] text-[#022417]">
            <DrimeCloverMark className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[12.5px] font-bold text-[#061b12] truncate">Central Dispatch</p>
            <p className="text-[10.5px] text-[#5c7066]">4 hubs · 142 active riders</p>
          </div>
        </div>
        <p className="text-[9.5px] font-semibold tracking-wider text-[#6f8379] mb-2">WORKSPACES</p>
        <div className="space-y-1.5 text-[11.5px] font-medium">
          <div className="flex items-center justify-between rounded-lg bg-[#ecfdf0] px-3 py-2 text-[#043018]">
            <span className="inline-flex items-center gap-2 font-semibold">
              <Route className="h-3.5 w-3.5 text-[#16a34a]" aria-hidden="true" />
              Express Fleet
            </span>
            <span className="text-[10px] font-semibold text-[#15803d]">Live</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[#43584d]">
            <Smartphone className="h-3.5 w-3.5 text-[#6f8379]" aria-hidden="true" />
            Driver Mobile App
          </div>
          <div className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[#43584d]">
            <Users className="h-3.5 w-3.5 text-[#6f8379]" aria-hidden="true" />
            Merchant Portal
          </div>
        </div>
      </div>

      <DrimeCursorBadge
        name="Tariq"
        bg="#35d64f"
        avatar={driverPinA}
        className="hidden sm:inline-flex anim-float-a absolute right-6 bottom-12 z-20"
      />
      <DrimeCursorBadge
        name="Omar"
        bg="#c8f7ec"
        avatar={driverPinB}
        className="hidden sm:inline-flex anim-float-b absolute left-8 bottom-4 z-20"
      />
    </div>
  );
}

export function DrimeSafetyVisualCard() {
  return (
    <div className="relative overflow-hidden rounded-[22px] sm:aspect-[4/3.1] bg-gradient-to-br from-[#dcff9e] via-[#ebf9df] to-[#d9f5ea] p-4 sm:p-7 flex items-center justify-center hover-lift">
      <div className="w-full h-full rounded-2xl bg-white border border-[#dce6de] shadow-[0_24px_56px_-18px_rgba(2,36,23,0.22)] overflow-hidden flex flex-col text-left">
        <div className="flex items-center justify-between border-b border-[#eaf0ec] px-4 py-2.5 bg-[#fafcfa]">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#061b12]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16a34a]" aria-hidden="true" />
            Chain of Custody
          </span>
          <span className="text-[10px] font-semibold text-[#15803d]">100% scanned</span>
        </div>

        <div className="p-3.5 sm:p-4 flex-1 grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
          <div className="sm:col-span-5 relative rounded-xl overflow-hidden aspect-[16/10] sm:aspect-square border border-[#e3ece5]">
            <img
              src={parcelDoorstepImg}
              alt="Doorstep proof of delivery parcel photo"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <span className="absolute bottom-1.5 left-1.5 rounded bg-[#022417]/80 px-1.5 py-0.5 text-[8.5px] font-semibold text-white">
              POD Photo
            </span>
          </div>

          <div className="sm:col-span-7 space-y-2">
            {[
              {title: 'Picked up from merchant', time: '9:12 AM'},
              {title: 'Hub barcode scanned · Rack B', time: '11:40 AM'},
              {title: 'Doorstep OTP & COD matched', time: '2:22 PM'},
            ].map((step) => (
              <div
                key={step.title}
                className="flex items-start gap-2 rounded-lg border border-[#e7efe9] bg-[#f8fbf9] px-2.5 py-2"
              >
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#35d64f] text-[#022417]">
                  <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold text-[#061b12] leading-tight">{step.title}</p>
                  <p className="text-[9.5px] text-[#5e7368] tabular-nums">{step.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DrimeShareLinkPhotoCard() {
  const [copied, setCopied] = useState(false);
  const trackingUrl = 'https://track.yourfleet.com/MDB-4082';

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(trackingUrl).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative overflow-hidden rounded-[22px] aspect-[4/3.5] sm:aspect-[4/3.1] bg-[#0a291c] hover-lift">
      <img
        src={driverPodImg}
        alt="Courier scanning parcel barcode before delivery"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#022417]/60 via-transparent to-transparent" />

      {/* Drime signature floating white Share/Tracking Link card */}
      <div className="absolute inset-x-3 sm:inset-x-7 bottom-3 sm:bottom-5 rounded-2xl bg-white p-3 sm:p-4 shadow-[0_24px_56px_-14px_rgba(2,36,23,0.45)] text-left">
        <div className="flex items-start justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] sm:text-[13px] font-bold text-[#061b12] mb-1.5 inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#16a34a]" aria-hidden="true" />
              Tracking Link:
            </p>
            <div className="flex items-center gap-2 rounded-lg border border-[#dde7df] bg-[#f7faf8] px-2.5 sm:px-3 py-2">
              <span className="truncate text-[11px] sm:text-[11.5px] font-medium text-[#3b5246]">
                {trackingUrl}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy sample tracking link"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#3be057] text-[#032417] shadow-md hover:bg-[#2ed14b] transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
            ) : (
              <Link2 className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 text-[10px] sm:text-[10.5px] text-[#5c7066]">
          <span className="inline-flex items-center gap-1">
            <MessageSquare className="h-3 w-3 text-[#16a34a]" aria-hidden="true" />
            Sent via WhatsApp &amp; SMS
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#15803d]">
            {copied ? (
              <>
                <Check className="h-3 w-3" aria-hidden="true" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" /> Copy link
              </>
            )}
          </span>
        </div>
      </div>

      <div className="hidden sm:flex absolute left-5 top-5 items-center gap-1.5 rounded-full bg-white/92 backdrop-blur-md px-3 py-1.5 text-[10.5px] font-semibold text-[#061b12] shadow-md">
        <Bell className="h-3 w-3 text-[#16a34a]" aria-hidden="true" />
        ETA notification delivered
      </div>
    </div>
  );
}
