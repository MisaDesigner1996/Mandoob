import 'leaflet/dist/leaflet.css';
import { BAHRAIN_ZONES } from './mockOperations';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export const BAHRAIN_CENTER: LatLngPoint = {
  lat: 26.205,
  lng: 50.562,
};

export const BAHRAIN_DEFAULT_ZOOM = 12;

export const BAHRAIN_ZONE_LATLNG: Record<string, LatLngPoint> = {
  manama: { lat: 26.2285, lng: 50.586 },
  seef: { lat: 26.2361, lng: 50.5333 },
  muharraq: { lat: 26.2572, lng: 50.6119 },
  amwaj: { lat: 26.2882, lng: 50.6606 },
  juffair: { lat: 26.2128, lng: 50.6085 },
  'isa-town': { lat: 26.1736, lng: 50.5478 },
  tubli: { lat: 26.1895, lng: 50.5862 },
  budaiya: { lat: 26.2134, lng: 50.4535 },
  riffa: { lat: 26.1299, lng: 50.555 },
  'hamad-town': { lat: 26.1156, lng: 50.5069 },
  sitra: { lat: 26.1544, lng: 50.6152 },
};

const ANCHORS = BAHRAIN_ZONES.map((z) => ({
  id: z.id,
  name: z.name.toLowerCase(),
  x: z.x,
  y: z.y,
  lat: BAHRAIN_ZONE_LATLNG[z.id]?.lat ?? BAHRAIN_CENTER.lat,
  lng: BAHRAIN_ZONE_LATLNG[z.id]?.lng ?? BAHRAIN_CENTER.lng,
}));

// Global fallback linear mapping for points outside anchor clusters
const LAT_PER_Y = -0.00043;
const LNG_PER_X = 0.00039;

/**
 * Converts a schematic { x, y } point (0..1000, 0..680) into accurate real-world
 * Bahrain [lat, lng] coordinates using anchor-snapped IDW + local offset so
 * zones, drivers, and order stops always sit inside their real neighborhoods.
 */
export function schematicToLatLng(x: number, y: number, zoneName?: string): [number, number] {
  if (zoneName) {
    const lower = zoneName.toLowerCase();
    const anchor = ANCHORS.find((a) => a.name === lower || a.id === lower);
    if (anchor) {
      const dx = x - anchor.x;
      const dy = y - anchor.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 45) {
        return [anchor.lat + dy * LAT_PER_Y * 0.72, anchor.lng + dx * LNG_PER_X * 0.72];
      }
    }
  }

  let wSum = 0;
  let latSum = 0;
  let lngSum = 0;

  for (const a of ANCHORS) {
    const dx = x - a.x;
    const dy = y - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.5) return [a.lat, a.lng];
    const w = 1 / Math.pow(dist, 2.2);
    wSum += w;
    latSum += w * (a.lat + dy * LAT_PER_Y * 0.65);
    lngSum += w * (a.lng + dx * LNG_PER_X * 0.65);
  }

  return [latSum / wSum, lngSum / wSum];
}

/**
 * Converts a clicked real-world [lat, lng] coordinate back into schematic { x, y }
 * so Zoning, Warehouses, Service Points, and Pricing Zones remain 100% compatible
 * with existing stored data and lookupZoneByPoint().
 */
export function latLngToSchematic(lat: number, lng: number): { x: number; y: number } {
  let wSum = 0;
  let xSum = 0;
  let ySum = 0;

  for (const a of ANCHORS) {
    const dLat = lat - a.lat;
    const dLng = lng - a.lng;
    const dist = Math.hypot(dLat, dLng);
    if (dist < 0.0002) return { x: a.x, y: a.y };
    const w = 1 / Math.pow(dist, 2.2);
    wSum += w;
    ySum += w * (a.y + (dLat / LAT_PER_Y) * 0.9);
    xSum += w * (a.x + (dLng / LNG_PER_X) * 0.9);
  }

  return {
    x: Math.round(Math.max(40, Math.min(960, xSum / wSum))),
    y: Math.round(Math.max(40, Math.min(640, ySum / wSum))),
  };
}

/** Converts schematic circle radius (px) to realistic Bahrain meters for Leaflet circles. */
export function schematicRadiusToMeters(radius: number): number {
  return Math.round(Math.max(450, Math.min(7500, radius * 42)));
}

export type MapBasemapStyle = 'voyager' | 'light' | 'dark';

export interface BasemapConfig {
  url: string;
  refUrl?: string;
  attribution: string;
  maxZoom: number;
  label: string;
  labelAr: string;
}

export const BASEMAP_TILES: Record<MapBasemapStyle, BasemapConfig> = {
  voyager: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 18,
    label: 'Street',
    labelAr: 'شوارع',
  },
  light: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 16,
    label: 'Minimal',
    labelAr: 'مبسط',
  },
  dark: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
    refUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 16,
    label: 'Night',
    labelAr: 'ليلي',
  },
};
