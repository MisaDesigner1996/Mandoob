import {
  loadCustomersStore,
  saveCustomersStore,
  type CustomerTransaction,
} from './customerStore';
import {
  loadDispatchStore,
  saveDispatchStore,
  type DispatchStoreData,
} from './dispatchStore';
import {
  ensureDriverProfile,
  loadFleetStore,
  saveFleetStore,
  type DriverTransaction,
} from './fleetStore';
import {
  calculateOrderPrice,
  type DispatchOrder,
  type OrderStatus,
} from './mockOperations';

function shortTime(): string {
  return new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

function ledgerStamp(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}/${m}/${day} ${shortTime()}`;
}

export function csvCell(val: unknown): string {
  const s = String(val ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const csv = [
    headers.map(csvCell).join(','),
    ...rows.map((r) => r.map(csvCell).join(',')),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getDriverCommissionRate(driverId?: string): number {
  if (!driverId) return 0.2;
  const fleet = loadFleetStore();
  const prof = fleet.profiles[driverId];
  if (!prof) return 0.2;
  const wt = fleet.workingTypes.find((w) => w.id === prof.workingTypeId);
  if (!wt) return 0.2;
  return Math.max(0, Math.min(1, wt.commissionRate / 100));
}

export function createOrderWithSync(order: DispatchOrder): DispatchStoreData {
  const store = loadDispatchStore();
  const next: DispatchStoreData = {
    orders: [order, ...store.orders],
    drivers: order.driverId
      ? store.drivers.map((d) =>
          d.id === order.driverId
            ? { ...d, status: 'Busy' as const, activeOrders: d.activeOrders + 1 }
            : d,
        )
      : store.drivers,
  };
  saveDispatchStore(next);

  // Place wallet hold if merchant exists and order is paid via Wallet
  if (order.paymentMethod === 'Wallet') {
    const customers = loadCustomersStore();
    const matchIdx = customers.findIndex(
      (c) => c.name.toLowerCase() === order.customerName.toLowerCase(),
    );
    if (matchIdx >= 0) {
      const tx: CustomerTransaction = {
        id: `ctx-hold-${Date.now()}`,
        amount: order.price.total,
        paymentMethod: 'Wallet',
        source: 'Blocked',
        type: 'Debtor',
        createdAt: ledgerStamp(),
        note: `Hold for order #${order.code} (${order.vehicleType})`,
      };
      const updated = customers.map((c, idx) =>
        idx === matchIdx
          ? {
              ...c,
              balance: Number((c.balance - order.price.total).toFixed(3)),
              blockedBalance: Number((c.blockedBalance + order.price.total).toFixed(3)),
              transactions: [tx, ...c.transactions],
            }
          : c,
      );
      saveCustomersStore(updated);
    }
  }

  return next;
}

export function assignDriverWithSync(orderId: string, driverId: string): {
  next: DispatchStoreData;
  assignedName?: string;
} {
  const store = loadDispatchStore();
  const order = store.orders.find((o) => o.id === orderId);
  const newDrv = store.drivers.find((d) => d.id === driverId);
  if (!order || !newDrv) return { next: store };

  const prevDriverId = order.driverId;
  const now = shortTime();
  const rate = getDriverCommissionRate(newDrv.id);
  const repriced = calculateOrderPrice({
    service: order.service,
    vehicleType: order.vehicleType,
    distanceKm: order.distanceKm,
    stopCount: order.dropoffs.length,
    codAmount: order.price.codAmount,
    commissionRate: rate,
  });

  const isReassign = Boolean(prevDriverId && prevDriverId !== newDrv.id);

  const nextDrivers = store.drivers.map((d) => {
    if (isReassign && d.id === prevDriverId) {
      const nextActive = Math.max(0, d.activeOrders - 1);
      return {
        ...d,
        activeOrders: nextActive,
        status: d.status === 'Offline' ? ('Offline' as const) : nextActive === 0 ? ('Online' as const) : ('Busy' as const),
      };
    }
    if (d.id === newDrv.id && prevDriverId !== newDrv.id) {
      return {
        ...d,
        status: 'Busy' as const,
        activeOrders: d.activeOrders + 1,
      };
    }
    return d;
  });

  const nextOrders = store.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          driverId: newDrv.id,
          driverName: newDrv.name,
          price: repriced,
          status:
            o.status === 'Unassigned' || o.status === 'Pending'
              ? ('Assigned' as const)
              : o.status,
          events: [
            ...o.events,
            {
              id: `ev-${Date.now()}`,
              time: now,
              title: isReassign
                ? `Reassigned from ${order.driverName ?? 'previous driver'} to ${newDrv.name}`
                : `Assigned to ${newDrv.name}`,
              actor: 'Tariq Al-Khalifa',
              note: `Commission rate updated to ${Math.round(rate * 100)}%`,
            },
          ],
        }
      : o,
  );

  const next: DispatchStoreData = { orders: nextOrders, drivers: nextDrivers };
  saveDispatchStore(next);
  return { next, assignedName: newDrv.name };
}

