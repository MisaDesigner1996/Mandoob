import { useEffect, useRef } from 'react';
import L from 'leaflet';
import {
  BAHRAIN_CENTER,
  BAHRAIN_DEFAULT_ZOOM,
  BASEMAP_TILES,
  latLngToSchematic,
  schematicRadiusToMeters,
  schematicToLatLng,
} from '../../../data/bahrainGeo';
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

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);
  const onMapClickRef = useRef(onMapClick);
  const onSelectZoneRef = useRef(onSelectZone);
  const onSelectMarkerRef = useRef(onSelectMarker);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
    onSelectZoneRef.current = onSelectZone;
    onSelectMarkerRef.current = onSelectMarker;
  }, [onMapClick, onSelectZone, onSelectMarker]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const map = L.map(el, {
      center: [BAHRAIN_CENTER.lat, BAHRAIN_CENTER.lng],
      zoom: BAHRAIN_DEFAULT_ZOOM - 1,
      minZoom: 10,
      maxZoom: 18,
      zoomControl: true,
      attributionControl: true,
    });

    const cfg = BASEMAP_TILES.voyager;
    L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: cfg.maxZoom,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (!onMapClickRef.current) return;
      onMapClickRef.current(latLngToSchematic(e.latlng.lat, e.latlng.lng));
    });

    mapRef.current = map;
    overlayGroupRef.current = group;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(el);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = overlayGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // Coverage Zones
    for (const z of zones) {
      const isSelected = z.id === selectedZoneId;
      const ll = schematicToLatLng(z.centerX, z.centerY, z.name);
      const circle = L.circle(ll, {
        radius: schematicRadiusToMeters(z.radius) * 0.72,
        color: isSelected ? '#001036' : z.color,
        opacity: z.active ? 0.88 : 0.35,
        weight: isSelected ? 2.6 : 1.5,
        dashArray: z.active ? (isSelected ? undefined : '5 4') : '2 4',
        fillColor: z.color,
        fillOpacity: z.active ? (isSelected ? 0.28 : 0.13) : 0.05,
        interactive: Boolean(onSelectZoneRef.current),
      });
      if (onSelectZoneRef.current) {
        circle.on('click', (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e);
          onSelectZoneRef.current?.(z.id);
        });
      }
      circle.addTo(group);

      const labelIcon = L.divIcon({
        className: 'mandoob-zone-tooltip',
        html: `<span class="mandoob-zone-label ${isSelected ? 'mandoob-zone-label-dark' : ''}">${escapeHtml(z.name)}</span>`,
        iconSize: [0, 0],
        iconAnchor: [0, -18],
      });
      L.marker(ll, { icon: labelIcon, interactive: false }).addTo(group);
    }

    // Existing Markers (Warehouses, Service Points, etc.)
    for (const m of markers) {
      const ll = schematicToLatLng(m.x, m.y, m.label);
      const bg = m.highlight ? '#001036' : m.active === false ? '#94a3b8' : m.color ?? '#001036';
      const border = m.highlight ? '#7bfa00' : '#ffffff';
      const textCol = m.highlight ? '#7bfa00' : '#ffffff';
      const html = m.badge
        ? `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;transform:translate(-50%,-12px);">
             <div style="min-width:44px;height:24px;padding:0 6px;border-radius:6px;background:${bg};border:2px solid ${border};color:${textCol};display:flex;align-items:center;justify-content:center;font-weight:800;font-size:8.5px;box-shadow:0 4px 10px rgba(0,16,54,0.22);">${escapeHtml(m.badge)}</div>
             <span class="mandoob-zone-label" style="transform:none;">${escapeHtml(m.label)}</span>
           </div>`
        : `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;transform:translate(-50%,-10px);">
             <div style="width:20px;height:20px;border-radius:9999px;background:${bg};border:2px solid ${border};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 10px rgba(0,16,54,0.22);"><span style="width:6px;height:6px;border-radius:9999px;background:${textCol};"></span></div>
             <span class="mandoob-zone-label" style="transform:none;">${escapeHtml(m.label)}</span>
           </div>`;

      const icon = L.divIcon({
        className: 'mandoob-zone-tooltip',
        html,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker(ll, { icon, interactive: Boolean(onSelectMarkerRef.current) });
      if (onSelectMarkerRef.current) {
        marker.on('click', (e: L.LeafletMouseEvent) => {
          L.DomEvent.stopPropagation(e);
          onSelectMarkerRef.current?.(m.id);
        });
      }
      marker.addTo(group);
    }

    // Editable / Lookup Pin
    if (pin) {
      const ll = schematicToLatLng(pin.x, pin.y, pin.label);
      if (pin.radius) {
        L.circle(ll, {
          radius: schematicRadiusToMeters(pin.radius) * 0.72,
          color: pin.color ?? '#0066ff',
          weight: 2.2,
          fillColor: pin.color ?? '#0066ff',
          fillOpacity: 0.18,
          interactive: false,
        }).addTo(group);
      }

      const pinIcon = L.divIcon({
        className: 'mandoob-zone-tooltip',
        html: `<div style="display:flex;flex-direction:column;align-items:center;gap:3px;transform:translate(-50%,-50%);">
                 ${pin.label ? `<span class="mandoob-zone-label mandoob-zone-label-dark" style="transform:none;">${escapeHtml(pin.label)}</span>` : ''}
                 <div style="width:22px;height:22px;border-radius:9999px;background:#001036;border:3px solid #7bfa00;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(0,16,54,0.3);"><span style="width:6px;height:6px;border-radius:9999px;background:#7bfa00;"></span></div>
               </div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker(ll, { icon: pinIcon, interactive: false, zIndexOffset: 500 }).addTo(group);
    }
  }, [markers, pin, selectedZoneId, zones]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl border border-[#dce3ef] bg-[#dce7f4] overflow-hidden select-none`}
    >
      <div
        ref={containerRef}
        className={`w-full h-full ${onMapClick ? 'cursor-crosshair' : ''}`}
        aria-label={ariaLabel}
      />
      {onMapClick && (
        <div className="absolute bottom-2.5 start-2.5 z-[400] px-2.5 py-1 rounded-md bg-white/95 border border-[#dce3ef] text-[10.5px] font-medium text-[#001036] backdrop-blur-xs shadow-xs pointer-events-none">
          Click map to place coordinates
        </div>
      )}
    </div>
  );
}
