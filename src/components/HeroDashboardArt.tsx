import {useState} from 'react';
import {Calendar, Filter, Lock, MapPin} from 'lucide-react';
import {BACKDROP_IMAGES} from '../data/mandoobContent';

const BAR_DATA = [
  {day: '17 Sep', volume: 36, sla: 92},
  {day: '18 Sep', volume: 44, sla: 94},
  {day: '19 Sep', volume: 38, sla: 91},
  {day: '20 Sep', volume: 28, sla: 95},
  {day: '21 Sep', volume: 52, sla: 96},
  {day: '22 Sep', volume: 64, sla: 97},
  {day: '23 Sep', volume: 49, sla: 94},
  {day: '24 Sep', volume: 58, sla: 96},
  {day: '25 Sep', volume: 67, sla: 97},
  {day: '26 Sep', volume: 43, sla: 93},
  {day: '27 Sep', volume: 35, sla: 95},
  {day: '28 Sep', volume: 62, sla: 96},
  {day: '29 Sep', volume: 71, sla: 98},
  {day: '30 Sep', volume: 54, sla: 95},
  {day: '01 Oct', volume: 66, sla: 97},
  {day: '02 Oct', volume: 79, sla: 97},
  {day: '03 Oct', volume: 48, sla: 94},
  {day: '04 Oct', volume: 39, sla: 95},
  {day: '05 Oct', volume: 72, sla: 98},
  {day: '06 Oct', volume: 82, sla: 97},
  {day: '07 Oct', volume: 63, sla: 96},
  {day: '08 Oct', volume: 74, sla: 97},
  {day: '09 Oct', volume: 88, sla: 98},
];

const ZONE_ROWS = [
  {name: 'Downtown North', cod: '$9.4k', drops: '18.2k'},
  {name: 'West Marina', cod: '$6.2k', drops: '14.9k'},
  {name: 'Al Olaya Hub', cod: '$8.1k', drops: '22.4k'},
  {name: 'Industrial East', cod: '$4.7k', drops: '11.3k'},
  {name: 'Airport Corridor', cod: '$3.5k', drops: '9.8k'},
];

const CHANNEL_ROWS = [
  {name: 'Shopify Sync', rev: '$11.4k', orders: '32.1k'},
  {name: 'Merchant Portal', rev: '$8.7k', orders: '24.6k'},
  {name: 'Bulk CSV Import', rev: '$5.2k', orders: '16.4k'},
  {name: 'REST API', rev: '$4.1k', orders: '12.8k'},
  {name: 'WooCommerce', rev: '$2.4k', orders: '5.7k'},
];

const DRIVER_ROWS = [
  {name: 'Tariq Al-Harbi', cod: '$418', drops: '34 stops'},
  {name: 'Omar Khalid', cod: '$296', drops: '29 stops'},
  {name: 'Nabil Saeed', cod: '$512', drops: '41 stops'},
  {name: 'Rami Yousef', cod: '$184', drops: '22 stops'},
  {name: 'Hassan Nasser', cod: '$340', drops: '31 stops'},
];

