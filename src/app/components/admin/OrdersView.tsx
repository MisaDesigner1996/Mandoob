import { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, Eye } from 'lucide-react';
import {
  BAHRAIN_ZONES,
  ORDER_STATUS_META,
  formatBHD,
  type DispatchOrder,
  type OrderStatus,
} from '../../data/mockOperations';
import {
  loadDispatchStore,
  subscribeDispatchStore,
} from '../../data/dispatchStore';
import {
  assignDriverWithSync,
  createOrderWithSync,
  downloadCsv,
  transitionOrderStatusWithSync,
} from '../../data/orderLifecycle';
import type {
  ActiveFilter,
  AppLanguage,
  ColumnDefinition,
  FilterFieldConfig,
} from '../../types';
import {
  EditColumnsModal,
  FilterBar,
  PageHeader,
  PaginationBar,
} from '../DataPrimitives';
import { useToast } from '../ToastContext';
import { CreateOrderDrawer } from '../dispatcher/CreateOrderDrawer';
import { OrderDetailDrawer } from '../dispatcher/OrderDetailDrawer';

interface OrdersViewProps {
  language: AppLanguage;
  onBackHome: () => void;
  initialCustomerFilter?: string | null;
  onConsumeCustomerFilter?: () => void;
  onOpenInDispatcher?: (orderId: string) => void;
}

const DEFAULT_COLUMNS: ColumnDefinition[] = [
  { key: 'code', label: 'Code', visible: true, locked: true },
  { key: 'referenceId', label: 'Reference ID', visible: true },
  { key: 'status', label: 'Status', visible: true },
  { key: 'createdAt', label: 'Created At', visible: true },
  { key: 'price', label: 'Price (BHD)', visible: true },
  { key: 'customerName', label: 'Customer Name', visible: true },
  { key: 'driverName', label: 'Driver Name', visible: true },
  { key: 'vehicleType', label: 'Vehicle Type', visible: true },
  { key: 'service', label: 'Service', visible: true },
  { key: 'route', label: 'Route', visible: false },
  { key: 'paymentMethod', label: 'Payment', visible: true },
];

