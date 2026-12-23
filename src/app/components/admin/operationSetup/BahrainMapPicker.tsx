import type { ZoneConfig } from '../../../data/operationSetupStore';

export interface MapMarkerItem {
  id: string;
  label: string;
  x: number;
  y: number;
  color?: string;
  active?: boolean;
  highlight?: boolean;
  badge?: string;
}

interface BahrainMapPickerProps {
  zones?: ZoneConfig[];
  selectedZoneId?: string | null;
  markers?: MapMarkerItem[];
  pin?: { x: number; y: number; label?: string; radius?: number; color?: string } | null;
  onMapClick?: (coords: { x: number; y: number }) => void;
  onSelectZone?: (zoneId: string) => void;
  onSelectMarker?: (markerId: string) => void;
  heightClass?: string;
  ariaLabel?: string;
}

export function BahrainMapPicker({
  zones = [],
  selectedZoneId = null,
  markers = [],
  pin = null,
  onMapClick,
  onSelectZone,
  onSelectMarker,
  heightClass = 'h-[360px]',
  ariaLabel = 'Interactive Bahrain map',
}: BahrainMapPickerProps) {
  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onMapClick) return;
    if ((e.target as Element).closest('[data-stop-map-click="true"]')) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 1000);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 680);
    onMapClick({
      x: Math.max(40, Math.min(960, x)),
      y: Math.max(40, Math.min(640, y)),
    });
  };

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl border border-[#dce3ef] bg-[#dce7f4] overflow-hidden select-none`}
    >
      <svg
        viewBox="0 0 1000 680"
        preserveAspectRatio="xMidYMid meet"
        className={`w-full h-full ${onMapClick ? 'cursor-crosshair' : ''}`}
        onClick={handleClick}
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <pattern id="ops-sea-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#cfdded" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="1000" height="680" fill="#dce7f4" />
        <rect width="1000" height="680" fill="url(#ops-sea-grid)" />

        {/* Bahrain Main Island */}
        <path
          d="M 215 160 Q 335 120, 485 152 Q 555 168, 560 230 Q 565 290, 585 335 Q 570 430, 505 565 Q 435 635, 345 600 Q 255 555, 228 455 Q 195 360, 200 260 Z"
          fill="#f7f9fd"
          stroke="#c1d1e5"
          strokeWidth="2.5"
        />
        {/* Muharraq Island */}
        <path
          d="M 575 140 Q 655 100, 725 142 Q 740 198, 665 224 Q 585 215, 575 140 Z"
          fill="#f7f9fd"
          stroke="#c1d1e5"
          strokeWidth="2.5"
        />
        {/* Amwaj Islands */}
        <ellipse cx="755" cy="118" rx="40" ry="26" fill="#f7f9fd" stroke="#c1d1e5" strokeWidth="2" />
        {/* Sitra Island */}
        <path
          d="M 575 352 Q 645 340, 662 405 Q 645 452, 585 438 Z"
          fill="#f7f9fd"
          stroke="#c1d1e5"
          strokeWidth="2"
        />

        {/* Causeways & Highways */}
        <line x1="510" y1="185" x2="588" y2="178" stroke="#ffffff" strokeWidth="8" />
        <line x1="510" y1="185" x2="588" y2="178" stroke="#b6c6de" strokeWidth="1.5" strokeDasharray="4 4" />
        <line x1="705" y1="142" x2="730" y2="128" stroke="#ffffff" strokeWidth="6" />
        <line x1="548" y1="365" x2="586" y2="380" stroke="#ffffff" strokeWidth="7" />
        <path d="M 240 265 Q 350 220, 520 245" fill="none" stroke="#e2eaf5" strokeWidth="6" strokeLinecap="round" />
        <path d="M 430 185 L 445 365 L 405 490" fill="none" stroke="#e2eaf5" strokeWidth="7" strokeLinecap="round" />
        <path d="M 325 180 L 445 365 L 615 395" fill="none" stroke="#e2eaf5" strokeWidth="5" strokeLinecap="round" />
        <path d="M 280 455 L 405 490 L 530 320" fill="none" stroke="#e2eaf5" strokeWidth="4.5" strokeLinecap="round" />

        {/* Coverage Zones */}
        {zones.map((z) => {
          const isSelected = z.id === selectedZoneId;
          const opacity = z.active ? (isSelected ? 0.28 : 0.11) : 0.05;
          return (
            <g
              key={z.id}
              data-stop-map-click={onSelectZone ? 'true' : undefined}
              onClick={() => onSelectZone?.(z.id)}
              className={onSelectZone ? 'cursor-pointer' : ''}
            >
              <circle
                cx={z.centerX}
                cy={z.centerY}
                r={z.radius}
                fill={z.color}
                fillOpacity={opacity}
                stroke={isSelected ? '#001036' : z.color}
                strokeOpacity={z.active ? 0.85 : 0.35}
                strokeWidth={isSelected ? 2.6 : 1.5}
                strokeDasharray={z.active ? (isSelected ? undefined : '5 4') : '2 4'}
              />
              <text
                x={z.centerX}
                y={z.centerY + 4}
                textAnchor="middle"
                fontSize={isSelected ? '11.5' : '10.5'}
                fontWeight="700"
                fill={z.active ? '#001036' : '#647494'}
                className="pointer-events-none"
              >
                {z.name}
              </text>
            </g>
          );
        })}

        {/* Existing Markers */}
        {markers.map((m) => (
          <g
            key={m.id}
            transform={`translate(${m.x}, ${m.y})`}
            data-stop-map-click={onSelectMarker ? 'true' : undefined}
            onClick={() => onSelectMarker?.(m.id)}
            className={onSelectMarker ? 'cursor-pointer' : ''}
          >
            <rect
              x={m.badge ? -22 : -11}
              y={m.badge ? -12 : -11}
              width={m.badge ? 44 : 22}
              height={m.badge ? 24 : 22}
              rx={m.badge ? 6 : 11}
              fill={m.highlight ? '#001036' : m.active === false ? '#94a3b8' : m.color ?? '#001036'}
              stroke={m.highlight ? '#7bfa00' : '#ffffff'}
              strokeWidth={m.highlight ? 2.4 : 2}
            />
            {m.badge ? (
              <text
                x="0"
                y="4"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="800"
                fill={m.highlight ? '#7bfa00' : '#ffffff'}
              >
                {m.badge}
              </text>
            ) : (
              <circle r="3.5" fill={m.highlight ? '#7bfa00' : '#ffffff'} />
            )}
            <text
              x="0"
              y={m.badge ? 25 : 22}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#001036"
              className="pointer-events-none"
            >
              {m.label}
            </text>
          </g>
        ))}

        {/* Editable / Lookup Pin */}
        {pin && (
          <g transform={`translate(${pin.x}, ${pin.y})`} className="pointer-events-none">
            {pin.radius && (
              <circle
                r={pin.radius}
                fill={pin.color ?? '#0066ff'}
                fillOpacity="0.18"
                stroke={pin.color ?? '#0066ff'}
                strokeWidth="2.2"
              />
            )}
            <circle r="11" fill="#001036" stroke="#7bfa00" strokeWidth="3" />
            <circle r="3" fill="#7bfa00" />
            {pin.label && (
              <text
                y="-17"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill="#001036"
              >
                {pin.label}
              </text>
            )}
          </g>
        )}
      </svg>

      {onMapClick && (
        <div className="absolute bottom-2.5 start-2.5 px-2.5 py-1 rounded-md bg-white/90 border border-[#dce3ef] text-[10.5px] font-medium text-[#001036] backdrop-blur-xs pointer-events-none">
          Click map to place coordinates
        </div>
      )}
    </div>
  );
}