export function HeroDashboardArt() {
  const [tableTab, setTableTab] = useState<'zones' | 'drivers'>('zones');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const activePoint = hoveredIdx !== null ? BAR_DATA[hoveredIdx] : null;
  const rows = tableTab === 'zones' ? ZONE_ROWS : DRIVER_ROWS;

  // Build SVG path for SLA line across 23 points
  const chartW = 760;
  const chartH = 180;
  const stepX = chartW / (BAR_DATA.length - 1);
  const linePath = BAR_DATA.map((d, i) => {
    const x = i * stepX;
    const y = chartH - ((d.sla - 82) / 20) * (chartH - 36) - 18;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const areaPath = `${linePath} L ${chartW} ${chartH} L 0 ${chartH} Z`;

  return (
    <div className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-rule p-4 sm:p-8 lg:p-10">
      {/* Atmospheric Serene Backdrop */}
      {!backdropFailed ? (
        <img
          src={BACKDROP_IMAGES.heroHorizon}
          alt="Soft sunlit coastal horizon backdrop framing the Mandoob dashboard"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#edf2f4] via-[#e4ebe8] to-[#dadfce]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-white/15" />

      {/* Crisp Browser-Framed Dispatch Console */}
      <div className="relative z-10 overflow-hidden rounded-xl border border-rule bg-surface shadow-[0_24px_60px_-20px_rgba(17,21,27,0.22)]">
        {/* Browser Chrome */}
        <div className="flex items-center justify-between gap-3 border-b border-rule bg-[#fafafa] px-4 py-2.5">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#d8dde4]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d8dde4]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#d8dde4]" />
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-rule bg-surface px-3 py-1 text-[11px] text-ink-muted max-w-[260px] truncate">
            <Lock className="h-3 w-3 shrink-0 text-ink-subtle" aria-hidden="true" />
            <span className="font-mono truncate">app.mandoob.io/dispatch</span>
          </div>

          <div className="hidden sm:flex items-center gap-1 text-[11px] text-ink-subtle">
            <MapPin className="h-3 w-3" aria-hidden="true" />
            <span>Riyadh · 12 Zones</span>
          </div>
        </div>

        {/* Dashboard Body */}
        <div className="p-4 sm:p-6">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rule">
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-rule bg-surface px-2.5 py-1.5 font-medium text-ink">
                <Filter className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
                All Branches
              </span>
              <span className="text-ink-subtle hidden sm:inline">48 active drivers · 3 hubs</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-rule bg-surface px-2.5 py-1.5">
                <Calendar className="h-3 w-3 text-ink-subtle" aria-hidden="true" />
                Last 30 days
              </span>
              <span className="hidden sm:inline-flex items-center rounded-md border border-rule bg-surface px-2.5 py-1.5 text-ink-subtle">
                vs previous month
              </span>
            </div>
          </div>

          {/* 6-Column KPI Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 py-5 border-b border-rule">
            {[
              {label: 'Deliveries', value: '91.6k', delta: '+11%', positive: true},
              {label: 'On-time SLA', value: '96.8%', delta: '+2.4%', positive: true},
              {label: 'Active Drivers', value: '244', delta: '+9%', positive: true},
              {label: 'Failed Rate', value: '2.1%', delta: '-0.8%', positive: true},
              {label: 'Avg Drop Time', value: '18m', delta: '-3m', positive: true},
              {label: 'COD Settled', value: '$293k', delta: '+14%', positive: true},
            ].map((kpi) => (
              <div key={kpi.label}>
                <div className="flex items-center justify-between gap-1 text-[11px] text-ink-subtle">
                  <span>{kpi.label}</span>
                  <span className="font-mono tabular-nums text-verified">{kpi.delta}</span>
                </div>
                <p className="mt-1 font-display text-lg sm:text-xl font-bold tracking-tight tabular-nums text-ink">
                  {kpi.value}
                </p>
              </div>
            ))}
          </div>

          {/* Combo Chart */}
          <div className="relative py-5 border-b border-rule">
            <div className="mb-2 flex items-center justify-between text-[11px] text-ink-subtle">
              <span>Daily completed deliveries vs on-time SLA %</span>
              {activePoint ? (
                <span className="font-mono tabular-nums text-ink">
                  {activePoint.day}: {(activePoint.volume * 52).toLocaleString()} drops · {activePoint.sla}% SLA
                </span>
              ) : (
                <span className="font-mono">Hover bars to inspect daily volume</span>
              )}
            </div>

            <div className="w-full overflow-x-auto">
              <svg viewBox={`0 0 ${chartW} ${chartH + 22}`} className="w-full min-w-[520px] h-44 sm:h-48">
                {/* Horizontal gridlines */}
                {[0.2, 0.5, 0.8].map((pos) => (
                  <line
                    key={pos}
                    x1="0"
                    x2={chartW}
                    y1={chartH * pos}
                    y2={chartH * pos}
                    stroke="#eef0f3"
                    strokeWidth="1"
                  />
                ))}

                {/* SLA Area + Line */}
                <path d={areaPath} fill="#e8f1fb" fillOpacity="0.6" />
                <path d={linePath} fill="none" stroke="#6488b8" strokeWidth="1.75" />

                {/* Volume Bars */}
                {BAR_DATA.map((d, i) => {
                  const barW = 14;
                  const x = i * stepX - barW / 2;
                  const h = (d.volume / 100) * (chartH - 36);
                  const y = chartH - h;
                  const isHovered = hoveredIdx === i;
                  return (
                    <g
                      key={d.day}
                      onMouseEnter={() => setHoveredIdx(i)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x - 6}
                        y={0}
                        width={barW + 12}
                        height={chartH}
                        fill="transparent"
                      />
                      <rect
                        x={Math.max(0, Math.min(chartW - barW, x))}
                        y={y}
                        width={barW}
                        height={h}
                        rx="2"
                        fill={isHovered ? '#11151b' : '#16a34a'}
                        fillOpacity={isHovered ? 0.95 : 0.82}
                        className="transition-colors duration-150"
                      />
                      {i % 4 === 0 ? (
                        <text
                          x={Math.max(18, Math.min(chartW - 18, i * stepX))}
                          y={chartH + 16}
                          textAnchor="middle"
                          className="fill-[#747e8a] text-[10px] font-mono"
                        >
                          {d.day}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Bottom 2-Column Data Breakdown */}
          <div className="grid gap-6 pt-5 md:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-rule">
                <span className="text-xs font-semibold text-ink">Coverage</span>
                <div className="flex items-center gap-1 rounded bg-subtle p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setTableTab('zones')}
                    className={`rounded px-2 py-0.5 font-medium transition-colors ${
                      tableTab === 'zones' ? 'bg-surface text-ink shadow-xs' : 'text-ink-subtle hover:text-ink'
                    }`}
                  >
                    Zones
                  </button>
                  <button
                    type="button"
                    onClick={() => setTableTab('drivers')}
                    className={`rounded px-2 py-0.5 font-medium transition-colors ${
                      tableTab === 'drivers' ? 'bg-surface text-ink shadow-xs' : 'text-ink-subtle hover:text-ink'
                    }`}
                  >
                    Drivers
                  </button>
                </div>
              </div>
              <div className="divide-y divide-rule text-xs">
                {rows.map((r) => (
                  <div key={r.name} className="flex items-center justify-between py-2">
                    <span className="text-ink-muted truncate">{r.name}</span>
                    <div className="flex items-center gap-5 font-mono tabular-nums shrink-0">
                      <span className="text-ink font-medium">{r.cod}</span>
                      <span className="text-ink-subtle w-14 text-right">{r.drops}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-rule">
                <span className="text-xs font-semibold text-ink">Order Sources</span>
                <span className="text-[11px] text-ink-subtle">Revenue · Volume</span>
              </div>
              <div className="divide-y divide-rule text-xs">
                {CHANNEL_ROWS.map((c) => (
                  <div key={c.name} className="flex items-center justify-between py-2">
                    <span className="text-ink-muted truncate">{c.name}</span>
                    <div className="flex items-center gap-5 font-mono tabular-nums shrink-0">
                      <span className="text-ink font-medium">{c.rev}</span>
                      <span className="text-ink-subtle w-14 text-right">{c.orders}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
