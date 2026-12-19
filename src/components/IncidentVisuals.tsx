import {useState} from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileSpreadsheet,
  GitBranch,
  Globe,
  MapPin,
  MessageSquare,
  Monitor,
  Package,
  Play,
  Route,
  ScanLine,
  Search,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Users,
  Wallet,
  Workflow,
} from 'lucide-react';
import {MandoobEmblem} from './BrandMarks';

const DUSK_BG = '/src/assets/images/mandoob_dusk_horizon_1797633631403.jpg';
const HUB_PHOTO = '/src/assets/images/mandoob_hub_sorting_1797630567582.jpg';
const HERO_VAN_PHOTO = '/src/assets/images/mandoob_hero_dispatch_1797630567994.jpg';
const PARCEL_A = '/src/assets/images/mandoob_parcel_doorstep_a_1797632063220.jpg';
const DRIVER_A = '/src/assets/images/mandoob_driver_pin_a_1797632063948.jpg';
const DRIVER_B = '/src/assets/images/mandoob_driver_pin_b_1797632064503.jpg';

/* =====================================================================
   1. HERO COLLAGE STAGE (Multi-layered dusk window + burgundy iPhone + dock)
   ===================================================================== */
export function HeroStageVisual() {
  const [bgErr, setBgErr] = useState(false);

  return (
    <div className="relative mx-auto max-w-[920px] px-3 sm:px-6">
      <div className="relative overflow-hidden rounded-[18px] sm:rounded-[20px] border border-[#e6e6e6] shadow-[0_28px_60px_-30px_rgba(68,38,32,0.28)] aspect-[4/3.6] sm:aspect-[16/9.4]">
        {!bgErr ? (
          <img
            src={DUSK_BG}
            alt="Warm twilight desert horizon backdrop"
            referrerPolicy="no-referrer"
            onError={() => setBgErr(true)}
            className="absolute inset-0 h-full w-full object-cover object-center scale-[1.02]"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-[#262626] via-[#c2b323] to-[#fff5a6]" />
        )}

        {/* Delicate crescent moon sky glint */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[11%] top-[10%] h-6 w-6 rounded-full shadow-[-4px_2px_0_0_rgba(255,248,242,0.85)] opacity-85"
        />

        {/* Subtle warm atmospheric wash */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#141414]/12 via-transparent to-[#141414]/18" />

        {/* LARGE CENTER-RIGHT WHITE DESKTOP DISPATCH WINDOW */}
        <div className="absolute left-1/2 sm:left-[54%] top-[24%] sm:top-[22%] -translate-x-1/2 w-[88%] sm:w-[74%] h-[68%] rounded-xl border border-white/90 bg-white/[0.97] shadow-[0_26px_60px_-16px_rgba(26,18,16,0.42)] overflow-hidden text-left flex flex-col">
          {/* Minimal browser chrome */}
          <div className="flex items-center justify-between border-b border-rule/80 bg-[#fafafa] px-3 py-1.5 text-[9px] text-ink-subtle shrink-0">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-[#e0e0e0]" />
              <span className="h-2 w-2 rounded-full bg-[#e0e0e0]" />
              <span className="h-2 w-2 rounded-full bg-[#e0e0e0]" />
            </div>
            <span className="rounded bg-sand/80 px-2.5 py-0.5 font-mono text-[8.5px] text-ink-muted">
              dispatch.mandoob.io / live-shift
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[8.5px] font-medium text-forest">
              <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" /> 142 riders active
            </span>
          </div>

          {/* Real desktop interior: mini left sidebar + main route timeline + right feed */}
          <div className="flex flex-1 min-h-0">
            {/* Left Sidebar */}
            <aside className="hidden md:flex w-[112px] shrink-0 flex-col gap-0.5 border-r border-rule/75 bg-[#f8f8f8] p-2 text-[9px] text-ink-muted">
              <div className="flex items-center gap-1.5 px-1.5 py-1 mb-1 text-ink font-bold">
                <MandoobEmblem className="h-3.5 w-3.5 text-[#141414]" />
                <span>Mandoob</span>
              </div>
              {[
                {icon: Route, label: 'Routes', active: true},
                {icon: Package, label: 'Orders', active: false},
                {icon: ScanLine, label: 'Hub Sort', active: false},
                {icon: Wallet, label: 'COD Desk', active: false},
                {icon: Users, label: 'Merchants', active: false},
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`flex items-center gap-1.5 rounded px-1.5 py-1 ${
                      item.active ? 'bg-white text-ink font-semibold shadow-[0_1px_2px_rgba(0,0,0,0.06)]' : ''
                    }`}
                  >
                    <Icon className={`h-2.5 w-2.5 ${item.active ? 'text-[#141414]' : 'text-ink-subtle'}`} aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                );
              })}
              <div className="mt-auto rounded border border-rule bg-white p-1.5">
                <p className="text-[7.5px] text-ink-subtle">Shift COD</p>
                <p className="font-mono text-[10px] font-semibold text-ink tabular-nums">$4,820</p>
              </div>
            </aside>

            {/* Main Dashboard Content */}
            <div className="flex-1 min-w-0 p-2.5 sm:p-3.5 flex flex-col gap-2">
              <div className="flex items-center justify-between border-b border-rule/70 pb-1.5">
                <div>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-ink">Central Hub · Morning Dispatch</p>
                  <p className="text-[8px] text-ink-subtle">Auto-assignment active across 4 delivery zones</p>
                </div>
                <span className="rounded-md bg-flame-soft px-2 py-0.5 text-[8px] font-semibold text-[#141414]">
                  96.8% SLA
                </span>
              </div>

              {/* Clean mini table rows */}
              <div className="space-y-1.5 text-[8.5px] sm:text-[9px]">
                {[
                  {id: 'R-14', driver: 'Tariq H.', zone: 'Al Olaya', stops: '14/16', state: 'On Route', tone: 'text-forest bg-[#e9f6ef]'},
                  {id: 'R-09', driver: 'Nadia S.', zone: 'North Hub', stops: '22/22', state: 'Sorted', tone: 'text-[#1d4ed8] bg-[#eff6ff]'},
                  {id: 'R-03', driver: 'Omar K.', zone: 'West Bay', stops: '18/18', state: 'COD Match', tone: 'text-[#9a3412] bg-[#fffbd1]'},
                  {id: 'R-21', driver: 'Layla M.', zone: 'Industrial', stops: '09/14', state: 'En Route', tone: 'text-forest bg-[#e9f6ef]'},
                ].map((row) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-12 items-center gap-1 rounded-md border border-rule/80 bg-white px-2 py-1.5"
                  >
                    <span className="col-span-2 font-mono font-semibold text-[#141414]">{row.id}</span>
                    <span className="col-span-3 font-medium text-ink truncate">{row.driver}</span>
                    <span className="hidden sm:inline col-span-3 text-ink-subtle truncate">{row.zone}</span>
                    <span className="col-span-3 sm:col-span-2 font-mono text-ink-muted tabular-nums">{row.stops}</span>
                    <span className={`col-span-4 sm:col-span-2 rounded px-1.5 py-0.5 text-center text-[7.5px] font-semibold ${row.tone}`}>
                      {row.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Crisp Right Activity Mini Panel */}
            <div className="hidden lg:flex w-[142px] shrink-0 flex-col gap-2 border-l border-rule/75 bg-[#fafafa] p-2.5 text-[8.5px]">
              <p className="font-semibold text-ink">Live Updates</p>
              <div className="rounded-md border border-rule bg-white p-1.5 space-y-0.5">
                <p className="font-medium text-ink">AWB #4082 scanned</p>
                <p className="text-[7.5px] text-ink-subtle font-mono">Rack B-04 · 14:21</p>
              </div>
              <div className="rounded-md border border-rule bg-white p-1.5 space-y-0.5">
                <p className="font-medium text-ink">POD photo saved</p>
                <p className="text-[7.5px] text-ink-subtle font-mono">GPS verified · 14:20</p>
              </div>
              <div className="rounded-md border border-[#efe17f] bg-flame-soft/70 p-1.5 space-y-0.5">
                <p className="font-semibold text-[#141414]">WhatsApp ETA</p>
                <p className="text-[7.5px] text-ink-muted">Delivered to 42 buyers</p>
              </div>
            </div>
          </div>
        </div>

        {/* LEFT FLOATING BURGUNDY iPHONE LOCK SCREEN (overlapping desktop window!) */}
        <div className="anim-float-a hidden sm:flex absolute left-[6%] bottom-[13%] w-[21.5%] min-w-[148px] max-w-[186px] aspect-[9/18.2] flex-col rounded-[26px] border-[2.5px] border-[#222222]/80 bg-gradient-to-b from-[#1a1a1a] via-[#2b2608] to-[#594e00] p-3 text-white shadow-[0_26px_54px_-12px_rgba(32,8,6,0.58)]">
          {/* Dynamic island pill */}
          <div className="mx-auto h-3 w-12 rounded-full bg-black/55 mb-2.5" aria-hidden="true" />
          <p className="text-[8.5px] font-medium text-white/75 text-center tracking-wide">Thursday, Dec 19</p>
          <p className="font-editorial text-[34px] leading-[1] font-medium text-center mt-0.5 tabular-nums tracking-tight">
            14:22
          </p>

          <div className="mt-auto space-y-1.5">
            <div className="rounded-xl border border-white/20 bg-white/16 backdrop-blur-md p-2 text-[8px] leading-snug">
              <div className="flex items-center justify-between text-white/80 font-semibold mb-0.5">
                <span className="inline-flex items-center gap-1">
                  <Bell className="h-2.5 w-2.5" aria-hidden="true" /> Dispatch Alert
                </span>
                <span className="text-[7px]">now</span>
              </div>
              <p className="font-medium text-white">Order #4082 · Collect $64 COD</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/12 backdrop-blur-md p-2 text-[8px] leading-snug">
              <p className="font-medium text-white/95">Route R-14 Optimized</p>
              <p className="text-white/70">14 drops · Est. 2h 40m</p>
            </div>
            <div className="rounded-xl border border-white/12 bg-white/10 backdrop-blur-md p-1.5 text-[7.5px] text-white/80 flex items-center justify-between">
              <span>Hub Sort Verified</span>
              <Check className="h-2.5 w-2.5 text-[#86efac]" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* FLOATING MINI NOTIFICATION BADGE TOP-RIGHT */}
        <div className="anim-float-b hidden md:flex absolute right-[3.5%] top-[13%] items-center gap-2 rounded-lg border border-white/70 bg-white/92 backdrop-blur-md px-2.5 py-1.5 shadow-lg text-left">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-flame text-[#141414]">
            <Truck className="h-3 w-3" aria-hidden="true" />
          </span>
          <div className="text-[8.5px] leading-tight">
            <p className="font-semibold text-ink">Express Dispatched</p>
            <p className="text-ink-subtle font-mono">1.4s auto-match</p>
          </div>
        </div>

        {/* BOTTOM FROSTED MAC-STYLE DOCK */}
        <div className="absolute left-1/2 bottom-2.5 sm:bottom-3 -translate-x-1/2 max-w-[94%] flex items-center gap-1 sm:gap-2 rounded-2xl border border-white/55 bg-white/65 backdrop-blur-xl px-2 sm:px-2.5 py-1.5 shadow-[0_8px_24px_rgba(23,22,20,0.18)]">
          {[
            {icon: MandoobEmblem, bg: 'bg-flame text-[#141414]', label: 'Mandoob', isBrand: true},
            {icon: Route, bg: 'bg-[#2563eb] text-white', label: 'Dispatch'},
            {icon: Smartphone, bg: 'bg-[#1a1a1a] text-white', label: 'Driver'},
            {icon: ScanLine, bg: 'bg-[#0f764a] text-white', label: 'Hub'},
            {icon: Wallet, bg: 'bg-[#d97706] text-white', label: 'COD'},
            {icon: MessageSquare, bg: 'bg-[#0ea5e9] text-white', label: 'WhatsApp'},
            {icon: BarChart3, bg: 'bg-[#7c3aed] text-white', label: 'Reports'},
            {icon: Settings, bg: 'bg-white text-ink border border-rule', label: 'Brand'},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                title={item.label}
                className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-[7px] shadow-xs transition-transform hover:-translate-y-0.5 ${item.bg}`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   2. CASE STUDY VIDEO CARD (Clean Zendesk frame & fanned stacked deck)
   ===================================================================== */
export function CaseStudyVideoCard({
  onPlay,
  stacked = false,
}: {
  onPlay: () => void;
  stacked?: boolean;
}) {
  return (
    <div className={`relative ${stacked ? 'pt-3 pr-4 pb-2' : ''}`}>
      {stacked ? (
        <>
          <div
            aria-hidden="true"
            className="absolute right-0 top-0 bottom-4 left-7 rounded-xl border border-rule bg-[#e8e8e8] rotate-[4deg] shadow-sm"
          />
          <div
            aria-hidden="true"
            className="absolute right-2 top-1.5 bottom-2.5 left-4 rounded-xl border border-rule bg-white rotate-[2deg] shadow-sm"
          />
        </>
      ) : null}

      <button
        type="button"
        onClick={onPlay}
        className={`group relative block w-full overflow-hidden rounded-xl border border-rule/80 bg-[#f0f0f0] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-flame ${
          stacked ? 'aspect-[16/10] shadow-[0_18px_36px_-18px_rgba(23,22,20,0.22)]' : 'aspect-[4/3.15]'
        }`}
      >
        <img
          src={stacked ? HERO_VAN_PHOTO : HUB_PHOTO}
          alt={stacked ? 'Express delivery fleet parked outside hub' : 'Courier sorting facility operations floor'}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
            stacked ? 'brightness-[0.94] contrast-[1.02]' : 'opacity-28 saturate-[0.35] brightness-[1.1]'
          }`}
        />
        <div
          className={`absolute inset-0 flex items-center justify-center transition-colors ${
            stacked ? 'bg-black/10 group-hover:bg-black/20' : 'bg-[#f5f5f5]/35 group-hover:bg-[#f5f5f5]/15'
          }`}
        >
          <span className="inline-flex items-center gap-2 rounded-md bg-white px-4 py-2 text-xs font-semibold text-ink shadow-[0_6px_18px_rgba(23,22,20,0.12)] border border-rule/80 transition-transform group-hover:scale-[1.03]">
            <Play className="h-3 w-3 fill-ink text-ink" aria-hidden="true" />
            <span>Watch video</span>
            {!stacked ? <span className="font-mono font-normal text-ink-subtle ml-0.5">3:47</span> : null}
          </span>
        </div>
      </button>
    </div>
  );
}

/* =====================================================================
   3. FULL-BLEED INTERACTIVE PROBLEM | SOLUTION BRANCHING DIAGRAM
   ===================================================================== */
function CursorPill({
  label,
  bg,
  isBot = false,
  avatar,
  pointer = 'up-left',
}: {
  label: string;
  bg: string;
  isBot?: boolean;
  avatar?: string;
  pointer?: 'up-left' | 'up-right';
}) {
  return (
    <div className="relative inline-flex items-center select-none pointer-events-none">
      {/* Authentic dark pointer triangle offset cleanly above pill corner */}
      <svg
        viewBox="0 0 14 14"
        className={`absolute -top-3.5 h-3.5 w-3.5 drop-shadow-xs ${
          pointer === 'up-right' ? '-right-2 rotate-12' : '-left-1 -rotate-12'
        }`}
        aria-hidden="true"
      >
        <path
          d={pointer === 'up-right' ? 'M12.5 1.5L1.5 6.2L6.6 7.8L8.4 12.8L12.5 1.5Z' : 'M1.5 1.5L12.5 6.2L7.4 7.8L5.6 12.8L1.5 1.5Z'}
          fill="#1a1a1a"
          stroke="#ffffff"
          strokeWidth="1.2"
        />
      </svg>
      <span
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold shadow-[0_6px_16px_rgba(20,20,20,0.16)] ${bg === '#feee00' ? 'text-[#141414]' : 'text-white'}`}
        style={{backgroundColor: bg}}
      >
        {isBot ? (
          <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#141414]">
            <MandoobEmblem className="h-2.5 w-2.5" />
          </span>
        ) : avatar ? (
          <img src={avatar} alt="" className="h-4 w-4 rounded-full object-cover ring-1 ring-white/90" />
        ) : null}
        {label}
      </span>
    </div>
  );
}

export function ProblemSolutionDiagram() {
  const [mode, setMode] = useState<'problem' | 'solution'>('solution');
  const isSolution = mode === 'solution';

  const cards: {
    state: string;
    title: string;
    actor: string;
    bg: string;
    isBot?: boolean;
    avatar?: string;
    cursorClass: string;
    pointer: 'up-left' | 'up-right';
  }[] = isSolution
    ? [
        {state: 'Resolved', title: 'Auto-assigned Route R-14', actor: 'Mandoob', bg: '#141414', isBot: true, cursorClass: '-left-2', pointer: 'up-right'},
        {state: 'Resolved', title: 'Hub scan at Rack B-04', actor: 'Nadia', bg: '#feee00', avatar: DRIVER_A, cursorClass: 'left-1/2 -translate-x-1/2', pointer: 'up-left'},
        {state: 'Resolved', title: 'COD $64 matched to wallet', actor: 'Mandoob', bg: '#141414', isBot: true, cursorClass: 'left-2', pointer: 'up-right'},
        {state: 'Resolved', title: 'Tracking page updated', actor: 'Omar', bg: '#3b82f6', avatar: DRIVER_B, cursorClass: 'left-1/2 -translate-x-1/2', pointer: 'up-left'},
      ]
    : [
        {state: 'Delayed', title: 'Order buried in WhatsApp', actor: 'Dispatch', bg: '#71717a', cursorClass: '-left-2', pointer: 'up-right'},
        {state: 'Missing', title: 'No barcode scan at hub', actor: 'Warehouse', bg: '#b45309', cursorClass: 'left-1/2 -translate-x-1/2', pointer: 'up-left'},
        {state: 'Unmatched', title: 'Cash short by $64 at close', actor: 'Finance', bg: '#dc2626', cursorClass: 'left-2', pointer: 'up-right'},
        {state: 'Escalated', title: 'Merchant called 3 times', actor: 'Support', bg: '#52525b', cursorClass: 'left-1/2 -translate-x-1/2', pointer: 'up-left'},
      ];

  return (
    <section id="workflows" className="w-full bg-sand py-20 sm:py-28 scroll-mt-14 overflow-hidden">
      <div className="mx-auto max-w-[1160px] px-6 text-center">
        {/* Segmented toggle — crisp white active pill on warm stone track */}
        <div className="inline-flex items-center rounded-md bg-[#eeeeee] p-1 mb-7">
          <button
            type="button"
            onClick={() => setMode('problem')}
            className={`rounded-[5px] px-4 py-1 text-xs font-medium transition-all cursor-pointer ${
              !isSolution ? 'bg-white text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Problem
          </button>
          <button
            type="button"
            onClick={() => setMode('solution')}
            className={`rounded-[5px] px-4 py-1 text-xs font-medium transition-all cursor-pointer ${
              isSolution ? 'bg-white text-ink shadow-xs' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Solution
          </button>
        </div>

        <h2 className="font-editorial text-[clamp(2.3rem,4.6vw,3.65rem)] leading-[1.08] text-ink">
          Dispatchers and drivers, working in lockstep.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-muted">
          {isSolution
            ? 'Our goal is to keep dispatchers, riders, and hubs moving together—from the moment an order arrives through verified doorstep cash.'
            : 'When orders sit in chat groups, paper manifests, and phone calls, every handoff loses visibility, speed, and COD accuracy.'}
        </p>

        {/* Green / Red center pill + Smooth Rounded Bezier Connector Curves */}
        <div className="mt-12 flex flex-col items-center">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-4.5 py-2 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(14,110,70,0.4)] transition-colors ${
              isSolution ? 'bg-[#086c43]' : 'bg-[#c2410c]'
            }`}
          >
            {isSolution ? (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isSolution ? 'All deliveries on schedule' : '6 delayed routes · COD mismatch'}</span>
          </div>

          {/* Exact smooth rounded elbow curves (16px radius corners) */}
          <svg viewBox="0 0 1040 84" className="hidden md:block w-full max-w-[1040px] h-[84px]" aria-hidden="true">
            <g
              fill="none"
              stroke={isSolution ? '#d4d4d4' : '#e6d970'}
              strokeWidth="1.5"
              strokeDasharray={isSolution ? undefined : '5 5'}
              strokeLinecap="round"
            >
              {/* Outer Left branch */}
              <path d="M520 0 V28 Q520 42 506 42 H140 Q126 42 126 56 V84" />
              {/* Inner Left branch */}
              <path d="M520 0 V28 Q520 42 506 42 H402 Q388 42 388 56 V84" />
              {/* Inner Right branch */}
              <path d="M520 0 V28 Q520 42 534 42 H638 Q652 42 652 56 V84" />
              {/* Outer Right branch */}
              <path d="M520 0 V28 Q520 42 534 42 H900 Q914 42 914 56 V84" />
            </g>
          </svg>
        </div>

        {/* 4 soft elevated pure-white cards with offset dark cursor pointers */}
        <div key={mode} className="tab-pane-anim mx-auto mt-6 md:mt-0 grid max-w-[1040px] gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4 text-left pb-6">
          {cards.map((c) => (
            <div key={c.title} className="relative">
              <div className="rounded-xl bg-white px-4 py-4 shadow-[0_12px_30px_-14px_rgba(22,21,19,0.12)] min-h-[78px] flex items-center">
                <div className="flex items-center gap-3.5">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isSolution ? 'bg-[#fffbd1]' : 'bg-[#fee2e2]'
                    }`}
                  >
                    <span
                      className={`flex h-4.5 w-4.5 items-center justify-center rounded-full text-white ${
                        isSolution ? 'bg-flame' : 'bg-[#dc2626]'
                      }`}
                    >
                      {isSolution ? (
                        <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                      ) : (
                        <AlertTriangle className="h-2.5 w-2.5" aria-hidden="true" />
                      )}
                    </span>
                  </span>
                  <div>
                    <p
                      className={`text-[10.5px] font-medium leading-none mb-1.5 ${
                        isSolution ? 'text-[#141414]' : 'text-[#b91c1c]'
                      }`}
                    >
                      {c.state}
                    </p>
                    <p className="text-[12.5px] font-medium leading-snug text-ink">{c.title}</p>
                  </div>
                </div>
              </div>

              {/* Offset dark cursor pointer triangle + pill below card */}
              <div className={`absolute -bottom-9 z-10 ${c.cursorClass}`}>
                <CursorPill label={c.actor} bg={c.bg} isBot={c.isBot} avatar={c.avatar} pointer={c.pointer} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   4. FULL-BLEED CONCENTRIC PLATFORM ARCH + ORANGE DOT-FIELD BAND
   ===================================================================== */
export function PlatformConcentricBand() {
  const W = 1180;
  const H = 560;
  const CX = 590;
  const CY = 560;
  const pos = (radius: number, deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: CX + radius * Math.cos(rad),
      y: CY - radius * Math.sin(rad),
      left: `${((CX + radius * Math.cos(rad)) / W) * 100}%`,
      top: `${((CY - radius * Math.sin(rad)) / H) * 100}%`,
    };
  };

  // Exact ring radii matching zoomed architectural segmented wedge diagram
  const R_OUTER = 478; // Thick stone band outer edge
  const R_QUAD = 408; // White quadrant outer edge
  const R_PEACH = 266; // Soft blush Operational layer dome
  const R_CORE_ARC = 212; // Thin orange rim holding 4 tiny white circle icons
  const R_CORE = 152; // Solid vermilion inner core dome

  const outerNodes = [
    {angle: 148, label: 'Mobile', icon: Smartphone, color: 'text-[#141414]'},
    {angle: 118, label: 'Shopify', icon: Globe, color: 'text-[#0e6e46]'},
    {angle: 90, label: 'Mandoob engine', icon: Sparkles, color: 'text-[#141414]', center: true},
    {angle: 62, label: 'WhatsApp', icon: MessageSquare, color: 'text-[#2563eb]'},
    {angle: 32, label: 'Desktop', icon: Monitor, color: 'text-[#141414]'},
  ];

  // Cleanly centered INSIDE the 4 radial pie-wedge quadrants (0–45, 45–90, 90–135, 135–180)
  const wedges = [
    {angle: 158, label: 'Dispatcher', icon: Route},
    {angle: 112, label: 'Driver App', icon: Smartphone},
    {angle: 68, label: 'Hub Sorting', icon: ScanLine},
    {angle: 22, label: 'COD Wallets', icon: Wallet},
  ];

  const rimBadges = [
    {angle: 155, icon: ShieldCheck},
    {angle: 122, icon: Package},
    {angle: 58, icon: BarChart3},
    {angle: 25, icon: GitBranch},
  ];

  return (
    <section id="platform" className="pt-20 sm:pt-28 bg-white overflow-hidden scroll-mt-14">
      <div className="mx-auto max-w-4xl px-6 text-center mb-10 sm:mb-12">
        <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.15rem)] leading-[1.06] text-ink">
          Meet the platform keeping
          <br className="hidden sm:inline" /> your whole fleet moving
        </h2>
      </div>

      {/* Desktop / Tablet: True Architectural Segmented Wedge Arch */}
      <div className="hidden md:block relative mx-auto w-full max-w-[1180px] aspect-[1180/560] overflow-hidden">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden="true">
          <defs>
            {/* Fade outer stone ring gracefully to white toward the left/right horizons */}
            <linearGradient id="stoneBandFade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f4f4f4" stopOpacity="1" />
              <stop offset="56%" stopColor="#f4f4f4" stopOpacity="0.92" />
              <stop offset="92%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="peachDomeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff8bf" />
              <stop offset="100%" stopColor="#fff399" />
            </linearGradient>
            <linearGradient id="coreDomeFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f5e400" />
              <stop offset="100%" stopColor="#feee00" />
            </linearGradient>
          </defs>

          {/* 1. Outer thick warm-stone fading arc band */}
          <circle cx={CX} cy={CY} r={R_OUTER} fill="url(#stoneBandFade)" />

          {/* 2. White Quadrant Ring (divided into 4 clean pie wedges!) */}
          <circle cx={CX} cy={CY} r={R_QUAD} fill="#ffffff" stroke="#e5e5e5" strokeWidth="1.25" />

          {/* 3 razor-thin radial divider lines splitting quadrants cleanly at 45°, 90°, 135° */}
          {[45, 90, 135].map((deg) => {
            const p1 = pos(R_PEACH, deg);
            const p2 = pos(R_QUAD, deg);
            return <line key={deg} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#e6e6e6" strokeWidth="1.25" />;
          })}

          {/* 3. Solid soft blush-peach Operational Layer Dome */}
          <circle cx={CX} cy={CY} r={R_PEACH} fill="url(#peachDomeFill)" />

          {/* Faint thin orange inner rim arc holding the 4 small circular badges */}
          <circle cx={CX} cy={CY} r={R_CORE_ARC} fill="none" stroke="#ebd84b" strokeWidth="1.1" />

          {/* 4. Inner Solid Vermilion Core Dome */}
          <circle cx={CX} cy={CY} r={R_CORE} fill="url(#coreDomeFill)" />
        </svg>

        {/* Subtle faded rounded pill chips peeking inside the vermilion core dome */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[24px] w-[264px] flex flex-wrap items-center justify-center gap-1.5 opacity-35"
        >
          {['Routes', 'COD', 'POD', 'Manifests', 'Zones', 'Labels'].map((tag) => (
            <span
              key={tag}
              className="rounded border border-[#141414]/25 bg-white/35 px-2 py-0.5 text-[8.5px] font-semibold text-[#141414]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Centered bold white Mandoob emblem right inside the core dome above the seam */}
        <div className="absolute left-1/2 bottom-[36px] -translate-x-1/2 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-flame shadow-[0_0_24px_rgba(255,255,255,0.28)]">
          <MandoobEmblem className="h-8 w-8 text-[#141414]" />
        </div>

        {/* Operational Layer label inside clean top peach dome */}
        <div
          style={{left: '50%', top: `${((CY - 224) / H) * 100}%`}}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 text-center"
        >
          <p className="text-[11px] font-semibold text-[#141414]">Operational layer</p>
          <p className="mt-1 text-[10.5px] font-semibold leading-[1.3] text-ink max-w-[170px]">
            Zones, Rate Cards, COD Ledgers and Workflows
          </p>
        </div>

        {/* 4 small crisp white circular icon badges sitting on the thin orange rim */}
        {rimBadges.map((item, idx) => {
          const Icon = item.icon;
          const p = pos(R_CORE_ARC, item.angle);
          return (
            <span
              key={idx}
              style={{left: p.left, top: p.top}}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#141414] shadow-xs"
              aria-hidden="true"
            >
              <Icon className="h-3.5 w-3.5" />
            </span>
          );
        })}

        {/* 4 Seamless Pie-Wedge Labels (NO boxed borders — clean cream icon tile + bold label!) */}
        {wedges.map((w) => {
          const Icon = w.icon;
          const p = pos(338, w.angle);
          return (
            <div
              key={w.label}
              style={{left: p.left, top: p.top}}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center gap-2.5"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#f4f4f4] text-[#141414]">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="text-[13.5px] font-semibold tracking-tight text-ink whitespace-nowrap">
                {w.label}
              </span>
            </div>
          );
        })}

        {/* 5 Outer Stone Band Icon Tiles (clean square white tiles resting straight on the arc) */}
        {outerNodes.map((node) => {
          const Icon = node.icon;
          const p = pos(node.center ? R_OUTER - 8 : R_OUTER - 26, node.angle);
          return (
            <div
              key={node.label}
              style={{left: p.left, top: p.top}}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-1.5"
            >
              <span
                className={`flex items-center justify-center rounded-lg bg-white border border-rule/80 shadow-[0_6px_16px_-8px_rgba(22,21,19,0.16)] ${
                  node.center ? 'h-12 w-12' : 'h-9 w-9'
                }`}
              >
                <Icon className={`${node.center ? 'h-5 w-5' : 'h-4 w-4'} ${node.color}`} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold tracking-tight text-ink whitespace-nowrap">
                {node.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile / Narrow Viewport Clean Fallback */}
      <div className="md:hidden px-6 pb-8">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
          {outerNodes.map((node) => {
            const Icon = node.icon;
            return (
              <span
                key={node.label}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-sand-soft px-3 py-1.5 text-[11px] font-semibold text-ink"
              >
                <Icon className={`h-3.5 w-3.5 ${node.color}`} aria-hidden="true" />
                {node.label}
              </span>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {wedges.map((w) => {
            const Icon = w.icon;
            return (
              <div key={w.label} className="rounded-xl border border-rule bg-white p-4 text-center">
                <span className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-[#f4f4f4] text-[#141414]">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <p className="text-xs font-semibold text-ink">{w.label}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-t-full bg-gradient-to-b from-[#fff266] to-flame pt-8 pb-5 text-center text-[#141414]">
          <MandoobEmblem className="mx-auto h-9 w-9 text-[#141414]" />
          <p className="mt-2 text-[11px] font-semibold">Operational layer</p>
          <p className="text-[10px] text-[#2b2b2b]">Zones, Rate Cards, COD Ledgers &amp; Workflows</p>
        </div>
      </div>

      {/* BOLD FULL-BLEED VERMILION ORANGE CONSTELLATION HERO BAND ("Built on the power of Mandoob") */}
      <div className="relative -mt-px">
        {/* Smooth full-height orange -> coral -> soft peach -> pure white wash (no hard horizontal cutoff!) */}
        <div
          aria-hidden="true"
          className="nexus-fade-bg absolute inset-0 overflow-hidden"
        >
          {/* Massive sweeping circular orbital constellation network */}
          <svg
            viewBox="0 0 1440 620"
            className="absolute inset-0 h-full w-full opacity-55"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="720" cy="40" r="520" fill="none" stroke="#141414" strokeOpacity="0.12" strokeWidth="1" />
            <circle cx="720" cy="40" r="460" fill="none" stroke="#141414" strokeOpacity="0.08" strokeWidth="0.9" />
            <g stroke="#141414" strokeOpacity="0.18" strokeWidth="0.9" fill="none">
              <path d="M180 60 L250 180 L310 110 L215 260 L370 300 L280 410 L460 350" />
              <path d="M250 180 L410 160 L370 300 L520 220" />
              <path d="M1260 60 L1190 180 L1130 110 L1225 260 L1070 300 L1160 410 L980 350" />
              <path d="M1190 180 L1030 160 L1070 300 L920 220" />
            </g>
            {[
              [180, 60], [250, 180], [310, 110], [215, 260], [370, 300], [280, 410], [460, 350], [410, 160], [520, 220],
              [1260, 60], [1190, 180], [1130, 110], [1225, 260], [1070, 300], [1160, 410], [980, 350], [1030, 160], [920, 220],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <circle cx={cx} cy={cy} r={idx % 3 === 0 ? 5 : 3.2} fill="#141414" fillOpacity="0.55" />
                {idx % 4 === 0 ? <circle cx={cx} cy={cy} r="10" fill="none" stroke="#141414" strokeOpacity="0.2" /> : null}
              </g>
            ))}
          </svg>
        </div>

        {/* Centered Editorial Headline + Subtitle + Ghost Pill CTA inside the orange band */}
        <div className="relative z-10 mx-auto max-w-[1160px] px-6 pt-16 sm:pt-20 pb-10 text-center">
          <h3 className="font-editorial text-[clamp(2.25rem,4.4vw,3.4rem)] leading-[1.08] text-[#141414]">
            Built on the power of Mandoob
          </h3>
          <p className="mx-auto mt-4 max-w-lg text-[14.5px] leading-relaxed text-[#2b2b2b]">A live operational model of your entire fleet—built from your zones, your drivers, your sorting hubs, and your merchants.
          </p>
          <div className="mt-7">
            <a
              href="#solutions"
              className="inline-flex items-center justify-center rounded-full border border-[#141414]/25 bg-white/80 px-5 py-2 text-[12.5px] font-semibold text-[#141414] hover:bg-white transition-colors backdrop-blur-xs"
            >
              Learn more about Mandoob
            </a>
          </div>

          {/* 4 tall equal-height crisp pure-white cards with balanced 3-line bottom copy */}
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 text-left items-stretch">
            {[
              {icon: Package, text: 'Tracks every parcel from pickup to signed doorstep handoff'},
              {icon: Route, text: 'Balances stops across bikes, vans, and hub zones in real time'},
              {icon: Wallet, text: 'Reconciles COD cash across merchants, riders, and branches'},
              {icon: Sparkles, text: 'Gets faster every shift as zones and rate cards refine routing'},
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.text}
                  className="rounded-2xl border border-[#ebebeb] bg-white p-7 flex flex-col justify-between min-h-[244px] shadow-[0_18px_42px_-24px_rgba(22,21,19,0.18)]"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#fffbd1] text-[#141414]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="mt-12 text-[14.5px] font-medium leading-[1.45] tracking-[-0.01em] text-ink">
                    {card.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* =====================================================================
   5. FOUR HIGH-FIDELITY MULTI-LAYERED WARM-SAND PRODUCT SHOWCASES
   ===================================================================== */
function ShowcaseTabBar<T extends string>({
  tabs,
  active,
  onSelect,
}: {
  tabs: {key: T; label: string; icon: typeof Smartphone}[];
  active: T;
  onSelect: (key: T) => void;
}) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px] font-medium text-ink-subtle">
      {tabs.map((t) => {
        const Icon = t.icon;
        const isActive = active === t.key;
        return (
          <button
            key={t.key}
            type="button"
            onClick={() => onSelect(t.key)}
            className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              isActive ? 'text-ink font-semibold' : 'hover:text-ink'
            }`}
          >
            <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#141414]' : 'text-ink-subtle'}`} aria-hidden="true" />
            <span>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function DriverAlertShowcase() {
  const [tab, setTab] = useState<'app' | 'alerts' | 'schedule' | 'cod'>('app');

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="relative overflow-hidden rounded-2xl bg-[#f2f2f2] pt-8 px-6 sm:px-10 min-h-[380px] flex items-end justify-center sm:justify-end">
        {/* Left tilted floating pill chips + delicate curved arrow pointing straight to phone */}
        <div className="hidden sm:flex flex-col items-start gap-4 mb-36 mr-6 relative z-10">
          <div className="-rotate-2 rounded-lg bg-white px-3.5 py-2 shadow-[0_8px_20px_-10px_rgba(22,21,19,0.16)] flex items-center gap-2 text-[11.5px] font-medium text-ink">
            <Calendar className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />
            <span>Checking schedule</span>
          </div>
          <div className="rotate-2 ml-4 rounded-lg bg-white px-3.5 py-2 shadow-[0_8px_20px_-10px_rgba(22,21,19,0.16)] flex items-center gap-2 text-[11.5px] font-medium text-ink">
            <Bell className="h-3.5 w-3.5 text-[#141414]" aria-hidden="true" />
            <span>Pinging nearest rider</span>
          </div>

          <svg viewBox="0 0 88 54" className="ml-20 -mt-1 w-20 h-12 text-[#bdbdbd]" fill="none" aria-hidden="true">
            <path d="M4 2 C 8 34, 42 44, 82 40" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M74 34 L82 40 L74 47" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* Cropped large dark-mode crimson-glow iPhone resting cleanly on bottom edge */}
        <div className="relative z-10 w-full max-w-[258px] rounded-t-[34px] sm:rounded-t-[38px] border-t-[6px] border-x-[6px] border-[#141414] bg-[#121212] pt-3.5 px-3.5 pb-0 text-white shadow-[0_24px_60px_-12px_rgba(22,21,19,0.45)]">
          <div className="flex items-center justify-between text-[9px] text-white/75 px-2 mb-3">
            <span className="font-semibold">9:41</span>
            <span className="h-3 w-14 rounded-full bg-black" aria-hidden="true" />
            <span>5G</span>
          </div>

          <p className="text-[11px] font-semibold text-white/90 text-center mb-3">
            {tab === 'app' && 'New express pickup'}
            {tab === 'alerts' && 'Urgent SLA warning'}
            {tab === 'schedule' && 'Shift started · 08:30'}
            {tab === 'cod' && 'COD handover due'}
          </p>

          <div className="rounded-xl border border-[#7a6d00]/60 bg-gradient-to-b from-[#2e2900] via-[#1a1700] to-[#121212] p-4 text-center">
            <span className="mx-auto mb-1.5 inline-flex items-center gap-1 text-[9px] font-medium text-white/75">
              <Truck className="h-2.5 w-2.5 text-[#141414]" aria-hidden="true" /> Mandoob · Just now
            </span>
            <p className="text-[14px] font-bold tracking-tight text-white">
              {tab === 'cod' ? 'Balance: $418.50' : 'Express #MDB-4082'}
            </p>
            <p className="mt-1.5 text-[9.5px] leading-snug text-white/70">
              {tab === 'app' && 'Al Olaya Tower · 1.2 km away · Collect $64.00 COD at doorstep.'}
              {tab === 'alerts' && '18 min remaining before promised same-day window closes.'}
              {tab === 'schedule' && '14 multi-stop drops queued from Central Sorting Hub.'}
              {tab === 'cod' && 'Return collected cash at Hub Cashier desk before shift close.'}
            </p>
            <div className="mt-3 pt-2.5 border-t border-white/10 text-[9px] font-mono text-white/80">
              MDB-4082 · {tab === 'cod' ? '4 receipts' : 'COD $64.00'}
            </div>
          </div>

          <div className="mt-3 space-y-2 pb-5">
            <div className="flex items-center justify-between rounded-lg bg-[#222222] px-3 py-2.5 text-[10px] font-semibold text-white">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-[#141414]" aria-hidden="true" />
                {tab === 'cod' ? 'Open wallet ledger' : 'Accept & navigate'}
              </span>
              <span className="text-white/40">›</span>
            </div>
            <div className="rounded-lg bg-[#222222] px-3 py-2 text-[9.5px] text-white/70">
              Auto-accept expires in 00:45
            </div>
          </div>
        </div>
      </div>

      <ShowcaseTabBar
        active={tab}
        onSelect={setTab}
        tabs={[
          {key: 'app', label: 'Mobile app', icon: Smartphone},
          {key: 'alerts', label: 'Alerting', icon: Bell},
          {key: 'schedule', label: 'Scheduling', icon: Calendar},
          {key: 'cod', label: 'COD Wallet', icon: Wallet},
        ]}
      />
    </div>
  );
}

export function HubScanShowcase() {
  const [tab, setTab] = useState<'scan' | 'sort' | 'pod' | 'returns'>('scan');

  const steps =
    tab === 'returns'
      ? [
          {icon: Search, label: 'Checking failed delivery #4019', done: true},
          {icon: ClipboardCheck, label: 'Reason logged: Recipient unreachable', done: true},
          {icon: Package, label: 'Return bag sealed · Hub Rack R-02', done: true},
          {icon: MessageSquare, label: 'Merchant return notice queued', done: true},
        ]
      : tab === 'pod'
        ? [
            {icon: ScanLine, label: 'Doorstep barcode scan verified', done: true},
            {icon: ShieldCheck, label: 'Recipient OTP confirmed', done: true},
            {icon: MapPin, label: 'GPS pin stamped · 24.7136° N', done: true},
            {icon: CheckCircle2, label: 'Proof photo synced to portal', done: true},
          ]
        : [
            {icon: ScanLine, label: 'Scanning inbound parcel #4082', done: true},
            {icon: Search, label: 'Checking weight & shipping label', done: true},
            {icon: Route, label: 'Assigned to Rack B-04 · Route R-14', done: true},
            {icon: MessageSquare, label: 'Dispatch manifest updated', done: true},
          ];

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="relative overflow-hidden rounded-2xl bg-[#f2f2f2] p-6 sm:p-8 flex-1 flex items-center justify-center min-h-[380px]">
        {/* Cropped vertical white panel creating authentic zoomed-in software framing */}
        <div className="w-full max-w-[390px] rounded-2xl border border-rule bg-white p-5 shadow-[0_20px_44px_-18px_rgba(23,22,20,0.18)]">
          <div className="mb-3 flex items-center justify-between border-b border-rule/80 pb-2.5 text-[11px]">
            <span className="font-semibold text-ink">Hub Chain-of-Custody</span>
            <span className="font-mono text-[10px] text-forest">Live Sync</span>
          </div>

          <ul className="space-y-2.5 text-[12px] text-ink">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.label} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-sand text-ink-muted">
                    <Icon className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="text-ink/90 truncate">{step.label}</span>
                  <Check className="ml-auto h-3.5 w-3.5 text-forest shrink-0" aria-hidden="true" />
                </li>
              );
            })}
          </ul>

          {/* Real proof photo preview row */}
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-rule bg-sand-soft p-2.5">
            <img
              src={PARCEL_A}
              alt="Doorstep parcel proof photo"
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-md object-cover border border-rule shrink-0"
            />
            <div className="min-w-0 flex-1 text-[10.5px]">
              <p className="font-semibold text-ink">Doorstep proof attached</p>
              <p className="font-mono text-[9.5px] text-ink-subtle">AWB #MDB-4082 · 14:18 GST</p>
            </div>
          </div>

          {/* Bottom soft white action bar pill */}
          <div className="mt-3.5 flex items-center justify-between rounded-full border border-rule bg-white px-3.5 py-2 text-[10.5px] shadow-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-ink">
              <MandoobEmblem className="h-3.5 w-3.5 text-[#141414]" />
              <span>Hub Scan · Rack B-04</span>
            </span>
            <span className="font-mono text-[9.5px] text-ink-subtle">0.4s</span>
          </div>
        </div>
      </div>

      <ShowcaseTabBar
        active={tab}
        onSelect={setTab}
        tabs={[
          {key: 'scan', label: 'Scanning', icon: ScanLine},
          {key: 'sort', label: 'Zone Sorting', icon: MapPin},
          {key: 'pod', label: 'Photo POD', icon: ShieldCheck},
          {key: 'returns', label: 'Returns', icon: Package},
        ]}
      />
    </div>
  );
}

export function DispatchFeedShowcase() {
  const [tab, setTab] = useState<'assign' | 'zones' | 'bulk' | 'rates'>('assign');

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="relative overflow-hidden rounded-2xl bg-[#f2f2f2] p-6 sm:p-8 flex-1 flex items-center justify-center min-h-[380px]">
        {/* Blurred subtle background message row */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-0 top-6 w-[180px] space-y-2 rounded-xl border border-rule/60 bg-white/55 p-3 opacity-60 blur-[0.4px] text-[9px] text-ink-subtle"
        >
          <p className="font-semibold text-ink/70">#dispatch-morning</p>
          <p>42 same-day orders synced from Shopify</p>
          <p>North zone capacity 82%</p>
        </div>

        {/* Crisp Foreground Slack/Operations Thread Card */}
        <div className="relative z-10 w-full max-w-[330px] sm:ml-10 rounded-xl border border-rule bg-white p-4 shadow-[0_22px_48px_-18px_rgba(23,22,20,0.2)] space-y-3 text-[11px]">
          <div className="flex items-start gap-2.5">
            <img
              src={DRIVER_A}
              alt="Dispatcher avatar"
              referrerPolicy="no-referrer"
              className="h-7 w-7 rounded-md object-cover shrink-0"
            />
            <div>
              <p className="font-semibold text-ink">
                Tariq <span className="ml-1 font-mono text-[9.5px] font-normal text-ink-subtle">09:42</span>
              </p>
              <p className="mt-0.5 leading-snug text-ink-muted">
                <span className="rounded bg-[#fffbd1] px-1 py-0.5 font-medium text-[#141414]">@mandoob</span>{' '}
                {tab === 'assign' && 'assign 42 new drops from Metro Apparel'}
                {tab === 'zones' && 'South Harbor hit 95% rider capacity'}
                {tab === 'bulk' && 'uploaded 240 rows from merchant CSV'}
                {tab === 'rates' && 'apply VIP weight card for Qasr Home'}
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-rule bg-sand-soft p-3 space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-flame text-[#141414]">
                <MandoobEmblem className="h-3 w-3" />
              </span>
              <span className="font-semibold text-ink text-[11px]">Mandoob</span>
              <span className="font-mono text-[9px] text-ink-subtle">09:42</span>
            </div>
            <p className="text-[10.5px] leading-relaxed text-ink-muted">
              {tab === 'assign' && 'Clustered into 3 balanced routes (R-14, R-15, R-16) and notified drivers automatically.'}
              {tab === 'zones' && 'Overflow stops rerouted to 2 backup vans in Central Zone with zero SLA breach.'}
              {tab === 'bulk' && 'Generated 240 printable airway bills with zero address errors.'}
              {tab === 'rates' && 'Invoice total calculated with COD handling fee and zone multiplier.'}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="rounded border border-rule bg-white px-2.5 py-1 text-[9.5px] font-semibold text-ink shadow-2xs">
                Update route
              </span>
              <span className="rounded border border-rule bg-white px-2.5 py-1 text-[9.5px] font-semibold text-ink shadow-2xs">
                Notify riders
              </span>
            </div>
          </div>
        </div>

        {/* Floating mini Workflow node peeking off right edge */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center gap-1.5 absolute -right-2 bottom-10 z-20 rounded-lg border border-rule bg-white px-3 py-2 shadow-md text-[10px] font-semibold text-ink"
        >
          <GitBranch className="h-3.5 w-3.5 text-[#141414]" />
          <span>Workflow</span>
        </div>
      </div>

      <ShowcaseTabBar
        active={tab}
        onSelect={setTab}
        tabs={[
          {key: 'assign', label: 'Auto-assign', icon: Workflow},
          {key: 'zones', label: 'Zones', icon: MapPin},
          {key: 'bulk', label: 'Bulk CSV', icon: FileSpreadsheet},
          {key: 'rates', label: 'Rate cards', icon: Wallet},
        ]}
      />
    </div>
  );
}

export function TrackingPageShowcase() {
  const [tab, setTab] = useState<'page' | 'wa' | 'sms' | 'brand'>('page');

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="relative overflow-hidden rounded-2xl bg-[#f2f2f2] p-6 sm:p-8 flex-1 flex items-center justify-center min-h-[380px]">
        {/* Crisp cropped white browser window */}
        <div className="w-full max-w-[430px] rounded-xl border border-rule bg-white shadow-[0_22px_48px_-18px_rgba(23,22,20,0.18)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-rule/80 bg-[#f8f8f8] px-3.5 py-2 text-[10px]">
            <div className="flex items-center gap-1.5 font-semibold text-ink">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-ink text-white text-[8px] font-bold">
                S
              </span>
              <span>SwiftLine Express</span>
            </div>
            <span className="rounded border border-rule bg-white px-2.5 py-0.5 text-[9px] font-medium text-ink-muted">
              Subscribe to updates
            </span>
          </div>

          <div className="p-4 space-y-3">
            {/* Soft blue/green status banner */}
            <div className="rounded-lg border border-[#cfe0fa] bg-[#f1f6fe] p-3 text-[10.5px]">
              <p className="font-semibold text-[#1e40af]">
                {tab === 'page' && 'Out for Delivery · 2:15 – 2:35 PM'}
                {tab === 'wa' && 'WhatsApp live link delivered'}
                {tab === 'sms' && 'SMS ETA alert sent to recipient'}
                {tab === 'brand' && 'Custom domain · track.swiftline.com'}
              </p>
              <p className="mt-1 text-[9.5px] leading-snug text-[#475569]">
                Shipment #MDB-4082 is 2 stops away. Driver Omar K. is approaching Al Olaya District.
              </p>
            </div>

            {/* Crisp status milestone / uptime bar rows matching Status Pages aesthetic */}
            <div className="space-y-2.5 pt-1">
              <p className="text-[10px] font-semibold text-ink">Delivery Milestones</p>
              {[
                {name: 'Merchant Pickup', bars: 18, filled: 18, color: 'bg-[#10b981]'},
                {name: 'Hub Sort & Scan', bars: 18, filled: 18, color: 'bg-[#10b981]'},
                {name: 'Last-Mile Transit', bars: 18, filled: 13, color: 'bg-[#3b82f6]'},
              ].map((row) => (
                <div key={row.name} className="space-y-1">
                  <div className="flex items-center justify-between text-[9.5px]">
                    <span className="text-ink-muted">{row.name}</span>
                    <span className="font-mono text-[8.5px] text-forest">
                      {row.filled === row.bars ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                  <div className="grid grid-cols-[repeat(18,minmax(0,1fr))] gap-0.5">
                    {Array.from({length: row.bars}).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 rounded-[1.5px] ${i < row.filled ? row.color : 'bg-[#e6e6e6]'}`}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-rule/80 text-[9.5px] text-ink-subtle">
              <img
                src={DRIVER_B}
                alt="Assigned courier"
                referrerPolicy="no-referrer"
                className="h-5 w-5 rounded-full object-cover"
              />
              <span>Omar K. · Masked call enabled · 4.9★</span>
            </div>
          </div>
        </div>
      </div>

      <ShowcaseTabBar
        active={tab}
        onSelect={setTab}
        tabs={[
          {key: 'page', label: 'Tracking page', icon: Globe},
          {key: 'wa', label: 'WhatsApp', icon: MessageSquare},
          {key: 'sms', label: 'SMS Alerts', icon: Bell},
          {key: 'brand', label: 'White-Label', icon: ShieldCheck},
        ]}
      />
    </div>
  );
}