export function OrdersView({
  language,
  onBackHome,
  initialCustomerFilter,
  onConsumeCustomerFilter,
  onOpenInDispatcher,
}: OrdersViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [store, setStore] = useState(loadDispatchStore);
  const { orders, drivers } = store;

  useEffect(() => subscribeDispatchStore(() => setStore(loadDispatchStore())), []);

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>(() =>
    initialCustomerFilter
      ? [{ key: 'customerName', label: 'Customer name', value: initialCustomerFilter }]
      : [],
  );

  useEffect(() => {
    if (initialCustomerFilter) {
      setActiveFilters([{ key: 'customerName', label: 'Customer name', value: initialCustomerFilter }]);
      onConsumeCustomerFilter?.();
    }
  }, [initialCustomerFilter, onConsumeCustomerFilter]);

  const [showAllFilters, setShowAllFilters] = useState(false);
  const [columns, setColumns] = useState<ColumnDefinition[]>(DEFAULT_COLUMNS);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'code' | 'price' | 'status'>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const filterFields: FilterFieldConfig[] = useMemo(
    () => [
      { key: 'code', label: 'Code', type: 'text', placeholder: 'e.g. 5837657' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: (Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((s) => ({
          value: s,
          label: s,
        })),
      },
      {
        key: 'zone',
        label: 'Zone',
        type: 'select',
        options: BAHRAIN_ZONES.map((z) => ({ value: z.name, label: z.name })),
      },
      {
        key: 'service',
        label: 'Service',
        type: 'select',
        options: ['On-Demand', 'Express', 'Same-Day', 'Scheduled'].map((s) => ({
          value: s,
          label: s,
        })),
      },
      {
        key: 'vehicleType',
        label: 'Vehicle Type',
        type: 'select',
        options: ['Bike', 'Cargo Bike', 'Car', 'Van', 'Pickup', 'Truck'].map((v) => ({
          value: v,
          label: v,
        })),
      },
      { key: 'customerName', label: 'Customer name', type: 'text' },
      { key: 'driverName', label: 'Driver', type: 'text' },
      { key: 'referenceId', label: 'Reference Id', type: 'text' },
      { key: 'address', label: 'Address', type: 'text' },
      {
        key: 'isScheduled',
        label: 'Is Scheduled',
        type: 'select',
        options: [
          { value: 'Yes', label: 'Scheduled only' },
          { value: 'No', label: 'ASAP only' },
        ],
      },
      {
        key: 'customerType',
        label: 'Customer type',
        type: 'select',
        options: [
          { value: 'Business', label: 'Business' },
          { value: 'Individual', label: 'Individual' },
        ],
      },
      { key: 'customerPhone', label: 'Customer phone', type: 'text' },
      {
        key: 'paymentMethod',
        label: 'Payment',
        type: 'select',
        options: [
          { value: 'Wallet', label: 'Wallet' },
          { value: 'Cash by sender', label: 'Cash by sender' },
          { value: 'COD', label: 'COD' },
        ],
      },
      {
        key: 'dateBucket',
        label: 'Date range',
        type: 'select',
        options: [
          { value: 'today', label: 'Today' },
          { value: 'tomorrow', label: 'Tomorrow' },
          { value: 'week', label: 'Last 7 days' },
        ],
      },
    ],
    [],
  );

  const displayedFields = showAllFilters ? filterFields : filterFields.slice(0, 7);

  const filteredOrders = useMemo(() => {
    const matched = orders.filter((o) =>
      activeFilters.every((f) => {
        const val = f.value.toLowerCase();
        switch (f.key) {
          case 'code':
            return o.code.toLowerCase().includes(val);
          case 'referenceId':
            return (o.referenceId ?? '').toLowerCase().includes(val);
          case 'status':
            return o.status === f.value;
          case 'zone':
            return (
              o.pickup.zone === f.value || o.dropoffs.some((d) => d.zone === f.value)
            );
          case 'service':
            return o.service === f.value;
          case 'vehicleType':
            return o.vehicleType === f.value;
          case 'customerName':
            return o.customerName.toLowerCase().includes(val);
          case 'customerPhone':
            return o.customerPhone.toLowerCase().includes(val);
          case 'customerType':
            return o.customerType === f.value;
          case 'driverName':
            return (o.driverName ?? '').toLowerCase().includes(val);
          case 'address':
            return (
              o.pickup.address.toLowerCase().includes(val) ||
              o.dropoffs.some((d) => d.address.toLowerCase().includes(val))
            );
          case 'isScheduled':
            return f.value === 'Yes' ? o.isScheduled : !o.isScheduled;
          case 'paymentMethod':
            return o.paymentMethod === f.value;
          case 'dateBucket':
            return o.dateBucket === f.value;
          default:
            return true;
        }
      }),
    );

    return [...matched].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortBy === 'price') return (a.price.total - b.price.total) * mul;
      if (sortBy === 'status') return a.status.localeCompare(b.status) * mul;
      return a.code.localeCompare(b.code) * mul;
    });
  }, [orders, activeFilters, sortBy, sortDir]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, page, pageSize]);

  const visibleColumns = columns.filter((c) => c.visible);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? null;

  const toggleSort = (col: 'code' | 'price' | 'status') => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const handleCreateOrder = (newOrder: DispatchOrder) => {
    const next = createOrderWithSync(newOrder);
    setStore(next);
    setSelectedOrderId(newOrder.id);
    pushToast({
      type: 'success',
      title: `Order #${newOrder.code} created`,
      description: `Synced with Dispatcher Console${
        newOrder.paymentMethod === 'Wallet' ? ' & merchant wallet hold placed.' : '.'
      }`,
    });
  };

  const handleAssignDriver = (orderId: string, driverId: string) => {
    const { next, assignedName } = assignDriverWithSync(orderId, driverId);
    if (!assignedName) return;
    setStore(next);
    pushToast({ type: 'success', title: `Assigned to ${assignedName}` });
  };

  const handleUpdateStatus = (orderId: string, status: OrderStatus, reason?: string) => {
    const next = transitionOrderStatusWithSync(orderId, status, reason);
    setStore(next);
    pushToast({
      type: status === 'Done' ? 'success' : status === 'Failed' ? 'warning' : 'info',
      title: `Order marked as ${status}`,
      description:
        status === 'Done'
          ? 'Driver wallet & merchant ledger updated.'
          : status === 'Failed' || status === 'Canceled'
            ? reason ?? 'Any wallet hold has been refunded.'
            : undefined,
    });
  };

  const handleExportCsv = () => {
    downloadCsv(
      `mandoob-orders-${filteredOrders.length}.csv`,
      ['Code', 'Reference ID', 'Status', 'Created At', 'Price BHD', 'Customer', 'Driver', 'Vehicle', 'Service', 'Payment'],
      filteredOrders.map((o) => [
        o.code,
        o.referenceId ?? '',
        o.status,
        o.createdAt,
        o.price.total.toFixed(3),
        o.customerName,
        o.driverName ?? '',
        o.vehicleType,
        o.service,
        o.paymentMethod,
      ]),
    );
    pushToast({
      type: 'success',
      title: `Exported ${filteredOrders.length} orders`,
      description: 'CSV downloaded cleanly.',
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'الطلبات' : 'Orders'}
        breadcrumb={['Home', 'Operation', 'Orders']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={[
          'Managing order statuses',
          'Filtering orders by schedule & zone',
          'Reconciling COD vs Wallet orders',
        ]}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
        onOpenColumns={() => setColumnsOpen(true)}
        onExport={handleExportCsv}
        primaryAction={{
          label: isAr ? 'طلب جديد' : 'New',
          onClick: () => setCreateOpen(true),
        }}
      />

      {/* Filter Bar + Expandable Toggle */}
      <div className="flex flex-col gap-1">
        <FilterBar
          fields={displayedFields}
          activeFilters={activeFilters}
          onApplyFilter={(next) => {
            setActiveFilters((prev) => [...prev.filter((f) => f.key !== next.key), next]);
            setPage(1);
          }}
          onRemoveFilter={(key) => {
            setActiveFilters((prev) => prev.filter((f) => f.key !== key));
            setPage(1);
          }}
          onClearAll={() => {
            setActiveFilters([]);
            setPage(1);
          }}
        />
        <div className="mb-3 -mt-2">
          <button
            type="button"
            onClick={() => setShowAllFilters((v) => !v)}
            className="text-xs font-semibold text-[#52658a] hover:text-[#001036] cursor-pointer"
          >
            {showAllFilters
              ? 'Show fewer filters'
              : `More filters (+${filterFields.length - 7} fields)`}
          </button>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                {visibleColumns.map((col) => {
                  const sortable = col.key === 'code' || col.key === 'price' || col.key === 'status';
                  return (
                    <th key={col.key} className="px-4 py-3 text-start whitespace-nowrap">
                      {sortable ? (
                        <button
                          type="button"
                          onClick={() => toggleSort(col.key as 'code' | 'price' | 'status')}
                          className="inline-flex items-center gap-1 hover:text-[#001036] cursor-pointer"
                        >
                          {col.label}
                          <ArrowUpDown className="w-3 h-3 opacity-60" />
                        </button>
                      ) : (
                        col.label
                      )}
                    </th>
                  );
                })}
                <th className="px-4 py-3 text-end whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9] text-xs">
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumns.length + 1}
                    className="px-6 py-12 text-center text-sm text-[#52658a]"
                  >
                    No orders match your active filters.
                  </td>
                </tr>
              ) : (
                paginated.map((o) => {
                  const meta = ORDER_STATUS_META[o.status];
                  return (
                    <tr
                      key={o.id}
                      onClick={() => setSelectedOrderId(o.id)}
                      className="hover:bg-[#f4f7fc] transition-colors cursor-pointer"
                    >
                      {visibleColumns.map((col) => {
                        switch (col.key) {
                          case 'code':
                            return (
                              <td key={col.key} className="px-4 py-3 font-mono font-bold text-[#001036] tabular-nums whitespace-nowrap">
                                {o.code}
                              </td>
                            );
                          case 'referenceId':
                            return (
                              <td key={col.key} className="px-4 py-3 font-mono text-[#52658a] whitespace-nowrap">
                                {o.referenceId ?? '—'}
                              </td>
                            );
                          case 'status':
                            return (
                              <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className="px-2 py-0.5 rounded-md text-[11px] font-semibold"
                                  style={{ color: meta.color, backgroundColor: meta.bg, border: `1px solid ${meta.border}` }}
                                >
                                  {isAr ? meta.labelAr : o.status}
                                </span>
                              </td>
                            );
                          case 'createdAt':
                            return (
                              <td key={col.key} className="px-4 py-3 text-[#52658a] tabular-nums whitespace-nowrap">
                                {o.createdAt}
                              </td>
                            );
                          case 'price':
                            return (
                              <td key={col.key} className="px-4 py-3 font-bold text-[#001036] tabular-nums whitespace-nowrap">
                                {formatBHD(o.price.total)}
                              </td>
                            );
                          case 'customerName':
                            return (
                              <td key={col.key} className="px-4 py-3 font-medium text-[#001036] whitespace-nowrap">
                                {o.customerName}
                              </td>
                            );
                          case 'driverName':
                            return (
                              <td key={col.key} className="px-4 py-3 text-[#334155] whitespace-nowrap">
                                {o.driverName ?? '—'}
                              </td>
                            );
                          case 'vehicleType':
                            return (
                              <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">
                                {o.vehicleType}
                              </td>
                            );
                          case 'service':
                            return (
                              <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">
                                {o.service}
                              </td>
                            );
                          case 'route':
                            return (
                              <td key={col.key} className="px-4 py-3 text-[#52658a] whitespace-nowrap">
                                {o.pickup.zone} → {o.dropoffs.map((d) => d.zone).join(', ')}
                              </td>
                            );
                          case 'paymentMethod':
                            return (
                              <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">
                                {o.paymentMethod}
                              </td>
                            );
                          default:
                            return <td key={col.key} className="px-4 py-3">—</td>;
                        }
                      })}
                      <td className="px-4 py-3 text-end whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOrderId(o.id);
                          }}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#001036] hover:text-[#7bfa00] transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          total={filteredOrders.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Edit Columns Modal */}
      <EditColumnsModal
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        columns={columns}
        onSave={(next) => {
          setColumns(next);
          pushToast({
            type: 'success',
            title: 'Orders columns updated',
            description: `${next.filter((c) => c.visible).length} columns visible.`,
          });
        }}
      />

      {/* Shared Create Order Drawer */}
      <CreateOrderDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        drivers={drivers}
        onCreateOrder={handleCreateOrder}
        language={language}
      />

      {/* Shared Order Detail Drawer */}
      <OrderDetailDrawer
        order={selectedOrder}
        drivers={drivers}
        onClose={() => setSelectedOrderId(null)}
        onAssignDriver={handleAssignDriver}
        onUpdateStatus={handleUpdateStatus}
        onTogglePath={() => {
          if (selectedOrder && onOpenInDispatcher) {
            onOpenInDispatcher(selectedOrder.id);
          } else {
            pushToast({
              type: 'info',
              title: 'Estimated path preview',
              description: 'Open this order in Dispatcher to inspect the live route on the Bahrain map.',
            });
          }
        }}
        showEstimatedPath={false}
        language={language}
      />
    </div>
  );
}
