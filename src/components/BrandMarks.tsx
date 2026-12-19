import type {ReactNode} from 'react';

/* Original crisp brand mark for Mandoob (route-pin geometric emblem) */
export function MandoobEmblem({className = 'h-5 w-5'}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.2C14.8 5.2 19.2 8.4 19.2 13.4C19.2 17.5 16 20.8 12 20.8C8 20.8 4.8 17.5 4.8 13.4C4.8 10.6 6.2 8.2 7.9 6.5C8.1 8.8 9.2 9.9 10.2 9.9C9.3 6.9 10.6 4.1 12 2.2Z"
        fill="currentColor"
      />
      <circle cx="12" cy="14.2" r="2.2" fill="white" fillOpacity="0.92" />
    </svg>
  );
}

/* Monochrome varied logo marks matching the density & weight mix of the reference bar */
interface LogoItem {
  id: string;
  render: () => ReactNode;
}

const ROW_ONE: LogoItem[] = [
  {
    id: 'swiftline',
    render: () => (
      <span className="font-display text-[17px] font-extrabold tracking-[0.06em] uppercase text-ink">
        SWIFTLINE
      </span>
    ),
  },
  {
    id: 'hashbox',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 18 18" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M9 1L16 5v8l-7 4-7-4V5l7-4zm0 2.6L4.4 6.2v5.6L9 14.4l4.6-2.6V6.2L9 3.6z" />
          <path d="M9 6l2.8 1.6v3.2L9 12.4 6.2 10.8V7.6L9 6z" />
        </svg>
        <span className="flex flex-col leading-[0.88] text-left">
          <span className="text-[11px] font-bold tracking-tight">HashBox</span>
          <span className="text-[8px] font-medium tracking-wider uppercase text-ink-muted">Freight</span>
        </span>
      </span>
    ),
  },
  {
    id: 'qasr',
    render: () => (
      <span className="font-editorial text-[22px] font-medium tracking-[-0.02em] text-ink">
        Qasr
      </span>
    ),
  },
  {
    id: 'meridian',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 18 18" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="9" r="8" fill="currentColor" />
          <path d="M4.2 11.4l7.2-7.2M5.6 13.4l7.8-7.8M8 14.4l6.4-6.4" stroke="white" strokeWidth="1.2" />
        </svg>
        <span className="text-[14px] font-semibold tracking-tight">Meridian</span>
      </span>
    ),
  },
  {
    id: 'rak',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" />
          <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" />
          <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" />
          <circle cx="11.75" cy="11.75" r="2.75" />
        </svg>
        <span className="text-[17px] font-extrabold tracking-tight">Rak</span>
      </span>
    ),
  },
  {
    id: 'tareeq',
    render: () => (
      <span className="inline-flex items-center gap-1 text-ink">
        <span className="text-[16px] font-bold tracking-tight">tareeq</span>
        <svg viewBox="0 0 14 14" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <path d="M1 10.5c4-.3 7.5-2.6 10-7.5l1.5 1C9.8 9.2 6 12 1 12.2v-1.7z" />
        </svg>
      </span>
    ),
  },
  {
    id: 'orbit',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2.8" />
        </svg>
        <span className="text-[16px] font-semibold tracking-tight lowercase">orbit</span>
      </span>
    ),
  },
  {
    id: 'vanguard',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 16 14" className="h-3.5 w-4" fill="currentColor" aria-hidden="true">
          <path d="M8 0l8 14H0L8 0z" />
        </svg>
        <span className="text-[15px] font-bold tracking-tight">Vanguard</span>
      </span>
    ),
  },
  {
    id: 'zaidship',
    render: () => (
      <span className="text-[16px] font-bold tracking-[-0.03em] lowercase text-ink">
        zaidship
      </span>
    ),
  },
];