export function transitionOrderStatusWithSync(
  orderId: string,
  status: OrderStatus,
  reason?: string,
): DispatchStoreData {
  const store = loadDispatchStore();
  const target = store.orders.find((o) => o.id === orderId);
  if (!target) return store;

  const isAlreadyTerminal =
    target.status === 'Done' || target.status === 'Failed' || target.status === 'Canceled';
  const isBecomingTerminal = status === 'Done' || status === 'Failed' || status === 'Canceled';
  const now = shortTime();
  const stamp = ledgerStamp();

  let walletDelta = 0;

  // Settle driver wallet & fleet ledger once when completing an order
  if (!isAlreadyTerminal && status === 'Done' && target.driverId) {
    const driver = store.drivers.find((d) => d.id === target.driverId);
    if (driver) {
      const fleet = loadFleetStore();
      const prof = ensureDriverProfile(
        fleet.profiles,
        driver.id,
        driver.name,
        driver.vehicleType,
      );
      const isCashCollected = target.paymentMethod === 'COD';
      const tx: DriverTransaction = isCashCollected
        ? {
            id: `tx-ord-${Date.now()}`,
            date: stamp,
            source: 'Commission',
            type: 'Debtor',
            amount: target.price.platformCommission,
            commission: target.price.platformCommission,
            note: `COD order #${target.code} commission (${Math.round(target.price.commissionRate * 100)}%)`,
          }
        : {
            id: `tx-ord-${Date.now()}`,
            date: stamp,
            source: 'Income',
            type: 'Creditor',
            amount: target.price.driverPayout,
            commission: target.price.platformCommission,
            note: `Completed order #${target.code} payout (${Math.round((1 - target.price.commissionRate) * 100)}%)`,
          };
      walletDelta = isCashCollected ? -target.price.platformCommission : target.price.driverPayout;
      saveFleetStore({
        ...fleet,
        profiles: {
          ...fleet.profiles,
          [driver.id]: {
            ...prof,
            transactions: [tx, ...prof.transactions],
          },
        },
      });
    }
  }

  // Release or refund customer wallet hold when Wallet order reaches terminal state
  if (!isAlreadyTerminal && isBecomingTerminal && target.paymentMethod === 'Wallet') {
    const customers = loadCustomersStore();
    const idx = customers.findIndex(
      (c) => c.name.toLowerCase() === target.customerName.toLowerCase(),
    );
    if (idx >= 0) {
      const cust = customers[idx];
      const holdRelease = Math.min(cust.blockedBalance, target.price.total);
      if (status === 'Done') {
        const settleTx: CustomerTransaction = {
          id: `ctx-settle-${Date.now()}`,
          amount: target.price.total,
          paymentMethod: 'Wallet',
          source: 'Order Fee',
          type: 'Debtor',
          createdAt: stamp,
          note: `Settled hold for delivered order #${target.code}`,
        };
        saveCustomersStore(
          customers.map((c, i) =>
            i === idx
              ? {
                  ...c,
                  blockedBalance: Number((c.blockedBalance - holdRelease).toFixed(3)),
                  transactions: [settleTx, ...c.transactions],
                }
              : c,
          ),
        );
      } else {
        const refundTx: CustomerTransaction = {
          id: `ctx-refund-${Date.now()}`,
          amount: target.price.total,
          paymentMethod: 'Wallet',
          source: 'Refund',
          type: 'Creditor',
          createdAt: stamp,
          note: `Released hold for ${status.toLowerCase()} order #${target.code}`,
        };
        saveCustomersStore(
          customers.map((c, i) =>
            i === idx
              ? {
                  ...c,
                  blockedBalance: Number((c.blockedBalance - holdRelease).toFixed(3)),
                  balance: Number((c.balance + holdRelease).toFixed(3)),
                  transactions: [refundTx, ...c.transactions],
                }
              : c,
          ),
        );
      }
    }
  }

  const nextDrivers =
    !isAlreadyTerminal && isBecomingTerminal && target.driverId
      ? store.drivers.map((d) => {
          if (d.id !== target.driverId) return d;
          const nextActive = Math.max(0, d.activeOrders - 1);
          return {
            ...d,
            activeOrders: nextActive,
            completedToday: status === 'Done' ? d.completedToday + 1 : d.completedToday,
            walletBalance: Number((d.walletBalance + walletDelta).toFixed(3)),
            status:
              d.status === 'Offline'
                ? ('Offline' as const)
                : nextActive === 0
                  ? ('Online' as const)
                  : ('Busy' as const),
          };
        })
      : store.drivers;

  const nextOrders = store.orders.map((o) =>
    o.id === orderId
      ? {
          ...o,
          status,
          failureReason: reason ?? o.failureReason,
          events: [
            ...o.events,
            {
              id: `ev-${Date.now()}`,
              time: now,
              title: `Status changed to ${status}`,
              actor: 'Tariq Al-Khalifa',
              note: reason,
            },
          ],
        }
      : o,
  );

  const next: DispatchStoreData = { orders: nextOrders, drivers: nextDrivers };
  saveDispatchStore(next);
  return next;
}
