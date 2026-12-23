import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Bike, Car, Layers, LocateFixed, Minus, Plus, Route, Truck } from 'lucide-react';
import {
  BAHRAIN_CENTER,
  BAHRAIN_DEFAULT_ZOOM,
  BAHRAIN_ZONE_LATLNG,
  BASEMAP_TILES,
  schematicRadiusToMeters,
  schematicToLatLng,
  type MapBasemapStyle,
} from '../../data/bahrainGeo';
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

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const refTileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const layersPopoverRef = useRef<HTMLDivElement>(null);
  const lastFittedOrderRef = useRef<string | null>(null);

  const [layersOpen, setLayersOpen] = useState(false);
  const [basemap, setBasemap] = useState<MapBasemapStyle>('voyager');
  const [layers, setLayers] = useState({
    zones: true,
    hubs: true,
    drivers: true,
    orders: true,
  });

  const activeDriver = drivers.find((d) => d.id === highlightedDriverId) ?? null;

  // Close Layers popover on outside click or Escape
  useEffect(() => {
    if (!layersOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (layersPopoverRef.current && !layersPopoverRef.current.contains(e.target as Node)) {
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

  // Initialize Leaflet map once
  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [BAHRAIN_CENTER.lat, BAHRAIN_CENTER.lng],
      zoom: BAHRAIN_DEFAULT_ZOOM,
      minZoom: 10,
      maxZoom: 18,
      zoomControl: false,
      attributionControl: true,
    });

    const cfg = BASEMAP_TILES.voyager;
    const tile = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    tileLayerRef.current = tile;
    overlayGroupRef.current = group;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      refTileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Swap basemap tiles cleanly when style changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    if (refTileLayerRef.current) {
      map.removeLayer(refTileLayerRef.current);
      refTileLayerRef.current = null;
    }
    const cfg = BASEMAP_TILES[basemap];
    tileLayerRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);
    tileLayerRef.current.bringToBack();

    if (cfg.refUrl) {
      refTileLayerRef.current = L.tileLayer(cfg.refUrl, {
        maxZoom: cfg.maxZoom,
        opacity: 0.92,
      }).addTo(map);
      refTileLayerRef.current.bringToFront();
    }
  }, [basemap]);

  // Render interactive overlays (zones, routes, hub, orders, drivers)
  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    const isDark = basemap === 'dark';

    // 1. Coverage Zone Circles
    if (layers.zones) {
      for (const z of BAHRAIN_ZONES) {
        const ll = BAHRAIN_ZONE_LATLNG[z.id] ?? {
          lat: schematicToLatLng(z.x, z.y, z.name)[0],
          lng: schematicToLatLng(z.x, z.y, z.name)[1],
        };
        const circle = L.circle([ll.lat, ll.lng], {
          radius: schematicRadiusToMeters(z.radius) * 0.72,
          color: z.hub ? '#5db800' : isDark ? '#94a3b8' : '#001036',
          opacity: z.hub ? 0.85 : isDark ? 0.35 : 0.22,
          weight: z.hub ? 2 : 1.15,
          dashArray: z.hub ? '6 5' : '4 5',
          fillColor: z.hub ? '#7bfa00' : isDark ? '#38bdf8' : '#001036',
          fillOpacity: z.hub ? (isDark ? 0.14 : 0.12) : isDark ? 0.05 : 0.035,
          interactive: false,
        });
        circle.addTo(group);

        const labelIcon = L.divIcon({
          className: 'mandoob-zone-tooltip',
          html: `<span class="mandoob-zone-label ${z.hub || isDark ? 'mandoob-zone-label-dark' : ''}">${escapeHtml(z.name)}</span>`,
          iconSize: [0, 0],
          iconAnchor: [0, -14],
        });
        L.marker([ll.lat, ll.lng], { icon: labelIcon, interactive: false, zIndexOffset: -50 }).addTo(group);
      }
    }

    // 2. Estimated Route Polylines
    if (showEstimatedPath) {
      for (const order of orders) {
        const isSelected = order.id === selectedOrderId;
        if (selectedOrderId && !isSelected) continue;
        if (!selectedOrderId && (order.status === 'Done' || order.status === 'Canceled')) continue;

        const pickupLL = schematicToLatLng(order.pickup.coords.x, order.pickup.coords.y, order.pickup.zone);
        const routePts: [number, number][] = [
          pickupLL,
          ...order.dropoffs.map((d) => schematicToLatLng(d.coords.x, d.coords.y, d.zone)),
        ];

        L.polyline(routePts, {
          color: isSelected ? (isDark ? '#7bfa00' : '#001036') : isDark ? '#94a3b8' : '#334155',
          weight: isSelected ? 3.5 : 2,
          opacity: isSelected ? 0.92 : 0.45,
          dashArray: isSelected ? '8 7' : '5 6',
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(group);

        if (isSelected && order.driverId) {
          const drv = drivers.find((d) => d.id === order.driverId);
          if (drv) {
            const drvLL = schematicToLatLng(drv.coords.x, drv.coords.y, drv.zone);
            L.polyline([drvLL, pickupLL], {
              color: '#5db800',
              weight: 3,
              opacity: 0.95,
              dashArray: '4 6',
              interactive: false,
            }).addTo(group);
          }
        }
      }
    }

    // 3. Central Isa Town Hub Marker
    if (layers.hubs) {
      const hubLL = BAHRAIN_ZONE_LATLNG['isa-town'];
      const hubIcon = L.divIcon({
        className: 'mandoob-zone-tooltip',
        html: `<div style="width:36px;height:28px;border-radius:8px;background:#001036;border:2.2px solid #7bfa00;display:flex;align-items:center;justify-content:center;color:#7bfa00;font-weight:800;font-size:10px;letter-spacing:0.04em;box-shadow:0 8px 18px -6px rgba(0,16,54,0.45);">HUB</div>`,
        iconSize: [36, 28],
        iconAnchor: [18, 14],
      });
      L.marker([hubLL.lat, hubLL.lng], { icon: hubIcon, interactive: false, zIndexOffset: 200 }).addTo(group);
    }

    // 4. Order Pickup & Dropoff Pins
    if (layers.orders) {
      for (const order of orders) {
        const isSelected = order.id === selectedOrderId;
        const meta = ORDER_STATUS_META[order.status];
        const pickupLL = schematicToLatLng(order.pickup.coords.x, order.pickup.coords.y, order.pickup.zone);

        const size = isSelected ? 30 : 22;
        const pickupIcon = L.divIcon({
          className: 'mandoob-zone-tooltip',
          html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:${
            isSelected ? '#001036' : meta.bg
          };border:2px solid ${
            isSelected ? '#7bfa00' : meta.color
          };color:${isSelected ? '#7bfa00' : meta.color};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${
            isSelected ? '11px' : '9px'
          };box-shadow:${
            isSelected
              ? '0 0 0 6px rgba(123,250,0,0.28), 0 6px 16px rgba(0,16,54,0.3)'
              : '0 4px 10px rgba(0,16,54,0.16)'
          };cursor:pointer;">P</div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        L.marker(pickupLL, {
          icon: pickupIcon,
          zIndexOffset: isSelected ? 600 : 120,
          title: `${order.code} · ${order.customerName}`,
        })
          .on('click', () => onSelectOrder(order.id))
          .addTo(group);

        if (isSelected) {
          order.dropoffs.forEach((d, idx) => {
            const dropLL = schematicToLatLng(d.coords.x, d.coords.y, d.zone);
            const dropIcon = L.divIcon({
              className: 'mandoob-zone-tooltip',
              html: `<div style="width:26px;height:26px;border-radius:9999px;background:#7bfa00;border:2.2px solid #001036;color:#001036;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:10.5px;box-shadow:0 6px 16px rgba(0,16,54,0.28);cursor:pointer;">${idx + 1}</div>`,
              iconSize: [26, 26],
              iconAnchor: [13, 13],
            });
            L.marker(dropLL, {
              icon: dropIcon,
              zIndexOffset: 580,
              title: `Dropoff ${idx + 1}: ${d.address}`,
            })
              .on('click', () => onSelectOrder(order.id))
              .addTo(group);
          });
        }
      }
    }

    // 5. Driver Markers
    if (layers.drivers) {
      const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;
      for (const drv of drivers) {
        const isHighlighted = drv.id === highlightedDriverId || selectedOrder?.driverId === drv.id;
        const dotFill =
          drv.status === 'Online' ? '#16a34a' : drv.status === 'Busy' ? '#2563eb' : '#64748b';
        const initials = escapeHtml(
          drv.name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase(),
        );
        const size = isHighlighted ? 30 : 24;
        const drvLL = schematicToLatLng(drv.coords.x, drv.coords.y, drv.zone);

        const drvIcon = L.divIcon({
          className: 'mandoob-zone-tooltip',
          html: `<div style="position:relative;width:${size}px;height:${size}px;border-radius:9999px;background:#ffffff;border:${
            isHighlighted ? '2.8px' : '2px'
          } solid ${
            isHighlighted ? '#001036' : dotFill
          };color:#001036;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${
            isHighlighted ? '10px' : '8.5px'
          };box-shadow:${
            isHighlighted
              ? '0 0 0 6px rgba(0,16,54,0.16), 0 8px 18px rgba(0,16,54,0.28)'
              : '0 4px 10px rgba(0,16,54,0.18)'
          };cursor:pointer;">${initials}<span style="position:absolute;top:-3px;right:-3px;width:9px;height:9px;border-radius:9999px;background:${dotFill};border:1.5px solid #ffffff;"></span></div>`,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        L.marker(drvLL, {
          icon: drvIcon,
          zIndexOffset: isHighlighted ? 700 : 300,
          title: `${drv.name} (${drv.status})`,
        })
          .on('click', () => onSelectDriver(drv.id))
          .addTo(group);
      }
    }
  }, [
    basemap,
    drivers,
    highlightedDriverId,
    layers,
    onSelectDriver,
    onSelectOrder,
    orders,
    selectedOrderId,
    showEstimatedPath,
  ]);

  // Smoothly focus camera when a new order is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!selectedOrderId) {
      lastFittedOrderRef.current = null;
      return;
    }
    if (lastFittedOrderRef.current === selectedOrderId) return;
    const order = orders.find((o) => o.id === selectedOrderId);
    if (!order) return;

    const pts: [number, number][] = [
      schematicToLatLng(order.pickup.coords.x, order.pickup.coords.y, order.pickup.zone),
      ...order.dropoffs.map((d) => schematicToLatLng(d.coords.x, d.coords.y, d.zone)),
    ];
    if (order.driverId) {
      const drv = drivers.find((d) => d.id === order.driverId);
      if (drv) pts.push(schematicToLatLng(drv.coords.x, drv.coords.y, drv.zone));
    }
    const bounds = L.latLngBounds(pts);
    map.fitBounds(bounds, { padding: [70, 70], maxZoom: 14, animate: true, duration: 0.45 });
    lastFittedOrderRef.current = selectedOrderId;
  }, [drivers, orders, selectedOrderId]);

  const adjustZoom = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    if (delta > 0) map.zoomIn();
    else map.zoomOut();
  };

  const resetView = () => {
    const map = mapRef.current;
    if (!map) return;
    lastFittedOrderRef.current = null;
    map.flyTo([BAHRAIN_CENTER.lat, BAHRAIN_CENTER.lng], BAHRAIN_DEFAULT_ZOOM, { duration: 0.45 });
  };

  return (
    <div className="relative w-full h-full bg-[#dce7f4] overflow-hidden select-none">
      {/* Live Interactive Bahrain Map (Leaflet + CARTO Tiles) */}
      <div
        ref={containerRef}
        className="w-full h-full"
        aria-label="Live Bahrain dispatch map"
      />

      {/* Top-Start Map Toolbar: Es. path + Layers */}
      <div className="absolute top-3 start-3 z-[400] flex items-center gap-2">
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

        <div className="relative" ref={layersPopoverRef}>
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
            <div className="absolute start-0 mt-1.5 w-52 rounded-xl bg-white border border-[#dce3ef] shadow-[0_14px_34px_-12px_rgba(0,16,54,0.22)] p-2.5 space-y-2">
              <div>
                <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#647494]">
                  {isAr ? 'نمط الخريطة' : 'Map style'}
                </p>
                <div className="grid grid-cols-3 gap-1 bg-[#f4f7fc] p-0.5 rounded-lg border border-[#e3e9f4]">
                  {(['voyager', 'light', 'dark'] as MapBasemapStyle[]).map((styleKey) => {
                    const active = basemap === styleKey;
                    const cfg = BASEMAP_TILES[styleKey];
                    return (
                      <button
                        key={styleKey}
                        type="button"
                        onClick={() => setBasemap(styleKey)}
                        className={`h-7 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#001036] text-[#7bfa00]'
                            : 'text-[#475569] hover:text-[#001036]'
                        }`}
                      >
                        {isAr ? cfg.labelAr : cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#eef2f8] pt-1.5 space-y-0.5">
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
            </div>
          )}
        </div>
      </div>

      {/* Top-End Zoom Controls */}
      <div className="absolute top-3 end-3 z-[400] flex flex-col rounded-xl bg-white/95 border border-[#dce3ef] shadow-sm overflow-hidden">
        <button
          type="button"
          onClick={() => adjustZoom(1)}
          aria-label="Zoom in"
          className="w-9 h-9 flex items-center justify-center text-[#001036] hover:bg-[#f4f7fc] border-b border-[#e8edf5] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => adjustZoom(-1)}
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
        <div className="absolute bottom-14 sm:bottom-4 start-3 z-[400] w-[min(280px,calc(100%-1.5rem))] rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.22)] p-3.5">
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
            <span>
              {activeDriver.activeOrders} active · {activeDriver.completedToday} done
            </span>
          </div>
        </div>
      )}

      {/* Map Legend */}
      <div className="hidden sm:flex items-center gap-3 absolute bottom-6 end-16 z-[400] rounded-lg bg-white/95 backdrop-blur border border-[#dce3ef] px-3 py-1.5 text-[11px] font-medium text-[#334155] shadow-sm">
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
