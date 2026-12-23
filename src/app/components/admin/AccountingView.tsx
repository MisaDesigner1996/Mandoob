import { useMemo, useRef, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  Download,
  FileSpreadsheet,
  Plus,
  Search,
  Upload,
  X,
} from 'lucide-react';
import {
  loadCustomersStore,
  saveCustomersStore,
  type CustomerInvoice,
  type CustomerRecord,
  type CustomerTransaction,
} from '../../data/customerStore';
import {
  loadDispatchStore,
  saveDispatchStore,
} from '../../data/dispatchStore';
import {
  loadFinanceStore,
  saveFinanceStore,
  type WithdrawRequest,
} from '../../data/financeStore';
import {
  ensureDriverProfile,
  loadFleetStore,
  saveFleetStore,
  type DriverTransaction,
} from '../../data/fleetStore';
import { formatBHD } from '../../data/mockOperations';
import { downloadCsv } from '../../data/orderLifecycle';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { PageHeader, PaginationBar } from '../DataPrimitives';
import { useToast } from '../ToastContext';

type AccountingTab =
  | 'invoice'
  | 'driver-withdraw'
  | 'customer-withdraw'
  | 'customer-tx'
  | 'driver-tx';

interface AccountingViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

function nowStamp(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${y}/${m}/${day} ${time}`;
}

const INVOICE_STATUS_STYLES: Record<CustomerInvoice['status'], string> = {
  Draft: 'bg-slate-100 text-slate-700',
  Issued: 'bg-blue-50 text-blue-700',
  Paid: 'bg-emerald-50 text-emerald-700',
  Overdue: 'bg-red-50 text-red-700',
};

const WITHDRAW_STATUS_STYLES: Record<WithdrawRequest['status'], string> = {
  Pending: 'bg-amber-50 text-amber-800',
  Approved: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
};

export function AccountingView({ language, onBackHome }: AccountingViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [tab, setTab] = useState<AccountingTab>('invoice');
  const [customers, setCustomers] = useState<CustomerRecord[]>(loadCustomersStore);
  const [dispatchData, setDispatchData] = useState(loadDispatchStore);
  const [fleetData, setFleetData] = useState(loadFleetStore);
  const [financeData, setFinanceData] = useState(loadFinanceStore);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [entityFilter, setEntityFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modals
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [invCustomerId, setInvCustomerId] = useState(customers[0]?.id ?? '');
  const [invSettingName, setInvSettingName] = useState(financeData.invoiceRules[0]?.name ?? 'Weekly Net-7');
  const [invPeriodStart, setInvPeriodStart] = useState('2026-12-16');
  const [invPeriodEnd, setInvPeriodEnd] = useState('2026-12-23');
  const [invDueDate, setInvDueDate] = useState('2026-12-30');
  const [invTotal, setInvTotal] = useState('85.500');
  const [invStatus, setInvStatus] = useState<CustomerInvoice['status']>('Issued');

  const [custTxModalOpen, setCustTxModalOpen] = useState(false);
  const [txCustId, setTxCustId] = useState(customers[0]?.id ?? '');
  const [txCustAmount, setTxCustAmount] = useState('');
  const [txCustSource, setTxCustSource] = useState<CustomerTransaction['source']>('Payment');
  const [txCustMethod, setTxCustMethod] = useState<CustomerTransaction['paymentMethod']>('Bank Transfer');
  const [txCustNote, setTxCustNote] = useState('');

  const [drvTxModalOpen, setDrvTxModalOpen] = useState(false);
  const [txDrvId, setTxDrvId] = useState(dispatchData.drivers[0]?.id ?? '');
  const [txDrvAmount, setTxDrvAmount] = useState('');
  const [txDrvSource, setTxDrvSource] = useState<DriverTransaction['source']>('Payment');
  const [txDrvNote, setTxDrvNote] = useState('');

  const [importModalRole, setImportModalRole] = useState<'Customer' | 'Driver' | null>(null);
  const [importFileName, setImportFileName] = useState('');
  const [importPreviewCount, setImportPreviewCount] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [rejectTarget, setRejectTarget] = useState<WithdrawRequest | null>(null);

  const switchTab = (next: AccountingTab) => {
    setTab(next);
    setSearch('');
    setStatusFilter('All');
    setEntityFilter('All');
    setTypeFilter('All');
    setPage(1);
  };

  // Aggregated Invoices across customers
  const allInvoices = useMemo(
    () =>
      customers.flatMap((c) =>
        c.invoices.map((inv) => ({
          ...inv,
          customerId: c.id,
          customerName: c.name,
          customerEmail: c.email,
        })),
      ),
    [customers],
  );

  // Consolidated Customer Transactions
  const allCustomerTxs = useMemo(
    () =>
      customers.flatMap((c) =>
        c.transactions.map((tx) => ({
          ...tx,
          customerId: c.id,
          customerName: c.name,
          customerPhone: c.phone,
        })),
      ),
    [customers],
  );

  // Consolidated Driver Transactions
  const allDriverTxs = useMemo(
    () =>
      dispatchData.drivers.flatMap((d) => {
        const prof = fleetData.profiles[d.id];
        return (prof?.transactions ?? []).map((tx) => ({
          ...tx,
          driverId: d.id,
          driverName: d.name,
          driverPhone: d.phone,
        }));
      }),
    [dispatchData.drivers, fleetData.profiles],
  );

  const driverWithdrawals = useMemo(
    () => financeData.withdrawals.filter((w) => w.role === 'Driver'),
    [financeData.withdrawals],
  );

  const customerWithdrawals = useMemo(
    () => financeData.withdrawals.filter((w) => w.role === 'Customer'),
    [financeData.withdrawals],
  );

  // Top live KPIs
  const kpis = useMemo(() => {
    const invoicedTotal = allInvoices.reduce((s, i) => s + i.totalDue, 0);
    const unpaidCount = allInvoices.filter((i) => i.status !== 'Paid').length;
    const pendingWithdrawals = financeData.withdrawals.filter((w) => w.status === 'Pending');
    const pendingWithdrawAmount = pendingWithdrawals.reduce((s, w) => s + w.amount, 0);
    const merchantNet = customers.reduce((s, c) => s + c.balance, 0);
    const fleetNet = dispatchData.drivers.reduce((s, d) => s + d.walletBalance, 0);
    return {
      invoicedTotal,
      unpaidCount,
      pendingWithdrawCount: pendingWithdrawals.length,
      pendingWithdrawAmount,
      merchantNet,
      fleetNet,
    };
  }, [allInvoices, financeData.withdrawals, customers, dispatchData.drivers]);

  // Filtered rows per active tab
  const q = search.trim().toLowerCase();

  const filteredInvoices = useMemo(
    () =>
      allInvoices.filter((inv) => {
        if (statusFilter !== 'All' && inv.status !== statusFilter) return false;
        if (entityFilter !== 'All' && inv.customerId !== entityFilter) return false;
        if (q && !`${inv.code} ${inv.customerName} ${inv.settingName}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [allInvoices, statusFilter, entityFilter, q],
  );

  const filteredDriverWithdraws = useMemo(
    () =>
      driverWithdrawals.filter((w) => {
        if (statusFilter !== 'All' && w.status !== statusFilter) return false;
        if (q && !`${w.code} ${w.ownerName} ${w.bankName} ${w.iban}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [driverWithdrawals, statusFilter, q],
  );

  const filteredCustomerWithdraws = useMemo(
    () =>
      customerWithdrawals.filter((w) => {
        if (statusFilter !== 'All' && w.status !== statusFilter) return false;
        if (q && !`${w.code} ${w.ownerName} ${w.bankName} ${w.iban}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [customerWithdrawals, statusFilter, q],
  );

  const filteredCustomerTxs = useMemo(
    () =>
      allCustomerTxs.filter((tx) => {
        if (entityFilter !== 'All' && tx.customerId !== entityFilter) return false;
        if (typeFilter !== 'All' && tx.type !== typeFilter) return false;
        if (statusFilter !== 'All' && tx.source !== statusFilter) return false;
        if (q && !`${tx.customerName} ${tx.note} ${tx.source} ${tx.paymentMethod}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [allCustomerTxs, entityFilter, typeFilter, statusFilter, q],
  );

  const filteredDriverTxs = useMemo(
    () =>
      allDriverTxs.filter((tx) => {
        if (entityFilter !== 'All' && tx.driverId !== entityFilter) return false;
        if (typeFilter !== 'All' && tx.type !== typeFilter) return false;
        if (statusFilter !== 'All' && tx.source !== statusFilter) return false;
        if (q && !`${tx.driverName} ${tx.note} ${tx.source}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [allDriverTxs, entityFilter, typeFilter, statusFilter, q],
  );

  // Actions
  const handleMarkInvoicePaid = (customerId: string, invoiceId: string, code: string) => {
    const next = customers.map((c) =>
      c.id === customerId
        ? {
            ...c,
            invoices: c.invoices.map((inv) =>
              inv.id === invoiceId ? { ...inv, status: 'Paid' as const } : inv,
            ),
          }
        : c,
    );
    setCustomers(next);
    saveCustomersStore(next);
    pushToast({ type: 'success', title: `Invoice ${code} marked as Paid` });
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(invTotal);
    if (!invCustomerId || !Number.isFinite(total) || total <= 0) {
      pushToast({ type: 'warning', title: 'Enter a valid invoice total above 0 BHD' });
      return;
    }
    const code = `INV-2026-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const newInv: CustomerInvoice = {
      id: `inv-${Date.now()}`,
      code,
      settingName: invSettingName,
      status: invStatus,
      periodStart: invPeriodStart.replace(/-/g, '/'),
      periodEnd: invPeriodEnd.replace(/-/g, '/'),
      dueDate: invDueDate.replace(/-/g, '/'),
      totalDue: Number(total.toFixed(3)),
    };
    const next = customers.map((c) =>
      c.id === invCustomerId ? { ...c, invoices: [newInv, ...c.invoices] } : c,
    );
    setCustomers(next);
    saveCustomersStore(next);
    setInvoiceModalOpen(false);
    pushToast({ type: 'success', title: `Invoice ${code} created`, description: formatBHD(newInv.totalDue) });
  };

  const handleApproveWithdraw = (req: WithdrawRequest) => {
    const totalDebit = Number((req.amount + req.fee).toFixed(3));
    const stamp = nowStamp();

    // 1. Mark Approved in financeStore
    const nextFinance = {
      ...financeData,
      withdrawals: financeData.withdrawals.map((w) =>
        w.id === req.id ? { ...w, status: 'Approved' as const } : w,
      ),
    };
    setFinanceData(nextFinance);
    saveFinanceStore(nextFinance);

    let floorWarning: string | null = null;

    if (req.role === 'Driver') {
      const driver = dispatchData.drivers.find((d) => d.id === req.ownerId);
      if (driver) {
        const nextBalance = Number((driver.walletBalance - totalDebit).toFixed(3));
        const nextDispatch = {
          ...dispatchData,
          drivers: dispatchData.drivers.map((d) =>
            d.id === req.ownerId ? { ...d, walletBalance: nextBalance } : d,
          ),
        };
        setDispatchData(nextDispatch);
        saveDispatchStore(nextDispatch);

        const existingProfile = ensureDriverProfile(
          fleetData.profiles,
          driver.id,
          driver.name,
          driver.vehicleType,
        );
        const workingType = fleetData.workingTypes.find(
          (wt) => wt.id === existingProfile.workingTypeId,
        );
        if (workingType && nextBalance < workingType.minNegativeBalance) {
          floorWarning = `Balance (${formatBHD(nextBalance)}) is below ${workingType.title} limit (${formatBHD(workingType.minNegativeBalance)}).`;
        }
        const tx: DriverTransaction = {
          id: `tx-wdr-${Date.now()}`,
          date: stamp,
          source: 'Withdraw',
          type: 'Debtor',
          amount: totalDebit,
          commission: req.fee,
          note: `Approved payout ${req.code} (${req.bankName})${req.fee > 0 ? ` · Fee ${formatBHD(req.fee)}` : ''}`,
        };
        const nextFleet = {
          ...fleetData,
          profiles: {
            ...fleetData.profiles,
            [driver.id]: {
              ...existingProfile,
              transactions: [tx, ...existingProfile.transactions],
            },
          },
        };
        setFleetData(nextFleet);
        saveFleetStore(nextFleet);
      }
    } else {
      const cust = customers.find((c) => c.id === req.ownerId);
      const nextBalance = cust ? Number((cust.balance - totalDebit).toFixed(3)) : 0;
      if (cust && nextBalance < cust.minimumBalance) {
        floorWarning = `Balance (${formatBHD(nextBalance)}) is below minimum limit (${formatBHD(cust.minimumBalance)}).`;
      }
      const tx: CustomerTransaction = {
        id: `ctx-wdr-${Date.now()}`,
        amount: totalDebit,
        paymentMethod: 'Bank Transfer',
        source: 'Payment',
        type: 'Debtor',
        createdAt: stamp,
        note: `Approved withdrawal ${req.code} (${req.bankName})${req.fee > 0 ? ` · Fee ${formatBHD(req.fee)}` : ''}`,
      };
      const nextCustomers = customers.map((c) =>
        c.id === req.ownerId
          ? {
              ...c,
              balance: nextBalance,
              transactions: [tx, ...c.transactions],
            }
          : c,
      );
      setCustomers(nextCustomers);
      saveCustomersStore(nextCustomers);
    }

    pushToast({
      type: floorWarning ? 'warning' : 'success',
      title: `Withdrawal ${req.code} approved`,
      description: floorWarning
        ? `${formatBHD(totalDebit)} debited. ${floorWarning}`
        : `${formatBHD(totalDebit)} debited from ${req.ownerName}'s wallet.`,
    });
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const nextFinance = {
      ...financeData,
      withdrawals: financeData.withdrawals.map((w) =>
        w.id === rejectTarget.id ? { ...w, status: 'Rejected' as const } : w,
      ),
    };
    setFinanceData(nextFinance);
    saveFinanceStore(nextFinance);
    pushToast({
      type: 'info',
      title: `Withdrawal ${rejectTarget.code} rejected`,
      description: `No wallet debit was applied to ${rejectTarget.ownerName}.`,
    });
    setRejectTarget(null);
  };

  const handleAddCustomerTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(txCustAmount);
    if (!txCustId || !Number.isFinite(amount) || amount <= 0) {
      pushToast({ type: 'warning', title: 'Enter a valid transaction amount above 0 BHD' });
      return;
    }
    const isCreditor = txCustSource === 'Payment' || txCustSource === 'Refund';
    const tx: CustomerTransaction = {
      id: `ctx-${Date.now()}`,
      amount: Number(amount.toFixed(3)),
      paymentMethod: txCustMethod,
      source: txCustSource,
      type: isCreditor ? 'Creditor' : 'Debtor',
      createdAt: nowStamp(),
      note: txCustNote.trim() || `Manual ${txCustSource.toLowerCase()} posted via Accounting`,
    };
    const next = customers.map((c) => {
      if (c.id !== txCustId) return c;
      const balanceDelta = isCreditor ? tx.amount : -tx.amount;
      const blockedDelta = txCustSource === 'Blocked' ? tx.amount : 0;
      return {
        ...c,
        balance: Number((c.balance + balanceDelta).toFixed(3)),
        blockedBalance: Number((c.blockedBalance + blockedDelta).toFixed(3)),
        transactions: [tx, ...c.transactions],
      };
    });
    setCustomers(next);
    saveCustomersStore(next);
    setTxCustAmount('');
    setTxCustNote('');
    setCustTxModalOpen(false);
    pushToast({
      type: 'success',
      title: `${tx.type} posted (${formatBHD(tx.amount)})`,
    });
  };

  const handleAddDriverTx = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(txDrvAmount);
    const driver = dispatchData.drivers.find((d) => d.id === txDrvId);
    if (!driver || !Number.isFinite(amount) || amount <= 0) {
      pushToast({ type: 'warning', title: 'Select a driver and enter an amount above 0 BHD' });
      return;
    }
    const isCreditor = txDrvSource === 'Income' || txDrvSource === 'Payment' || txDrvSource === 'Bonus';
    const tx: DriverTransaction = {
      id: `tx-${Date.now()}`,
      date: nowStamp(),
      source: txDrvSource,
      type: isCreditor ? 'Creditor' : 'Debtor',
      amount: Number(amount.toFixed(3)),
      commission: txDrvSource === 'Commission' ? Number(amount.toFixed(3)) : 0,
      note: txDrvNote.trim() || `Manual ${txDrvSource.toLowerCase()} posted via Accounting`,
    };

    const existingProfile = ensureDriverProfile(
      fleetData.profiles,
      driver.id,
      driver.name,
      driver.vehicleType,
    );
    const nextFleet = {
      ...fleetData,
      profiles: {
        ...fleetData.profiles,
        [driver.id]: {
          ...existingProfile,
          transactions: [tx, ...existingProfile.transactions],
        },
      },
    };
    setFleetData(nextFleet);
    saveFleetStore(nextFleet);

    const delta = isCreditor ? tx.amount : -tx.amount;
    const nextDispatch = {
      ...dispatchData,
      drivers: dispatchData.drivers.map((d) =>
        d.id === driver.id
          ? { ...d, walletBalance: Number((d.walletBalance + delta).toFixed(3)) }
          : d,
      ),
    };
    setDispatchData(nextDispatch);
    saveDispatchStore(nextDispatch);

    setTxDrvAmount('');
    setTxDrvNote('');
    setDrvTxModalOpen(false);
    pushToast({
      type: 'success',
      title: `${tx.type} posted to ${driver.name}`,
      description: formatBHD(tx.amount),
    });
  };

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      setImportPreviewCount(Math.max(0, lines.length - 1));
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    const role = importModalRole;
    if (!role) return;
    setImportModalRole(null);
    setImportFileName('');
    setImportPreviewCount(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
    pushToast({
      type: 'success',
      title: `${role} CSV validated`,
      description: `${importPreviewCount || 0} row(s) staged for reconciliation.`,
    });
  };

  const handleExportCurrentTab = () => {
    if (tab === 'invoice') {
      downloadCsv(
        'mandoob-invoices.csv',
        ['Code', 'Customer', 'Setting Name', 'Status', 'Period Start', 'Period End', 'Due Date', 'Total Due (BHD)'],
        filteredInvoices.map((i) => [i.code, i.customerName, i.settingName, i.status, i.periodStart, i.periodEnd, i.dueDate, i.totalDue.toFixed(3)]),
      );
    } else if (tab === 'driver-withdraw') {
      downloadCsv(
        'mandoob-driver-withdrawals.csv',
        ['Code', 'Driver', 'Bank', 'IBAN', 'Amount (BHD)', 'Fee (BHD)', 'Status', 'Requested At'],
        filteredDriverWithdraws.map((w) => [w.code, w.ownerName, w.bankName, w.iban, w.amount.toFixed(3), w.fee.toFixed(3), w.status, w.requestedAt]),
      );
    } else if (tab === 'customer-withdraw') {
      downloadCsv(
        'mandoob-customer-withdrawals.csv',
        ['Code', 'Customer', 'Bank', 'IBAN', 'Amount (BHD)', 'Fee (BHD)', 'Status', 'Requested At'],
        filteredCustomerWithdraws.map((w) => [w.code, w.ownerName, w.bankName, w.iban, w.amount.toFixed(3), w.fee.toFixed(3), w.status, w.requestedAt]),
      );
    } else if (tab === 'customer-tx') {
      downloadCsv(
        'mandoob-customer-transactions.csv',
        ['Customer', 'Phone', 'Amount (BHD)', 'Type', 'Source', 'Method', 'Created At', 'Note'],
        filteredCustomerTxs.map((t) => [t.customerName, t.customerPhone, t.amount.toFixed(3), t.type, t.source, t.paymentMethod, t.createdAt, t.note]),
      );
    } else {
      downloadCsv(
        'mandoob-driver-transactions.csv',
        ['Driver', 'Phone', 'Amount (BHD)', 'Commission (BHD)', 'Type', 'Source', 'Date', 'Note'],
        filteredDriverTxs.map((t) => [t.driverName, t.driverPhone, t.amount.toFixed(3), t.commission.toFixed(3), t.type, t.source, t.date, t.note]),
      );
    }
    pushToast({ type: 'success', title: 'CSV exported' });
  };

  // Pagination slice helper
  const activeCount =
    tab === 'invoice'
      ? filteredInvoices.length
      : tab === 'driver-withdraw'
      ? filteredDriverWithdraws.length
      : tab === 'customer-withdraw'
      ? filteredCustomerWithdraws.length
      : tab === 'customer-tx'
      ? filteredCustomerTxs.length
      : filteredDriverTxs.length;

  const startIdx = (page - 1) * pageSize;
  const endIdx = startIdx + pageSize;

  const tabs: { id: AccountingTab; label: string; count: number }[] = [
    { id: 'invoice', label: isAr ? 'الفواتير' : 'Invoice', count: allInvoices.length },
    { id: 'driver-withdraw', label: isAr ? 'سحب السائقين' : 'Drivers Withdraw', count: driverWithdrawals.filter((w) => w.status === 'Pending').length },
    { id: 'customer-withdraw', label: isAr ? 'سحب العملاء' : 'Customer Withdraw', count: customerWithdrawals.filter((w) => w.status === 'Pending').length },
    { id: 'customer-tx', label: isAr ? 'حركات العملاء' : 'Customer Transaction', count: allCustomerTxs.length },
    { id: 'driver-tx', label: isAr ? 'حركات السائقين' : 'Driver Transaction', count: allDriverTxs.length },
  ];

  const primaryActionForTab =
    tab === 'invoice'
      ? { label: isAr ? 'فاتورة جديدة' : 'New', onClick: () => setInvoiceModalOpen(true) }
      : tab === 'customer-tx'
      ? { label: isAr ? 'حركة جديدة' : 'New', onClick: () => setCustTxModalOpen(true) }
      : tab === 'driver-tx'
      ? { label: isAr ? 'حركة جديدة' : 'New', onClick: () => setDrvTxModalOpen(true) }
      : undefined;

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'المحاسبة والمالية' : 'Accounting'}
        breadcrumb={['Home', 'Operation', 'Accounting']}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
        learnLinks={['How invoicing works', 'Understanding blocked balance & commissions']}
        onLearnClick={(topic) =>
          pushToast({ type: 'info', title: topic, description: 'Documentation guide available in the Help Center.' })
        }
        onExport={handleExportCurrentTab}
        extraActions={
          (tab === 'customer-tx' || tab === 'driver-tx') && (
            <button
              type="button"
              onClick={() => {
                setImportFileName('');
                setImportPreviewCount(0);
                setImportModalRole(tab === 'customer-tx' ? 'Customer' : 'Driver');
              }}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
              Import CSV
            </button>
          )
        }
        primaryAction={primaryActionForTab}
      />

      {/* Live Financial Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-5">
        <div className="rounded-xl bg-white border border-[#dce3ef] px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647494]">
            {isAr ? 'إجمالي الفواتير' : 'Total Invoiced'}
          </p>
          <p className="app-display mt-1 text-xl font-bold text-[#001036] tabular-nums">
            {formatBHD(kpis.invoicedTotal)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52658a] tabular-nums">
            {kpis.unpaidCount} unpaid / open invoice(s)
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#dce3ef] px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647494]">
            {isAr ? 'طلبات السحب المعلقة' : 'Pending Withdrawals'}
          </p>
          <p className="app-display mt-1 text-xl font-bold text-[#001036] tabular-nums">
            {formatBHD(kpis.pendingWithdrawAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-amber-700 font-medium tabular-nums">
            {kpis.pendingWithdrawCount} awaiting approval
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#dce3ef] px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647494]">
            {isAr ? 'أرصدة العملاء' : 'Merchant Wallets'}
          </p>
          <p className="app-display mt-1 text-xl font-bold text-emerald-700 tabular-nums">
            {formatBHD(kpis.merchantNet)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52658a] tabular-nums">
            Across {customers.length} account(s)
          </p>
        </div>

        <div className="rounded-xl bg-white border border-[#dce3ef] px-4 py-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#647494]">
            {isAr ? 'أرصدة السائقين' : 'Fleet Net Balance'}
          </p>
          <p
            className={`app-display mt-1 text-xl font-bold tabular-nums ${
              kpis.fleetNet < 0 ? 'text-red-700' : 'text-[#001036]'
            }`}
          >
            {formatBHD(kpis.fleetNet)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#52658a] tabular-nums">
            Across {dispatchData.drivers.length} driver(s)
          </p>
        </div>
      </div>

      {/* 5-Tab Bar */}
      <div className="border-b border-[#dce3ef] mb-4 overflow-x-auto">
        <div role="tablist" aria-label="Accounting sections" className="flex items-center gap-1 min-w-max">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => switchTab(t.id)}
                className={`relative px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-2 ${
                  active ? 'text-[#001036]' : 'text-[#647494] hover:text-[#001036]'
                }`}
              >
                <span>{t.label}</span>
                {t.count > 0 && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                      active
                        ? 'bg-[#001036] text-[#7bfa00]'
                        : t.id.includes('withdraw')
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#e8edf5] text-[#475569]'
                    }`}
                  >
                    {t.count}
                  </span>
                )}
                {active && (
                  <span className="absolute bottom-0 start-0 end-0 h-[2.5px] bg-[#001036] rounded-t" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Filter Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5 mb-4">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={
              tab === 'invoice'
                ? 'Search code, customer, rule…'
                : tab.includes('withdraw')
                ? 'Search code, name, bank, IBAN…'
                : 'Search name, source, note…'
            }
            className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036] placeholder:text-[#8997b3]"
          />
        </div>

        {(tab === 'invoice' || tab === 'customer-tx') && (
          <select
            aria-label="Filter by customer"
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
          >
            <option value="All">All customers</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        )}

        {tab === 'driver-tx' && (
          <select
            aria-label="Filter by driver"
            value={entityFilter}
            onChange={(e) => {
              setEntityFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
          >
            <option value="All">All drivers</option>
            {dispatchData.drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        )}

        {(tab === 'customer-tx' || tab === 'driver-tx') && (
          <select
            aria-label="Filter by entry type"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
          >
            <option value="All">All types</option>
            <option value="Creditor">Creditor (+)</option>
            <option value="Debtor">Debtor (-)</option>
          </select>
        )}

        <select
          aria-label="Filter by status or source"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs text-[#001036]"
        >
          {tab === 'invoice' && (
            <>
              <option value="All">All statuses</option>
              <option value="Draft">Draft</option>
              <option value="Issued">Issued</option>
              <option value="Paid">Paid</option>
              <option value="Overdue">Overdue</option>
            </>
          )}
          {tab.includes('withdraw') && (
            <>
              <option value="All">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </>
          )}
          {tab === 'customer-tx' && (
            <>
              <option value="All">All sources</option>
              <option value="Payment">Payment</option>
              <option value="Blocked">Blocked</option>
              <option value="Order Fee">Order Fee</option>
              <option value="Refund">Refund</option>
            </>
          )}
          {tab === 'driver-tx' && (
            <>
              <option value="All">All sources</option>
              <option value="Income">Income</option>
              <option value="Commission">Commission</option>
              <option value="Payment">Payment</option>
              <option value="Withdraw">Withdraw</option>
              <option value="Bonus">Bonus</option>
            </>
          )}
        </select>

        {(search || statusFilter !== 'All' || entityFilter !== 'All' || typeFilter !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('All');
              setEntityFilter('All');
              setTypeFilter('All');
              setPage(1);
            }}
            className="h-9 px-2.5 text-xs font-semibold text-[#52658a] hover:text-[#001036] underline underline-offset-2 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Main Table Card */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'invoice' && (
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                  <th className="px-4 py-3 text-start">Code</th>
                  <th className="px-4 py-3 text-start">Customer</th>
                  <th className="px-4 py-3 text-start">Setting Name</th>
                  <th className="px-4 py-3 text-start">Status</th>
                  <th className="px-4 py-3 text-start">Order Period</th>
                  <th className="px-4 py-3 text-start">Due Date</th>
                  <th className="px-4 py-3 text-end">Total Due</th>
                  <th className="px-4 py-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {filteredInvoices.slice(startIdx, endIdx).map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#f8fafd] transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-[#001036] whitespace-nowrap">
                      {inv.code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#001036]">{inv.customerName}</p>
                      <p className="text-[11px] text-[#647494]">{inv.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-[#475569]">{inv.settingName}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${INVOICE_STATUS_STYLES[inv.status]}`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#52658a] whitespace-nowrap">
                      {inv.periodStart} – {inv.periodEnd}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#001036] whitespace-nowrap">
                      {inv.dueDate}
                    </td>
                    <td className="px-4 py-3 text-end font-semibold tabular-nums text-[#001036] whitespace-nowrap">
                      {formatBHD(inv.totalDue)}
                    </td>
                    <td className="px-4 py-3 text-end whitespace-nowrap">
                      {inv.status !== 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => handleMarkInvoicePaid(inv.customerId, inv.id, inv.code)}
                          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#001036] text-[#7bfa00] text-[11px] font-semibold hover:bg-[#0b1f4d] cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          Mark Paid
                        </button>
                      ) : (
                        <span className="text-[11px] text-emerald-700 font-medium">Settled</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredInvoices.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-xs text-[#647494]">
                      No invoices match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {(tab === 'driver-withdraw' || tab === 'customer-withdraw') && (
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                  <th className="px-4 py-3 text-start">Code</th>
                  <th className="px-4 py-3 text-start">{tab === 'driver-withdraw' ? 'Driver' : 'Customer'}</th>
                  <th className="px-4 py-3 text-start">Bank &amp; IBAN</th>
                  <th className="px-4 py-3 text-end">Amount</th>
                  <th className="px-4 py-3 text-end">Fee</th>
                  <th className="px-4 py-3 text-end">Total Debit</th>
                  <th className="px-4 py-3 text-start">Requested</th>
                  <th className="px-4 py-3 text-start">Status</th>
                  <th className="px-4 py-3 text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {(tab === 'driver-withdraw' ? filteredDriverWithdraws : filteredCustomerWithdraws)
                  .slice(startIdx, endIdx)
                  .map((w) => (
                    <tr key={w.id} className="hover:bg-[#f8fafd] transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-[#001036] whitespace-nowrap">
                        {w.code}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#001036] whitespace-nowrap">
                        {w.ownerName}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#001036]">{w.bankName}</p>
                        <p className="font-mono text-[10.5px] text-[#647494]">{w.iban}</p>
                      </td>
                      <td className="px-4 py-3 text-end font-semibold tabular-nums whitespace-nowrap">
                        {formatBHD(w.amount)}
                      </td>
                      <td className="px-4 py-3 text-end tabular-nums text-[#52658a] whitespace-nowrap">
                        {formatBHD(w.fee)}
                      </td>
                      <td className="px-4 py-3 text-end font-bold tabular-nums text-[#001036] whitespace-nowrap">
                        {formatBHD(w.amount + w.fee)}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#52658a] whitespace-nowrap">
                        {w.requestedAt}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${WITHDRAW_STATUS_STYLES[w.status]}`}>
                          {w.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-end whitespace-nowrap">
                        {w.status === 'Pending' ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleApproveWithdraw(w)}
                              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#001036] text-[#7bfa00] text-[11px] font-semibold hover:bg-[#0b1f4d] cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectTarget(w)}
                              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                              Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#647494]">Processed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                {(tab === 'driver-withdraw' ? filteredDriverWithdraws : filteredCustomerWithdraws).length === 0 && (
                  <tr>
                    <td colSpan={9} className="px-4 py-10 text-center text-xs text-[#647494]">
                      No withdrawal requests match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {tab === 'customer-tx' && (
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                  <th className="px-4 py-3 text-start">Amount</th>
                  <th className="px-4 py-3 text-start">Customer</th>
                  <th className="px-4 py-3 text-start">Method</th>
                  <th className="px-4 py-3 text-start">Source</th>
                  <th className="px-4 py-3 text-start">Created At</th>
                  <th className="px-4 py-3 text-start">Type</th>
                  <th className="px-4 py-3 text-start">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {filteredCustomerTxs.slice(startIdx, endIdx).map((tx) => {
                  const cred = tx.type === 'Creditor';
                  return (
                    <tr key={tx.id} className="hover:bg-[#f8fafd] transition-colors">
                      <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 ${cred ? 'text-emerald-700' : 'text-red-700'}`}>
                          {cred ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                          {formatBHD(tx.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#001036]">{tx.customerName}</p>
                        <p className="text-[11px] text-[#647494] tabular-nums">{tx.customerPhone}</p>
                      </td>
                      <td className="px-4 py-3 text-[#475569] whitespace-nowrap">{tx.paymentMethod}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                            tx.source === 'Blocked'
                              ? 'bg-amber-50 text-amber-800'
                              : tx.source === 'Payment' || tx.source === 'Refund'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {tx.source}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#52658a] whitespace-nowrap">{tx.createdAt}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                            cred ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#475569] max-w-xs truncate" title={tx.note}>
                        {tx.note}
                      </td>
                    </tr>
                  );
                })}
                {filteredCustomerTxs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#647494]">
                      No customer transactions match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}

          {tab === 'driver-tx' && (
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                  <th className="px-4 py-3 text-start">Amount</th>
                  <th className="px-4 py-3 text-start">Driver</th>
                  <th className="px-4 py-3 text-end">Commission</th>
                  <th className="px-4 py-3 text-start">Source</th>
                  <th className="px-4 py-3 text-start">Date</th>
                  <th className="px-4 py-3 text-start">Type</th>
                  <th className="px-4 py-3 text-start">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eef2f9]">
                {filteredDriverTxs.slice(startIdx, endIdx).map((tx) => {
                  const cred = tx.type === 'Creditor';
                  return (
                    <tr key={tx.id} className="hover:bg-[#f8fafd] transition-colors">
                      <td className="px-4 py-3 font-semibold tabular-nums whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 ${cred ? 'text-emerald-700' : 'text-red-700'}`}>
                          {cred ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                          {formatBHD(tx.amount)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#001036]">{tx.driverName}</p>
                        <p className="text-[11px] text-[#647494] tabular-nums">{tx.driverPhone}</p>
                      </td>
                      <td className="px-4 py-3 text-end tabular-nums text-[#52658a] whitespace-nowrap">
                        {tx.commission > 0 ? formatBHD(tx.commission) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#eef2f9] text-[#001036]">
                          {tx.source}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#52658a] whitespace-nowrap">{tx.date}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                            cred ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {tx.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#475569] max-w-xs truncate" title={tx.note}>
                        {tx.note}
                      </td>
                    </tr>
                  );
                })}
                {filteredDriverTxs.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#647494]">
                      No driver transactions match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <PaginationBar
          total={activeCount}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      {/* Create Manual Invoice Modal */}
      <AppModal
        open={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        title="Create Manual Invoice"
        description="Issue a custom billing statement directly to a merchant account."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setInvoiceModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="acc-inv-form" className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              <Plus className="w-3.5 h-3.5" />
              Create Invoice
            </button>
          </>
        }
      >
        <form id="acc-inv-form" onSubmit={handleCreateInvoice} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Customer *</span>
              <select
                value={invCustomerId}
                onChange={(e) => setInvCustomerId(e.target.value)}
                required
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Invoice Setting Rule</span>
              <select
                value={invSettingName}
                onChange={(e) => setInvSettingName(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs"
              >
                {financeData.invoiceRules.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Period Start</span>
              <input type="date" value={invPeriodStart} onChange={(e) => setInvPeriodStart(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Period End</span>
              <input type="date" value={invPeriodEnd} onChange={(e) => setInvPeriodEnd(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Due Date</span>
              <input type="date" value={invDueDate} onChange={(e) => setInvDueDate(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Total Due (BHD) *</span>
              <input type="number" step="0.001" min="0.001" value={invTotal} onChange={(e) => setInvTotal(e.target.value)} required className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Initial Status</span>
            <select value={invStatus} onChange={(e) => setInvStatus(e.target.value as CustomerInvoice['status'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
              <option value="Draft">Draft</option>
              <option value="Issued">Issued</option>
              <option value="Overdue">Overdue</option>
            </select>
          </label>
        </form>
      </AppModal>

      {/* New Customer Transaction Modal */}
      <AppModal
        open={custTxModalOpen}
        onClose={() => setCustTxModalOpen(false)}
        title="New Customer Transaction"
        description="Post a credit or debit entry directly to the customer's wallet."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setCustTxModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="acc-ctx-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Post Entry
            </button>
          </>
        }
      >
        <form id="acc-ctx-form" onSubmit={handleAddCustomerTx} className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Customer *</span>
            <select value={txCustId} onChange={(e) => setTxCustId(e.target.value)} required className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {formatBHD(c.balance)}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Source</span>
              <select value={txCustSource} onChange={(e) => setTxCustSource(e.target.value as CustomerTransaction['source'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Payment">Payment (+)</option>
                <option value="Refund">Refund (+)</option>
                <option value="Order Fee">Order Fee (-)</option>
                <option value="Blocked">Blocked (-)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Amount (BHD) *</span>
              <input type="number" step="0.001" min="0.001" value={txCustAmount} onChange={(e) => setTxCustAmount(e.target.value)} required placeholder="25.000" className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Payment Method</span>
            <select value={txCustMethod} onChange={(e) => setTxCustMethod(e.target.value as CustomerTransaction['paymentMethod'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="BenefitPay">BenefitPay</option>
              <option value="Tap Card">Tap Card</option>
              <option value="Wallet">Wallet</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Note</span>
            <input type="text" value={txCustNote} onChange={(e) => setTxCustNote(e.target.value)} placeholder="Reference or reason…" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
        </form>
      </AppModal>

      {/* New Driver Transaction Modal */}
      <AppModal
        open={drvTxModalOpen}
        onClose={() => setDrvTxModalOpen(false)}
        title="New Driver Transaction"
        description="Post a credit or debit adjustment synced to the driver's live balance."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setDrvTxModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">
              Cancel
            </button>
            <button type="submit" form="acc-dtx-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
              Post Entry
            </button>
          </>
        }
      >
        <form id="acc-dtx-form" onSubmit={handleAddDriverTx} className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Driver *</span>
            <select value={txDrvId} onChange={(e) => setTxDrvId(e.target.value)} required className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
              {dispatchData.drivers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} · {formatBHD(d.walletBalance)}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Source</span>
              <select value={txDrvSource} onChange={(e) => setTxDrvSource(e.target.value as DriverTransaction['source'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Payment">Payment (+)</option>
                <option value="Income">Income (+)</option>
                <option value="Bonus">Bonus (+)</option>
                <option value="Commission">Commission (-)</option>
                <option value="Withdraw">Withdraw (-)</option>
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold block mb-1">Amount (BHD) *</span>
              <input type="number" step="0.001" min="0.001" value={txDrvAmount} onChange={(e) => setTxDrvAmount(e.target.value)} required placeholder="10.000" className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </div>
          <label className="block">
            <span className="text-xs font-semibold block mb-1">Note</span>
            <input type="text" value={txDrvNote} onChange={(e) => setTxDrvNote(e.target.value)} placeholder="Settlement ref or bonus detail…" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
        </form>
      </AppModal>

      {/* Import Ledger CSV Modal */}
      <AppModal
        open={importModalRole !== null}
        onClose={() => setImportModalRole(null)}
        title={`Import ${importModalRole ?? ''} Transactions CSV`}
        description="Upload a reconciliation CSV to validate rows before posting."
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setImportModalRole(null)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">
              Cancel
            </button>
            <button
              type="button"
              disabled={!importFileName}
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold disabled:opacity-40 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Validate Import
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <div className="rounded-lg border border-dashed border-[#b7c4dc] bg-[#f8fafd] p-5 text-center">
            <FileSpreadsheet className="w-7 h-7 text-[#52658a] mx-auto mb-2" />
            <p className="text-xs font-semibold text-[#001036]">
              {importFileName ? importFileName : 'Select a .csv file'}
            </p>
            <p className="text-[11px] text-[#647494] mt-0.5">
              Expected columns: name, source, type, amount, note
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportFileChange}
              className="mt-3 text-xs file:me-2 file:px-3 file:py-1.5 file:rounded-md file:border-0 file:bg-[#001036] file:text-[#7bfa00] file:text-xs file:font-semibold file:cursor-pointer"
            />
          </div>
          {importFileName && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
              Parsed <strong>{importPreviewCount}</strong> data row(s) from {importFileName}.
            </p>
          )}
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                `sample-${importModalRole?.toLowerCase() ?? 'ledger'}-import.csv`,
                ['name', 'source', 'type', 'amount', 'note'],
                [['Fit Design', 'Payment', 'Creditor', '50.000', 'Bank transfer sample']],
              )
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#001036] hover:underline cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download sample CSV template
          </button>
        </div>
      </AppModal>

      {/* Reject Withdrawal Confirmation Modal */}
      <AppModal
        open={rejectTarget !== null}
        onClose={() => setRejectTarget(null)}
        title={`Reject Withdrawal ${rejectTarget?.code ?? ''}?`}
        description={
          rejectTarget
            ? `Rejecting ${formatBHD(rejectTarget.amount)} for ${rejectTarget.ownerName} will leave their wallet balance unchanged.`
            : undefined
        }
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setRejectTarget(null)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-medium cursor-pointer">
              Cancel
            </button>
            <button type="button" onClick={handleConfirmReject} className="h-9 px-4 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer">
              Confirm Reject
            </button>
          </>
        }
      >
        <p className="text-xs text-[#475569]">
          This action marks the request as <strong>Rejected</strong> inside the payouts ledger.
        </p>
      </AppModal>
    </div>
  );
}