const ROW_TWO: LogoItem[] = [
  {
    id: 'gulfdrop',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <path d="M4 2a4 4 0 014 4v2a4 4 0 004 4v2H4V2z" />
        </svg>
        <span className="text-[15px] font-bold tracking-tight">GulfDrop</span>
      </span>
    ),
  },
  {
    id: 'navline',
    render: () => (
      <span className="text-[16px] font-extrabold tracking-[0.12em] uppercase text-ink">
        n<span className="inline-block -skew-x-12">a</span>v<span className="inline-block skew-x-6">a</span>n
      </span>
    ),
  },
  {
    id: 'cedar',
    render: () => (
      <span className="text-[17px] font-bold tracking-[-0.02em] text-ink">CedarX</span>
    ),
  },
  {
    id: 'monzo-post',
    render: () => (
      <span className="text-[17px] font-extrabold tracking-[-0.03em] lowercase text-ink">
        kargo
      </span>
    ),
  },
  {
    id: 'hubpack',
    render: () => (
      <span className="inline-flex items-baseline text-[15px] font-extrabold italic tracking-tight text-ink">
        Hub<span className="font-semibold not-italic">Pack</span>
      </span>
    ),
  },
  {
    id: 'atlas-box',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] border-[1.75px] border-ink font-editorial text-[12px] font-semibold">
          A
        </span>
        <span className="text-[14px] font-semibold tracking-tight">Atlas</span>
      </span>
    ),
  },
  {
    id: 'legora',
    render: () => (
      <span className="font-editorial text-[16px] font-medium tracking-[0.16em] uppercase text-ink">
        SAHARA
      </span>
    ),
  },
  {
    id: 'relay',
    render: () => (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 18 18" className="h-4 w-4" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="4" r="1.4" />
          <circle cx="13.5" cy="6.5" r="1.4" />
          <circle cx="13.5" cy="11.5" r="1.4" />
          <circle cx="9" cy="14" r="1.4" />
          <circle cx="4.5" cy="11.5" r="1.4" />
          <circle cx="4.5" cy="6.5" r="1.4" />
          <circle cx="9" cy="9" r="2.1" />
        </svg>
        <span className="text-[14px] font-extrabold tracking-[0.06em] uppercase">RELAY</span>
      </span>
    ),
  },
];

