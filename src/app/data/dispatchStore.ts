import {
  INITIAL_DRIVERS,
  INITIAL_ORDERS,
  type DispatchDriver,
  type DispatchOrder,
} from './mockOperations';

export const DISPATCH_STORAGE_KEY = 'mandoob_dispatch_data_v1';
const SYNC_EVENT = 'mandoob-dispatch-sync';

export interface DispatchStoreData {
  orders: DispatchOrder[];
  drivers: DispatchDriver[];
}

export function loadDispatchStore(): DispatchStoreData {
  if (typeof window === 'undefined') {
    return { orders: INITIAL_ORDERS, drivers: INITIAL_DRIVERS };
  }
  try {
    const raw = window.localStorage.getItem(DISPATCH_STORAGE_KEY);
    if (!raw) return { orders: INITIAL_ORDERS, drivers: INITIAL_DRIVERS };
    const parsed = JSON.parse(raw) as Partial<DispatchStoreData>;
    return {
      orders:
        Array.isArray(parsed.orders) && parsed.orders.length > 0
          ? parsed.orders
          : INITIAL_ORDERS,
      drivers:
        Array.isArray(parsed.drivers) && parsed.drivers.length > 0
          ? parsed.drivers
          : INITIAL_DRIVERS,
    };
  } catch {
    return { orders: INITIAL_ORDERS, drivers: INITIAL_DRIVERS };
  }
}

export function saveDispatchStore(next: DispatchStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DISPATCH_STORAGE_KEY, JSON.stringify(next));
    queueMicrotask(() => {
      window.dispatchEvent(new CustomEvent(SYNC_EVENT));
    });
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function subscribeDispatchStore(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(SYNC_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(SYNC_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
