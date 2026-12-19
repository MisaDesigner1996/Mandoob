import {useState} from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  MessageSquare,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {BACKDROP_IMAGES, INTEGRATION_SNIPPETS} from '../data/mandoobContent';

/* 1. COD & 3-Party Wallets Split Art */
export function CodSettlementArt() {
  const [view, setView] = useState<'merchants' | 'drivers'>('merchants');

  const rows =
    view === 'merchants'
      ? [
          {name: 'Metro Apparel Co.', net: '$9,940', drops: '1,210'},
          {name: 'Riyadh Pharmacy Hub', net: '$6,720', drops: '842'},
          {name: 'Qasr Home Goods', net: '$4,910', drops: '490'},
          {name: 'Noura Cosmetics', net: '$3,680', drops: '615'},
          {name: 'Al Safa Electronics', net: '$2,590', drops: '198'},
          {name: 'Urban Roasters', net: '$1,454', drops: '284'},
        ]
      : [
          {name: 'Tariq Al-Harbi (R-14)', net: '$418', drops: '34 stops'},
          {name: 'Nabil Saeed (R-09)', net: '$512', drops: '41 stops'},
          {name: 'Omar Khalid (R-03)', net: '$296', drops: '29 stops'},
          {name: 'Hassan Nasser (R-11)', net: '$340', drops: '31 stops'},
          {name: 'Rami Yousef (R-06)', net: '$184', drops: '22 stops'},
          {name: 'Zaid Mansoor (R-02)', net: '$265', drops: '26 stops'},
        ];

  return (
    <div className="relative rounded-2xl bg-sage-frame border border-rule/80 p-5 sm:p-8 pt-10 pb-14">
      {/* Subtle floating top callout */}
      <div className="absolute right-6 top-4 z-20 rounded-md border border-rule bg-surface px-3 py-1.5 shadow-sm text-[11px] font-mono tabular-nums text-ink-muted">
        Returns <span className="text-red-700 font-medium">-$1,946</span> netted
      </div>

      {/* Main Ledger Card */}
      <div className="relative z-10 rounded-xl border border-rule bg-surface p-5 shadow-[0_14px_40px_-16px_rgba(17,21,27,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-rule">
          <div className="inline-flex items-center gap-1 rounded-md bg-subtle p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setView('merchants')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                view === 'merchants' ? 'bg-surface text-ink shadow-xs' : 'text-ink-subtle hover:text-ink'
              }`}
            >
              Merchants
            </button>
            <button
              type="button"
              onClick={() => setView('drivers')}
              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                view === 'drivers' ? 'bg-surface text-ink shadow-xs' : 'text-ink-subtle hover:text-ink'
              }`}
            >
              Drivers
            </button>
          </div>
          <span className="text-[11px] text-ink-subtle">Last 30 days</span>
        </div>

        <div className="grid grid-cols-3 gap-3 py-4 border-b border-rule">
          <div>
            <p className="text-[11px] text-ink-subtle">Gross COD</p>
            <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-ink">$31,240</p>
          </div>
          <div>
            <p className="text-[11px] text-ink-subtle">Returns / Fee</p>
            <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-red-700">-$1,946</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-ink-subtle">Net Payout</p>
            <p className="mt-0.5 font-display text-lg font-bold tabular-nums text-verified">$29,294</p>
          </div>
        </div>

        <div className="divide-y divide-rule text-xs pt-1">
          {rows.map((r) => (
            <div key={r.name} className="flex items-center justify-between py-2.5">
              <span className="text-ink-muted truncate">{r.name}</span>
              <div className="flex items-center gap-4 font-mono tabular-nums shrink-0">
                <span className="text-ink font-medium">{r.net}</span>
                <span className="text-ink-subtle w-16 text-right">{r.drops}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating bottom toast card */}
      <div className="absolute left-5 sm:left-8 bottom-4 z-20 flex items-center gap-3 rounded-lg border border-rule bg-surface px-3.5 py-2.5 shadow-md">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#ecfdf3] text-verified font-mono text-xs font-semibold">
          $
        </div>
        <div className="text-xs leading-tight">
          <p className="font-medium text-ink">
            COD collected <span className="font-mono text-verified ml-1">+$64.00</span>
          </p>
          <p className="text-[11px] text-ink-subtle mt-0.5">Stop #06 · Driver wallet updated</p>
        </div>
      </div>
    </div>
  );
}