export function CourierLogoStrip() {
  return (
    <div className="mx-auto max-w-[1040px] px-6 py-10 sm:py-14">
      <div className="flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-10 gap-y-5">
        {ROW_ONE.map((item) => (
          <div key={item.id} className="opacity-90 hover:opacity-100 transition-opacity select-none">
            {item.render()}
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 sm:gap-x-10 gap-y-5">
        {ROW_TWO.map((item) => (
          <div key={item.id} className="opacity-90 hover:opacity-100 transition-opacity select-none">
            {item.render()}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SmallTileLogos() {
  const tiles = [
    {id: 'swift', node: <span className="text-[13px] font-extrabold tracking-[0.08em] uppercase text-ink/45">SWIFTLINE</span>},
    {id: 'rak', node: <span className="text-[14px] font-extrabold tracking-tight text-ink/45">Metro Parcel</span>},
    {id: 'qasr', node: <span className="font-editorial text-[19px] text-ink/45">Qasr</span>},
    {id: 'hub', node: <span className="text-[13px] font-bold tracking-tight text-ink/45">Gulf Rapid</span>},
    {id: 'cedar', node: <span className="text-[14px] font-bold tracking-tight text-ink/45">CedarX</span>},
    {
      id: 'atlas',
      node: (
        <span className="inline-flex items-center gap-1.5 text-ink/45">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" />
            <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" />
            <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" />
            <circle cx="11.75" cy="11.75" r="2.75" />
          </svg>
          <span className="text-[14px] font-extrabold">Atlas</span>
        </span>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-2.5 max-w-[430px]">
      {tiles.map((t) => (
        <div
          key={t.id}
          className="flex h-12 items-center justify-center rounded-md border border-rule/80 bg-[#faf9f7] px-2 select-none"
        >
          {t.node}
        </div>
      ))}
    </div>
  );
}

/* Monochrome quote card brand lockups matching Fin / Linear / Airbnb / Square in reference */
export function QuoteCardLogo({variant}: {variant: 'metro' | 'gulf' | 'cedar' | 'atlas'}) {
  if (variant === 'metro') {
    return (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1" />
          <rect x="9" y="1.5" width="5.5" height="5.5" rx="1" />
          <rect x="1.5" y="9" width="5.5" height="5.5" rx="1" />
          <circle cx="11.75" cy="11.75" r="2.75" />
        </svg>
        <span className="text-[15px] font-extrabold tracking-tight">Metro</span>
      </span>
    );
  }
  if (variant === 'gulf') {
    return (
      <span className="inline-flex items-center gap-1.5 text-ink">
        <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="9" r="8" />
          <path d="M4.2 11.4l7.2-7.2M5.6 13.4l7.8-7.8M8 14.4l6.4-6.4" stroke="white" strokeWidth="1.2" />
        </svg>
        <span className="text-[14px] font-bold tracking-tight">GulfRapid</span>
      </span>
    );
  }
  if (variant === 'cedar') {
    return (
      <span className="inline-flex items-center gap-1.5 text-flame">
        <svg viewBox="0 0 18 18" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M9 2.5C6.5 7 4 10.6 4 13a5 5 0 0010 0c0-2.4-2.5-6-5-10.5z" />
          <circle cx="9" cy="12.5" r="1.4" fill="currentColor" stroke="none" />
        </svg>
        <span className="text-[14px] font-bold tracking-tight text-ink">CedarX</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-ink">
      <span className="inline-flex h-4 w-4 items-center justify-center rounded-[3px] border-[1.75px] border-ink">
        <span className="h-1.5 w-1.5 rounded-[1px] bg-ink" />
      </span>
      <span className="text-[14px] font-bold tracking-tight">Atlas Cargo</span>
    </span>
  );
}

/* 4 Tapered G2-style Leader Award Shield Ribbons */
const BADGES = [
  {label: 'Momentum\nLeader', season: 'WINTER 2026', ribbon: '#e85d24', accent: '#f5b041'},
  {label: 'Leader', season: 'WINTER 2026', ribbon: '#f25533', accent: '#ff9676'},
  {label: 'Best\nSupport', season: 'WINTER 2026', ribbon: '#0d7e8a', accent: '#62c4cc'},
  {label: 'Fastest\nOnboarding', season: 'WINTER 2026', ribbon: '#0e6e46', accent: '#58c091'},
];

export function AwardShieldRow() {
  return (
    <div className="mx-auto mt-16 grid max-w-[740px] grid-cols-2 sm:grid-cols-4 gap-6 place-items-center">
      {BADGES.map((badge) => (
        <div key={badge.label} className="relative w-[108px] select-none group">
          <svg viewBox="0 0 112 128" className="w-full h-auto drop-shadow-[0_6px_14px_rgba(23,22,20,0.08)]" aria-hidden="true">
            {/* Tapered white shield body */}
            <path
              d="M10 10 H102 V86 L56 118 L10 86 Z"
              fill="#ffffff"
              stroke="#dcd8cf"
              strokeWidth="1.5"
            />
            {/* Inner colored border notch */}
            <path
              d="M15 32 H97 V83 L56 111 L15 83 Z"
              fill="#ffffff"
              stroke={badge.ribbon}
              strokeWidth="1.2"
              strokeOpacity="0.28"
            />
            {/* Top ribbon header */}
            <path d="M10 10 H102 V30 H10 Z" fill="#f7f5f0" />
            <rect x="10" y="10" width="92" height="2" fill={badge.ribbon} />
            {/* Small emblem badge top-right */}
            <circle cx="91" cy="20" r="6" fill={badge.ribbon} />
            <text
              x="91"
              y="22.8"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="7"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              M
            </text>
            {/* Season micro label */}
            <text
              x="18"
              y="23"
              fill="#6e6961"
              fontSize="6.5"
              fontWeight="700"
              letterSpacing="0.06em"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              {badge.season}
            </text>
            {/* Bottom diagonal ribbon flare */}
            <path d="M10 78 L56 110 L102 78 V86 L56 118 L10 86 Z" fill={badge.ribbon} />
            <path d="M10 74 L56 106 L102 74 V78 L56 110 L10 78 Z" fill={badge.accent} fillOpacity="0.55" />
          </svg>
          <div className="absolute inset-x-3 top-[36px] flex h-[40px] items-center justify-center text-center">
            <span className="whitespace-pre-line text-[12px] font-bold leading-[1.15] text-ink">
              {badge.label}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
