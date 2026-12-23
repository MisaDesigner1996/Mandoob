import { useEffect, useRef, useState } from 'react';
import { Layers, LocateFixed, Minus, Plus, Route, Bike, Car, Truck } from 'lucide-react';
import {
  BAHRAIN_ZONES,
  ORDER_STATUS_META,
  type DispatchDriver,
  type DispatchOrder,
  type VehicleType,
} from '../../data/mockOperations';
import type { AppLanguage } from '../../types';

interface DispatchMapProps {
  orders: DispatchOrder[];
  drivers: DispatchDriver[];
  selectedOrderId: string | null;
  highlightedDriverId: string | null;
  onSelectOrder: (orderId: string) => void;
  onSelectDriver: (driverId: string) => void;
  showEstimatedPath: boolean;
  onToggleEstimatedPath: () => void;
  language: AppLanguage;
}

function VehicleIcon({ type, className = 'w-3.5 h-3.5' }: { type: VehicleType; className?: string }) {
  if (type === 'Bike' || type === 'Cargo Bike') return <Bike className={className} />;
  if (type === 'Car') return <Car className={className} />;
  return <Truck className={className} />;
}

export function DispatchMap({
  orders,
  drivers,
  selectedOrderId,
  highlightedDriverId,
  onSelectOrder,
  onSelectDriver,
  showEstimatedPath,
  onToggleEstimatedPath,
  language,
}: DispatchMapProps) {
  const isAr = language === 'ar';
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const layersRef = useRef<HTMLDivElement>(null);

  const [layersOpen, setLayersOpen] = useState(false);

  useEffect(() => {
    if (!layersOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (layersRef.current && !layersRef.current.contains(e.target as Node)) {
        setLayersOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLayersOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [layersOpen]);
  const [layers, setLayers] = useState({
    zones: true,
    hubs: true,
    drivers: true,
    orders: true,
  });

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;
  const activeDriver = drivers.find((d) => d.id === highlightedDriverId) ?? null;

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-map-pin="true"]')) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const adjustZoom = (delta: number) => {
    setZoom((z) => Math.max(0.75, Math.min(2.2, Number((z + delta).toFixed(2)))));
  };

  return (
    <div className="relative w-full h-full bg-[#dce7f4] overflow-hidden select-none">
      {/* Interactive SVG Map */}
      <svg
        viewBox="0 0 1000 680"
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label="Live Bahrain dispatch map"
      >
        <defs>
          <pattern id="sea-grid" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#cfdded" strokeWidth="1" />
          </pattern>
        </defs>

        {/* Gulf Sea Grid */}
        <rect width="1000" height="680" fill="#dce7f4" />
        <rect width="1000" height="680" fill="url(#sea-grid)" />

        <g
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '50% 50%',
            transition: dragRef.current ? 'none' : 'transform 200ms ease-out',
          }}
        >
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

          {/* Causeways */}
          <line x1="510" y1="185" x2="588" y2="178" stroke="#ffffff" strokeWidth="8" />
          <line x1="510" y1="185" x2="588" y2="178" stroke="#b6c6de" strokeWidth="1.5" strokeDasharray="4 4" />
          <line x1="705" y1="142" x2="730" y2="128" stroke="#ffffff" strokeWidth="6" />
          <line x1="548" y1="365" x2="586" y2="380" stroke="#ffffff" strokeWidth="7" />

          {/* Highway Corridors */}
          <path d="M 240 265 Q 350 220, 520 245" fill="none" stroke="#e2eaf5" strokeWidth="6" strokeLinecap="round" />
          <path d="M 430 185 L 445 365 L 405 490" fill="none" stroke="#e2eaf5" strokeWidth="7" strokeLinecap="round" />
          <path d="M 325 180 L 445 365 L 615 395" fill="none" stroke="#e2eaf5" strokeWidth="5" strokeLinecap="round" />
          <path d="M 280 455 L 405 490 L 530 320" fill="none" stroke="#e2eaf5" strokeWidth="4.5" strokeLinecap="round" />

          {/* Zone Overlay Circles */}
          {layers.zones &&
            BAHRAIN_ZONES.map((z) => (
              <g key={z.id}>
                <circle
                  cx={z.x}
                  cy={z.y}
                  r={z.radius}
                  fill={z.hub ? 'rgba(123, 250, 0, 0.14)' : 'rgba(0, 16, 54, 0.04)'}
                  stroke={z.hub ? '#5db800' : 'rgba(0, 16, 54, 0.14)'}
                  strokeWidth={z.hub ? '1.8' : '1'}
                  strokeDasharray="4 4"
                />
                <text
                  x={z.x}
                  y={z.y + z.radius + 13}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight={z.hub ? '700' : '600'}
                  fill={z.hub ? '#001036' : '#52658a'}
                >
                  {z.name}
                </text>
              </g>
            ))}

          {/* Hub Marker */}
          {layers.hubs && (
            <g transform="translate(445, 365)">
              <rect
                x="-14"
                y="-14"
                width="28"
                height="28"
                rx="7"
                fill="#001036"
                stroke="#7bfa00"
                strokeWidth="2.2"
              />
              <text x="0" y="4" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7bfa00">
                HUB
              </text>
            </g>
          )}

          {/* Estimated Path Polylines */}
          {showEstimatedPath &&
            orders.map((order) => {
              const isSelected = order.id === selectedOrderId;
              if (selectedOrderId && !isSelected) return null;
              if (!selectedOrderId && (order.status === 'Done' || order.status === 'Canceled')) return null;

              const pts = [
                `${order.pickup.coords.x},${order.pickup.coords.y}`,
                ...order.dropoffs.map((d) => `${d.coords.x},${d.coords.y}`),
              ].join(' ');

              return (
                <g key={`route-${order.id}`}>
                  <polyline
                    points={pts}
                    fill="none"
                    stroke={isSelected ? '#001036' : '#415375'}
                    strokeWidth={isSelected ? '3.5' : '1.8'}
                    strokeDasharray={isSelected ? '8 6' : '5 5'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={isSelected ? 0.95 : 0.45}
                  />
                  {isSelected && order.driverId && (() => {
                    const drv = drivers.find((d) => d.id === order.driverId);
                    if (!drv) return null;
                    return (
                      <line
                        x1={drv.coords.x}
                        y1={drv.coords.y}
                        x2={order.pickup.coords.x}
                        y2={order.pickup.coords.y}
                        stroke="#5db800"
                        strokeWidth="2.5"
                        strokeDasharray="4 4"
                      />
                    );
                  })()}
                </g>
              );
            })}

          {/* Order Pins */}
          {layers.orders &&
            orders.map((order) => {
              const isSelected = order.id === selectedOrderId;
              const meta = ORDER_STATUS_META[order.status];
              return (
                <g
                  key={`pin-${order.id}`}
                  data-map-pin="true"
                  className="cursor-pointer"
                  onClick={() => onSelectOrder(order.id)}
                >
                  {/* Pickup Pin */}
                  <g transform={`translate(${order.pickup.coords.x}, ${order.pickup.coords.y})`}>
                    {isSelected && (
                      <circle r="20" fill="#7bfa00" opacity="0.32" />
                    )}
                    <circle
                      r={isSelected ? 12.5 : 9}
                      fill={isSelected ? '#001036' : meta.bg}
                      stroke={isSelected ? '#7bfa00' : meta.color}
                      strokeWidth="2"
                    />
                    <text
                      y="3.5"
                      textAnchor="middle"
                      fontSize={isSelected ? '9.5' : '8'}
                      fontWeight="800"
                      fill={isSelected ? '#7bfa00' : meta.color}
                    >
                      P
                    </text>
                  </g>

                  {/* Dropoff Pins (show all for selected, first for others) */}
                  {(isSelected ? order.dropoffs : []).map((d, idx) => (
                    <g
                      key={d.id}
                      transform={`translate(${d.coords.x}, ${d.coords.y})`}
                    >
                      <circle r="12" fill="#7bfa00" stroke="#001036" strokeWidth="2" />
                      <text
                        y="3.5"
                        textAnchor="middle"
                        fontSize="9.5"
                        fontWeight="800"
                        fill="#001036"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })}

          {/* Driver Markers */}
          {layers.drivers &&
            drivers.map((drv) => {
              const isHighlighted = drv.id === highlightedDriverId || selectedOrder?.driverId === drv.id;
              const dotFill =
                drv.status === 'Online'
                  ? '#16a34a'
                  : drv.status === 'Busy'
                    ? '#2563eb'
                    : '#64748b';
              return (
                <g
                  key={drv.id}
                  data-map-pin="true"
                  className="cursor-pointer"
                  transform={`translate(${drv.coords.x}, ${drv.coords.y})`}
                  onClick={() => onSelectDriver(drv.id)}
                >
                  {isHighlighted && (
                    <circle r="21" fill="#001036" opacity="0.16" />
                  )}
                  <circle
                    r={isHighlighted ? 13 : 10}
                    fill="#ffffff"
                    stroke={isHighlighted ? '#001036' : dotFill}
                    strokeWidth={isHighlighted ? '2.8' : '2'}
                  />
                  <circle cx="8" cy="-8" r="4" fill={dotFill} stroke="#ffffff" strokeWidth="1.5" />
                  <text y="3.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#001036">
                    {drv.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                  </text>
                </g>
              );
            })}
        </g>
      </svg>

      {/* Top-Start Map Toolbar: Es. path + Layers */}
      <div className="absolute top-3 start-3 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleEstimatedPath}
          aria-pressed={showEstimatedPath}
          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap ${
            showEstimatedPath
              ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
              : 'bg-white/95 border-[#dce3ef] text-[#001036] hover:bg-white'
          }`}
        >
          <Route className="w-3.5 h-3.5" />
          {isAr ? 'المسار المتوقع' : 'Es. path'}
        </button>

        <div className="relative" ref={layersRef}>
          <button
            type="button"
            onClick={() => setLayersOpen((v) => !v)}
            aria-expanded={layersOpen}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white/95 text-xs font-semibold text-[#001036] hover:bg-white shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Layers className="w-3.5 h-3.5 text-[#52658a]" />
            {isAr ? 'الطبقات' : 'Layers'}
          </button>

          {layersOpen && (
            <div className="absolute start-0 mt-1.5 w-48 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_34px_-12px_rgba(0,16,54,0.22)] p-2.5 space-y-1.5">
              {(
                [
                  { key: 'zones', label: isAr ? 'المناطق' : 'Zones' },
                  { key: 'hubs', label: isAr ? 'المراكز والمستودعات' : 'Hubs' },
                  { key: 'drivers', label: isAr ? 'السائقون' : 'Drivers' },
                  { key: 'orders', label: isAr ? 'مواقع الطلبات' : 'Order Pins' },
                ] as const
              ).map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={layers[item.key]}
                    onChange={(e) =>
                      setLayers((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="w-3.5 h-3.5 accent-[#001036]"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top-End Zoom Controls */}
      <div className="absolute top-3 end-3 z-20 flex flex-col rounded-xl bg-white/95 border border-[#dce3ef] shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => adjustZoom(0.2)}
          aria-label="Zoom in"
          className="w-9 h-9 flex items-center justify-center text-[#001036] hover:bg-[#f4f7fc] border-b border-[#e8edf5] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(-0.2)}
          aria-label="Zoom out"
          className="w-9 h-9 flex items-center justify-center text-[#001036] hover:bg-[#f4f7fc] border-b border-[#e8edf5] cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={resetView}
          aria-label="Reset map view"
          title="Reset view"
          className="w-9 h-9 flex items-center justify-center text-[#52658a] hover:text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
        >
          <LocateFixed className="w-4 h-4" />
        </button>
      </div>

      {/* Highlighted Driver Tooltip Card */}
      {activeDriver && (
        <div className="absolute bottom-14 sm:bottom-4 start-3 z-20 w-[min(280px,calc(100%-1.5rem))] rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.22)] p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-[#001036]">{activeDriver.name}</p>
              <p className="text-xs text-[#52658a] flex items-center gap-1.5 mt-0.5">
                <VehicleIcon type={activeDriver.vehicleType} className="w-3.5 h-3.5" />
                {activeDriver.vehicleType} · {activeDriver.plate}
              </p>
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                activeDriver.status === 'Online'
                  ? 'bg-emerald-50 text-emerald-700'
                  : activeDriver.status === 'Busy'
                    ? 'bg-blue-50 text-blue-700'
                    : 'bg-slate-100 text-slate-600'
              }`}
            >
              {activeDriver.status}
            </span>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-[#e8edf5] flex items-center justify-between text-xs text-[#475569] tabular-nums">
            <span>{activeDriver.zone}</span>
            <span>{activeDriver.activeOrders} active · {activeDriver.completedToday} done</span>
          </div>
        </div>
      )}

      {/* Map Legend */}
      <div className="hidden sm:flex items-center gap-3 absolute bottom-4 end-16 z-10 rounded-lg bg-white/92 backdrop-blur border border-[#dce3ef] px-3 py-1.5 text-[11px] font-medium text-[#334155]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
          Online
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
          Busy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#001036] ring-2 ring-[#7bfa00]" />
          Pickup / Hub
        </span>
      </div>
    </div>
  );
}