/* 2. Proof of Delivery & Exceptions Audit Art */
export function PodVerificationArt() {
  const groups = [
    {
      title: 'Digital Proof Verified',
      total: '112,840',
      items: [
        {label: 'Barcode scan + doorstep photo', count: '68,210'},
        {label: 'Recipient OTP confirmation', count: '29,480'},
        {label: 'Signed digital POD pad', count: '15,150'},
      ],
    },
    {
      title: 'Hub Chain-of-Custody',
      total: '122,528',
      items: [
        {label: 'Origin hub inbound scan', count: '62,110'},
        {label: 'Sorted to zone rack', count: '41,200'},
        {label: 'Line-haul bag handover', count: '19,218'},
      ],
    },
    {
      title: 'Flagged Exceptions',
      total: '8,932',
      items: [
        {label: 'Customer unreachable', count: '4,612'},
        {label: 'Address pin mismatch', count: '2,340'},
        {label: 'Rescheduled by recipient', count: '1,980'},
      ],
    },
  ];

  return (
    <div className="relative rounded-2xl bg-stone-frame border border-rule/80 p-5 sm:p-8 pb-16">
      <div className="rounded-xl border border-rule bg-surface p-5 shadow-[0_14px_40px_-16px_rgba(17,21,27,0.14)]">
        <div className="flex items-center justify-between text-xs pb-3 border-b border-rule">
          <span className="font-medium text-ink">Drops audited & verified</span>
          <span className="text-ink-subtle">Last 30 days</span>
        </div>

        <div className="flex items-end justify-between gap-4 py-4">
          <div>
            <p className="text-[11px] text-ink-subtle">Verified handoffs</p>
            <p className="font-display text-2xl font-bold tabular-nums text-ink">
              235.4k <span className="text-xs font-normal text-ink-subtle">drops</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-ink-subtle">Exceptions flagged</p>
            <p className="font-display text-2xl font-bold tabular-nums text-amber-700">
              8,932 <span className="text-xs font-normal text-ink-subtle">logged</span>
            </p>
          </div>
        </div>

        {/* Clean stacked bar */}
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-subtle mb-5" aria-hidden="true">
          <div className="h-full bg-verified" style={{width: '92%'}} />
          <div className="h-full bg-[#b45309]" style={{width: '8%'}} />
        </div>

        <div className="space-y-4">
          {groups.map((g) => (
            <div key={g.title} className="pt-2 border-t border-rule first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between text-xs font-semibold text-ink mb-1.5">
                <span>{g.title}</span>
                <span className="font-mono tabular-nums">{g.total}</span>
              </div>
              <div className="space-y-1 text-[11px] text-ink-muted">
                {g.items.map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span>{row.label}</span>
                    <span className="font-mono tabular-nums text-ink">{row.count}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Floating bottom-right exception card */}
      <div className="absolute right-5 sm:right-8 bottom-4 z-20 rounded-lg border border-rule bg-surface px-4 py-2.5 shadow-md text-xs w-52">
        <div className="flex items-center justify-between font-medium text-ink mb-1">
          <span>Re-attempt queue</span>
          <span className="font-mono tabular-nums">+204</span>
        </div>
        <div className="space-y-0.5 text-[11px] text-ink-subtle font-mono tabular-nums">
          <div className="flex justify-between">
            <span>Unreachable</span>
            <span>+128</span>
          </div>
          <div className="flex justify-between">
            <span>Wrong pin</span>
            <span>+64</span>
          </div>
          <div className="flex justify-between">
            <span>Time window</span>
            <span>+12</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 3. White-Label Domain & Integration Code Panel */
export function WhiteLabelProxyArt() {
  const [activeKey, setActiveKey] = useState<string>('webhook');
  const [copied, setCopied] = useState(false);

  const snippet = INTEGRATION_SNIPPETS[activeKey];

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(snippet.code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid overflow-hidden rounded-2xl border border-rule bg-surface lg:grid-cols-12 shadow-[0_8px_30px_-18px_rgba(17,21,27,0.12)]">
      {/* Code Panel */}
      <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-rule bg-[#fafbfc] p-5 sm:p-6 flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-rule">
          <div className="flex flex-wrap items-center gap-1 rounded-md bg-surface border border-rule p-0.5 text-[11px]">
            {Object.entries(INTEGRATION_SNIPPETS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveKey(key)}
                className={`rounded px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                  activeKey === key ? 'bg-ink text-white' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-md border border-rule bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted hover:text-ink transition-colors"
          >
            {copied ? <Check className="h-3 w-3 text-verified" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <pre className="mt-4 overflow-x-auto text-[12px] leading-relaxed font-mono text-ink-muted flex-1">
          <code>{snippet.code}</code>
        </pre>
      </div>

      {/* Custom Domain Event Stream */}
      <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-center bg-surface">
        <p className="text-xs font-semibold text-ink">Events on track.swiftline.com</p>
        <p className="text-xs text-ink-subtle mt-1 mb-5">
          Every link, notification, and API callback runs cleanly under your courier brand domain.
        </p>

        <div className="space-y-2.5">
          {snippet.events.map((ev) => (
            <div
              key={ev.path}
              className="flex items-center justify-between gap-2 rounded-lg border border-rule bg-[#fafbfc] px-3 py-2.5 text-[11px] font-mono"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-semibold text-ink shrink-0">{ev.method}</span>
                <span className="text-ink-muted truncate">{ev.path}</span>
              </div>
              <span className="text-verified font-semibold shrink-0 tabular-nums">{ev.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 4. Bento Grid Custom UI Visuals (7 Bespoke Illustrations) */
export function BentoFunnelArt() {
  const steps = [
    {label: 'Orders booked', val: '12,480', pct: '100%', h: 'h-24', color: 'from-[#cbd5e1] to-[#94a3b8]'},
    {label: 'Picked up', val: '11,930', pct: '96%', h: 'h-20', color: 'from-[#bfdbfe] to-[#93c5fd]'},
    {label: 'Hub sorted', val: '11,420', pct: '92%', h: 'h-[72px]', color: 'from-[#93c5fd] to-[#60a5fa]'},
    {label: 'Out for drop', val: '10,812', pct: '87%', h: 'h-16', color: 'from-[#60a5fa] to-[#3b82f6]'},
    {label: 'Delivered', val: '10,410', pct: '83%', h: 'h-14', color: 'from-[#3b82f6] to-[#1d4ed8]'},
  ];

  return (
    <div className="rounded-xl bg-sky-frame border border-rule/80 p-4 sm:p-5 h-56 flex items-end">
      <div className="w-full rounded-lg border border-rule bg-surface p-4 shadow-xs">
        <div className="flex items-center justify-between text-[11px] mb-3">
          <span className="font-semibold text-ink">Delivery SLA funnel</span>
          <span className="text-ink-subtle">Last 30 days</span>
        </div>
        <div className="grid grid-cols-5 gap-2 items-end">
          {steps.map((s) => (
            <div key={s.label} className="flex flex-col">
              <p className="text-[10px] text-ink-subtle truncate">{s.label}</p>
              <p className="font-mono text-xs font-semibold tabular-nums text-ink mb-1.5">{s.val}</p>
              <div className={`w-full rounded-t bg-gradient-to-b ${s.color} ${s.h} flex items-end justify-end p-1`}>
                <span className="text-[9px] font-mono tabular-nums text-white font-medium">{s.pct}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BentoDispatchRuleArt() {
  return (
    <div className="rounded-xl bg-stone-frame border border-rule/80 p-4 sm:p-5 h-56 flex flex-col justify-between gap-2.5 overflow-hidden">
      <div className="rounded-lg border border-rule bg-surface px-3.5 py-2.5 font-mono text-[11px] text-ink-muted shadow-xs">
        <div>rule(&quot;express_downtown&quot;, &#123; max_km: 8 &#125;)</div>
        <div>assign(&quot;nearest_available&quot;, &#123; bike: true &#125;)</div>
      </div>
      <div className="rounded-lg border border-rule bg-surface p-3.5 shadow-xs">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-semibold text-ink">Auto-dispatched</span>
          <span className="font-mono text-sm font-bold tabular-nums text-ink">1,204</span>
        </div>
        <p className="text-[10px] text-ink-subtle mb-2">Average match time: 1.4 seconds</p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-mono text-ink-muted pt-2 border-t border-rule">
          <span>zone: central</span>
          <span aria-hidden="true">·</span>
          <span>cod: enabled</span>
          <span aria-hidden="true">·</span>
          <span>sla: 90m</span>
        </div>
      </div>
    </div>
  );
}

export function BentoDriverTimelineArt() {
  const events = [
    {label: 'Pickup', sub: 'Merchant Hub', badge: 'Scanned'},
    {label: 'Hub Sort', sub: 'Rack B-04', badge: 'Verified'},
    {label: 'Cash COD', sub: 'Stop #06', badge: '$64.00'},
    {label: 'Delivered', sub: 'Photo POD', badge: 'Signed'},
  ];

  return (
    <div className="rounded-xl bg-sky-frame border border-rule/80 p-4 h-52 flex items-center justify-center">
      <div className="w-full rounded-lg border border-rule bg-surface p-3.5 shadow-xs divide-y divide-rule">
        {events.map((ev) => (
          <div key={ev.label} className="flex items-center justify-between py-2 first:pt-0 last:pb-0 text-xs">
            <div>
              <p className="font-medium text-ink leading-tight">{ev.label}</p>
              <p className="text-[10px] text-ink-subtle">{ev.sub}</p>
            </div>
            <span className="font-mono text-[11px] text-ink-muted">{ev.badge}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BentoRouteMapArt() {
  const [mapFailed, setMapFailed] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl border border-rule/80 bg-sage-frame h-52">
      {!mapFailed ? (
        <img
          src={BACKDROP_IMAGES.bentoMap}
          alt="Minimalist architectural urban map displaying an optimized multi-stop courier route"
          referrerPolicy="no-referrer"
          onError={() => setMapFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="h-full w-full bg-[#eef2ef]" />
      )}

      {/* Plotted Vector Route Overlay */}
      <svg viewBox="0 0 320 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path
          d="M 48 152 C 92 128, 108 82, 168 92 C 218 100, 240 52, 276 46"
          fill="none"
          stroke="#1d4ed8"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="48" cy="152" r="6" fill="#11151b" stroke="#ffffff" strokeWidth="2" />
        <circle cx="122" cy="96" r="5" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2" />
        <circle cx="204" cy="88" r="5" fill="#1d4ed8" stroke="#ffffff" strokeWidth="2" />
        <circle cx="276" cy="46" r="6" fill="#15803d" stroke="#ffffff" strokeWidth="2" />
      </svg>

      {/* Top mini floating summary */}
      <div className="absolute left-3 top-3 rounded-md border border-rule bg-surface/95 px-2.5 py-1.5 shadow-sm text-[11px]">
        <span className="font-semibold text-ink">Route R-14</span>
        <span className="text-ink-subtle font-mono tabular-nums ml-2">18 stops · 22 km</span>
      </div>
    </div>
  );
}

export function BentoWhatsAppTrackingArt() {
  return (
    <div className="rounded-xl bg-stone-frame border border-rule/80 p-4 h-52 flex flex-col justify-center gap-2.5">
      <div className="rounded-lg border border-rule bg-surface px-3.5 py-2.5 shadow-xs flex items-center gap-2.5">
        <MessageSquare className="h-4 w-4 text-verified shrink-0" aria-hidden="true" />
        <div className="text-[11px] min-w-0">
          <p className="font-semibold text-ink truncate">SwiftLine Express · WhatsApp</p>
          <p className="text-ink-subtle truncate">ETA updated automatically</p>
        </div>
      </div>

      <div className="rounded-lg border border-rule bg-surface p-3.5 shadow-xs text-[11px] leading-relaxed text-ink-muted">
        “Your parcel <span className="font-mono text-ink">MDB-4082</span> is 15 minutes away. Share pin corrections or safe-place notes on your live link.”
      </div>
    </div>
  );
}

export function BentoExportsArt() {
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const files = [
    {name: 'cod-settlements.csv', meta: 'Driver & merchant totals · 1,284 rows'},
    {name: 'merchant-invoices.pdf', meta: 'Itemized B2B billing · 42 clients'},
    {name: 'sla-exceptions.csv', meta: 'Failed & re-attempted · 312 rows'},
  ];

  return (
    <div className="rounded-xl bg-subtle border border-rule/80 p-4 sm:p-5 h-52 flex flex-col justify-center gap-2.5">
      {files.map((f) => (
        <div
          key={f.name}
          className="flex items-center justify-between gap-3 rounded-lg border border-rule bg-surface px-3.5 py-2.5 shadow-xs"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FileSpreadsheet className="h-4 w-4 text-ink-subtle shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-medium text-ink truncate">{f.name}</p>
              <p className="text-[10px] text-ink-subtle truncate">{f.meta}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setDownloaded(f.name);
              setTimeout(() => setDownloaded(null), 1600);
            }}
            className="inline-flex items-center gap-1 rounded border border-rule bg-subtle px-2.5 py-1 text-[10px] font-medium text-ink hover:bg-surface transition-colors shrink-0"
          >
            <Download className="h-3 w-3" aria-hidden="true" />
            {downloaded === f.name ? 'Ready' : 'Export'}
          </button>
        </div>
      ))}
    </div>
  );
}

export function BentoVolumeHistoryArt() {
  const bars = [22, 26, 30, 35, 31, 42, 46, 51, 56, 61, 58, 66, 71, 78, 84, 92];

  return (
    <div className="rounded-xl bg-sky-frame border border-rule/80 p-4 sm:p-5 h-52 flex items-end">
      <div className="w-full rounded-lg border border-rule bg-surface p-4 shadow-xs">
        <div className="flex items-center justify-between text-[11px] mb-3">
          <span className="font-semibold text-ink">Shipments by month</span>
          <span className="text-ink-subtle">Full archive</span>
        </div>
        <div className="flex items-end gap-1.5 h-24">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-[#608cc7]/85 hover:bg-accent transition-colors"
              style={{height: `${h}%`}}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-ink-subtle">
          <span>2024</span>
          <span>2025</span>
          <span>2026</span>
        </div>
      </div>
    </div>
  );
}

/* 5. Operational Readiness / Proof Cards (3-column) */
export function ProofFleetCardArt() {
  const [mapFailed, setMapFailed] = useState(false);
  return (
    <div className="relative overflow-hidden rounded-lg border border-rule bg-sky-frame h-36">
      {!mapFailed ? (
        <img
          src={BACKDROP_IMAGES.bentoMap}
          alt="Live fleet coverage map preview"
          referrerPolicy="no-referrer"
          onError={() => setMapFailed(true)}
          className="h-full w-full object-cover opacity-90"
        />
      ) : (
        <div className="h-full w-full bg-[#eef2f6]" />
      )}
      <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md border border-rule bg-surface px-2.5 py-1 text-[11px] font-medium text-ink shadow-xs">
        <Truck className="h-3 w-3 text-accent" aria-hidden="true" />
        48 drivers online
      </div>
    </div>
  );
}

export function ProofUptimeCardArt() {
  const services = [
    {name: 'Dispatch Panel', val: '100%'},
    {name: 'Driver Mobile API', val: '99.98%'},
    {name: 'Tracking Links', val: '100%'},
  ];
  return (
    <div className="rounded-lg border border-rule bg-sage-frame h-36 p-4 flex flex-col justify-center gap-2.5">
      {services.map((s) => (
        <div key={s.name} className="text-[11px]">
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium text-ink">{s.name}</span>
            <span className="font-mono tabular-nums text-verified">{s.val}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
            <div className="h-full bg-verified" style={{width: s.val}} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProofReleaseCardArt() {
  return (
    <div className="rounded-lg border border-rule bg-stone-frame h-36 p-4 flex flex-col justify-center gap-2">
      {[
        {date: 'Nov 14', title: 'Salla & Zid auto-sync plugin'},
        {date: 'Oct 28', title: 'OTP doorstep verification'},
        {date: 'Oct 09', title: 'Multi-branch COD settlements'},
      ].map((r) => (
        <div key={r.title} className="flex items-center justify-between gap-2 rounded border border-rule bg-surface px-2.5 py-1.5 text-[11px]">
          <span className="font-medium text-ink truncate">{r.title}</span>
          <span className="font-mono text-[10px] text-ink-subtle shrink-0">{r.date}</span>
        </div>
      ))}
    </div>
  );
}

export function ProofCardBadge({icon}: {icon: 'shield' | 'arrow'}) {
  if (icon === 'shield') {
    return <ShieldCheck className="h-3.5 w-3.5 text-ink-subtle" aria-hidden="true" />;
  }
  return <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />;
}
