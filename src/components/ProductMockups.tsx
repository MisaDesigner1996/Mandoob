import {Check, MapPin, Package, ScanLine, ShieldCheck, Truck} from 'lucide-react';
import type {PlatformRoleKey, ViewMode} from '../data/wireframeData';

interface RoleMockupProps {
  role: PlatformRoleKey;
  viewMode: ViewMode;
}

export function RoleMockup({role, viewMode}: RoleMockupProps) {
  const wf = viewMode === 'wireframe';

  const shellClass = wf
    ? 'rounded-lg border border-dashed border-rule-strong bg-[#f2f2ee] p-5'
    : 'rounded-lg border border-rule bg-surface p-5 shadow-sm';

  const innerSurface = wf
    ? 'rounded-md border border-rule bg-white/70 p-4'
    : 'rounded-md border border-rule bg-[#f8f9fb] p-4';

  if (role === 'dispatcher') {
    const shipments = [
      {id: 'MDB-4082', zone: 'Downtown N.', driver: 'Tariq H.', status: 'In Transit', eta: '14 min'},
      {id: 'MDB-4085', zone: 'West Marina', driver: 'Omar K.', status: 'Picked Up', eta: '28 min'},
      {id: 'MDB-4089', zone: 'Industrial E.', driver: 'Unassigned', status: 'Auto-Queued', eta: 'Assign'},
      {id: 'MDB-4091', zone: 'Central Hub', driver: 'Nabil S.', status: 'Delivered', eta: 'POD OK'},
    ];

    return (
      <div className={shellClass}>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-rule text-xs">
          <span className="font-medium text-ink">Dispatch Console — Live Shift Overview</span>
          <span className="font-mono tabular-nums text-ink-subtle">48 Active · 6 Idle · 3 Delayed</span>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col gap-3">
            <div className={`${innerSurface} relative h-52 overflow-hidden flex flex-col justify-between`}>
              <svg
                viewBox="0 0 360 180"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <pattern id="cityGrid" width="36" height="36" patternUnits="userSpaceOnUse">
                    <path
                      d="M 36 0 L 0 0 0 36"
                      fill="none"
                      stroke={wf ? '#d5d9df' : '#e2e8f0'}
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="360" height="180" fill="url(#cityGrid)" />
                <path
                  d="M 42 135 C 95 110, 118 68, 178 78 C 228 86, 260 44, 314 52"
                  fill="none"
                  stroke={wf ? '#4b5563' : '#1d4ed8'}
                  strokeWidth="2.5"
                  strokeDasharray={wf ? '5 4' : 'none'}
                />
                <path
                  d="M 62 42 C 130 58, 150 118, 224 128 C 266 134, 286 112, 326 116"
                  fill="none"
                  stroke={wf ? '#9ca3af' : '#64748b'}
                  strokeWidth="1.75"
                  strokeDasharray="4 4"
                />
                <circle cx="42" cy="135" r="5" fill={wf ? '#11151b' : '#1d4ed8'} />
                <circle cx="178" cy="78" r="5" fill={wf ? '#11151b' : '#1d4ed8'} />
                <circle cx="314" cy="52" r="5" fill={wf ? '#11151b' : '#11151b'} />
                <circle cx="224" cy="128" r="4" fill={wf ? '#6b7280' : '#475569'} />
              </svg>

              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="font-mono text-ink-muted bg-white/90 px-2 py-1 rounded border border-rule">
                  Zone Map Preview
                </span>
                <span className="font-mono tabular-nums text-ink-subtle bg-white/90 px-2 py-1 rounded border border-rule">
                  12 Active Zones
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between text-xs bg-white/95 border border-rule rounded px-3 py-2">
                <span className="text-ink font-medium">Route R-14 · Downtown Loop</span>
                <span className="font-mono tabular-nums text-ink-muted">18 / 22 stops</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-left">
              <div className={innerSurface}>
                <p className="text-xs text-ink-subtle">On-time SLA</p>
                <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink">96.4%</p>
              </div>
              <div className={innerSurface}>
                <p className="text-xs text-ink-subtle">Unassigned</p>
                <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink">04</p>
              </div>
              <div className={innerSurface}>
                <p className="text-xs text-ink-subtle">COD Expected</p>
                <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink">$4,820</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className={`${innerSurface} h-full`}>
              <p className="text-xs font-medium text-ink mb-3">Active Dispatch Queue</p>
              <div className="divide-y divide-rule text-xs">
                {shipments.map((row) => (
                  <div key={row.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono tabular-nums font-medium text-ink">{row.id}</p>
                      <p className="text-ink-subtle truncate">
                        {row.zone} · {row.driver}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-medium text-ink">{row.status}</p>
                      <p className="font-mono tabular-nums text-ink-subtle">{row.eta}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'driver') {
    return (
      <div className={shellClass}>
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-rule text-xs">
          <span className="font-medium text-ink">Driver App — Mobile Screen Layout</span>
          <span className="font-mono text-ink-subtle">iOS & Android</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 items-stretch">
          <div className={`${innerSurface} max-w-xs w-full mx-auto flex flex-col justify-between`}>
            <div>
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-rule text-xs">
                <span className="font-medium text-ink">Stop 06 of 14</span>
                <span className="font-mono tabular-nums text-ink-subtle">COD $64.00</span>
              </div>
              <p className="text-sm font-medium text-ink">Al Olaya District, Tower B</p>
              <p className="text-xs text-ink-muted mt-1">Recipient: Sara Al-Mansoor · Office 402</p>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between border border-rule bg-surface rounded px-3 py-2">
                  <span className="flex items-center gap-2 text-ink">
                    <ScanLine className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    Parcel Barcode Scan
                  </span>
                  <span className="font-mono text-ink-muted">Verified</span>
                </div>
                <div className="flex items-center justify-between border border-rule bg-surface rounded px-3 py-2">
                  <span className="flex items-center gap-2 text-ink">
                    <ShieldCheck className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                    Photo + Signature POD
                  </span>
                  <span className="font-mono text-ink-muted">Required</span>
                </div>
              </div>
            </div>

            <div className={`mt-5 py-2.5 px-3 rounded text-center text-xs font-medium ${wf ? 'border border-ink text-ink bg-white' : 'bg-accent text-white'}`}>
              Confirm Cash & Complete Stop
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3">
            <div className={innerSurface}>
              <p className="text-xs text-ink-subtle">Shift Cash in Hand</p>
              <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-ink">$418.50</p>
              <p className="text-xs text-ink-muted mt-1">Synced directly to driver wallet ledger for evening handover.</p>
            </div>
            <div className={innerSurface}>
              <p className="text-xs font-medium text-ink mb-2">Driver Workflow Guards</p>
              <ul className="space-y-1.5 text-xs text-ink-muted">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-ink" aria-hidden="true" />
                  <span>Geofenced delivery confirmation</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-ink" aria-hidden="true" />
                  <span>Structured failed-attempt reason codes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-ink" aria-hidden="true" />
                  <span>Masked recipient calling inside the app</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (role === 'merchant') {
    const orders = [
      {ref: 'SHP-99412', dest: 'Downtown · Express', cod: '$112.00', state: 'Out for Delivery'},
      {ref: 'SHP-99415', dest: 'North Gate · Same-Day', cod: 'Prepaid', state: 'Sorted at Hub'},
      {ref: 'SHP-99419', dest: 'Harbor Rd · Next-Day', cod: '$48.00', state: 'Delivered'},
    ];

    return (
      <div className={shellClass}>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-rule text-xs">
          <span className="font-medium text-ink">Merchant Portal — B2B Client View</span>
          <span className="font-mono text-ink-subtle">Custom Branded Domain</span>
        </div>

        <div className="grid gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={innerSurface}>
              <p className="text-xs text-ink-subtle">Shipments This Week</p>
              <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink">312</p>
            </div>
            <div className={innerSurface}>
              <p className="text-xs text-ink-subtle">Pending COD Payout</p>
              <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink">$6,240</p>
            </div>
            <div className={innerSurface}>
              <p className="text-xs text-ink-subtle">First-Attempt Rate</p>
              <p className="mt-1 font-mono text-lg font-medium tabular-nums text-ink">94.8%</p>
            </div>
          </div>

          <div className={`${innerSurface} overflow-x-auto`}>
            <div className="flex items-center justify-between mb-3 text-xs">
              <span className="font-medium text-ink">Recent Bulk Uploads</span>
              <span className="text-ink-subtle">CSV Import · Print Labels · Export Invoice</span>
            </div>
            <table className="w-full text-left text-xs min-w-[380px]">
              <thead>
                <tr className="border-b border-rule text-ink-subtle">
                  <th className="pb-2 font-medium">Waybill</th>
                  <th className="pb-2 font-medium">Service</th>
                  <th className="pb-2 font-medium">Payment</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {orders.map((order) => (
                  <tr key={order.ref}>
                    <td className="py-2.5 font-mono tabular-nums text-ink">{order.ref}</td>
                    <td className="py-2.5 text-ink-muted">{order.dest}</td>
                    <td className="py-2.5 font-mono tabular-nums text-ink">{order.cod}</td>
                    <td className="py-2.5 text-right font-medium text-ink">{order.state}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={shellClass}>
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-rule text-xs">
        <span className="font-medium text-ink">Recipient Live Tracking Link</span>
        <span className="font-mono text-ink-subtle">track.yourcourier.com</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-12 items-stretch">
        <div className={`sm:col-span-7 ${innerSurface} flex flex-col justify-between`}>
          <div>
            <p className="text-xs text-ink-subtle">Estimated Arrival Window</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink tabular-nums">2:15 – 2:35 PM</p>
            <p className="text-xs text-ink-muted mt-1">Order MDB-4082 · Arriving in 2 stops</p>
          </div>

          <div className="mt-5 space-y-3 text-xs">
            {[
              {icon: Package, title: 'Parcel collected from merchant', time: '09:42 AM'},
              {icon: Truck, title: 'Out for delivery with driver', time: '12:58 PM'},
              {icon: MapPin, title: 'Arriving at your address', time: 'Est. 2:20 PM'},
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="flex items-center justify-between gap-2 pb-2.5 border-b border-rule last:border-b-0 last:pb-0">
                  <span className="flex items-center gap-2 text-ink">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                    <span>{step.title}</span>
                  </span>
                  <span className="font-mono tabular-nums text-ink-subtle shrink-0">{step.time}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={`sm:col-span-5 ${innerSurface} flex flex-col justify-between`}>
          <div>
            <p className="text-xs font-medium text-ink mb-2">Automated Notifications</p>
            <div className="border border-rule bg-surface rounded p-3 text-xs leading-relaxed text-ink-muted">
              “Your parcel from Metro Apparel is 15 minutes away. Share gate instructions or view live location here.”
            </div>
            <p className="text-xs text-ink-subtle mt-2">Sent via WhatsApp Business or SMS under your courier brand name.</p>
          </div>
          <div className="pt-4 mt-4 border-t border-rule text-xs text-ink-muted">
            Self-serve note updates cut repeat redelivery attempts.
          </div>
        </div>
      </div>
    </div>
  );
}

export function CodLedgerMockup({viewMode}: {viewMode: ViewMode}) {
  const wf = viewMode === 'wireframe';

  const entries = [
    {party: 'Merchant Wallet', role: 'Order payout due', amount: '+$4,120.00', state: 'Ready to Settle'},
    {party: 'Driver Wallet (Tariq)', role: 'COD cash collected', amount: '-$418.50', state: 'Pending Handover'},
    {party: 'Delivery Fee Revenue', role: 'B2B rate card margin', amount: '+$965.00', state: 'Invoiced'},
  ];

  return (
    <div
      className={`rounded-lg p-5 ${
        wf
          ? 'border border-dashed border-rule-strong bg-[#f2f2ee]'
          : 'border border-rule bg-surface shadow-sm'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-rule text-xs">
        <span className="font-medium text-ink">3-Party COD & Wallet Ledger</span>
        <span className="font-mono text-ink-subtle">Shift Close Summary</span>
      </div>

      <div className="divide-y divide-rule">
        {entries.map((item) => (
          <div key={item.party} className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink">{item.party}</p>
              <p className="text-xs text-ink-subtle">{item.role}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm font-medium tabular-nums text-ink">{item.amount}</p>
              <p className="text-xs text-ink-muted">{item.state}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-rule flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <span>Zero manual spreadsheet copying between dispatch and finance.</span>
        <span className="font-mono text-ink">Export CSV / PDF</span>
      </div>
    </div>
  );
}

export function WhiteLabelMockup({viewMode}: {viewMode: ViewMode}) {
  const wf = viewMode === 'wireframe';

  return (
    <div
      className={`rounded-lg p-5 ${
        wf
          ? 'border border-dashed border-rule-strong bg-[#f2f2ee]'
          : 'border border-rule bg-surface shadow-sm'
      }`}
    >
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-rule text-xs">
        <span className="font-medium text-ink">Your Brand Experience Layer</span>
        <span className="font-mono text-ink-subtle">Zero Mandoob Branding</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-md border border-rule bg-surface p-4">
          <p className="text-xs text-ink-subtle mb-2">Before · Generic Vendor</p>
          <p className="text-sm font-medium text-ink-muted">track.thirdparty-app.io/8391</p>
          <p className="text-xs text-ink-subtle mt-2 leading-relaxed">
            Merchants see the software vendor’s name, unrelated support links, and default theme colors.
          </p>
        </div>

        <div className={`rounded-md p-4 ${wf ? 'border border-ink bg-white' : 'border border-accent bg-[#eff4ff]'}`}>
          <p className={`text-xs mb-2 ${wf ? 'text-ink' : 'text-accent font-medium'}`}>After · White-Label Mandoob</p>
          <p className="text-sm font-semibold text-ink">track.swiftline-express.com</p>
          <p className="text-xs text-ink-muted mt-2 leading-relaxed">
            Your own logo, custom colors, branded SMS/WhatsApp sender ID, and dedicated mobile apps.
          </p>
        </div>
      </div>
    </div>
  );
}
