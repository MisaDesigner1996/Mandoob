import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  ChevronDown,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from 'lucide-react';
import {
  generateApiSecret,
  loadCustomersStore,
  saveCustomersStore,
  type CustomerAddress,
  type CustomerInvoice,
  type CustomerRecord,
  type CustomerTransaction,
  type CustomerType,
} from '../../data/customerStore';
import { loadFinanceStore } from '../../data/financeStore';
import { downloadCsv } from '../../data/orderLifecycle';
import { BAHRAIN_ZONES, formatBHD } from '../../data/mockOperations';
import type {
  ActiveFilter,
  AppLanguage,
  ColumnDefinition,
  FilterFieldConfig,
} from '../../types';
import { AppModal } from '../AppModal';
import {
  EditColumnsModal,
  FilterBar,
  PageHeader,
  PaginationBar,
} from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface CustomersViewProps {
  language: AppLanguage;
  onBackHome: () => void;
  onOpenOrders?: (customerName?: string) => void;
}

const DEFAULT_COLUMNS: ColumnDefinition[] = [
  { key: 'numericId', label: 'ID', visible: true, locked: true },
  { key: 'name', label: 'Customer', visible: true, locked: true },
  { key: 'type', label: 'Type', visible: true },
  { key: 'phone', label: 'Phone', visible: true },
  { key: 'zone', label: 'Zone', visible: true },
  { key: 'balance', label: 'Balance (BHD)', visible: true },
  { key: 'blockedBalance', label: 'Blocked', visible: true },
  { key: 'invoiceSetting', label: 'Invoice Setting', visible: true },
];

export function CustomersView({
  language,
  onBackHome,
  onOpenOrders,
}: CustomersViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [customers, setCustomers] = useState<CustomerRecord[]>(loadCustomersStore);
  const invoiceRuleNames = useMemo(
    () => [
      'None (Prepaid)',
      ...loadFinanceStore().invoiceRules.map((r) => r.name),
    ],
    [],
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [profileTab, setProfileTab] = useState<'base' | 'wallet' | 'address' | 'invoice' | 'accounting'>('base');

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
  const [columns, setColumns] = useState<ColumnDefinition[]>(DEFAULT_COLUMNS);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Split "+ New" dropdown
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const newMenuRef = useRef<HTMLDivElement>(null);

  // Create modal
  const [createType, setCreateType] = useState<CustomerType | null>(null);
  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('+973 ');
  const [cEmail, setCEmail] = useState('');
  const [cZone, setCZone] = useState('Manama');
  const [cCr, setCCr] = useState('');
  const [cMinBal, setCMinBal] = useState('-500');
  const [cInvSetting, setCInvSetting] = useState('Weekly Net-7');
  const [cBank, setCBank] = useState('BBK');
  const [cIban, setCIban] = useState('BH');

  // Profile modals
  const [showSecret, setShowSecret] = useState(false);
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txSource, setTxSource] = useState<CustomerTransaction['source']>('Payment');
  const [txMethod, setTxMethod] = useState<CustomerTransaction['paymentMethod']>('Wallet');
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');
  const [txInfo, setTxInfo] = useState<CustomerTransaction | null>(null);

  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [aLabel, setALabel] = useState('');
  const [aZone, setAZone] = useState('Manama');
  const [aAddress, setAAddress] = useState('');
  const [aContact, setAContact] = useState('');
  const [aPhone, setAPhone] = useState('+973 ');

  const [invModalOpen, setInvModalOpen] = useState(false);
  const [invStart, setInvStart] = useState('2026/12/15');
  const [invEnd, setInvEnd] = useState('2026/12/23');
  const [invDue, setInvDue] = useState('2026/12/30');
  const [invTotal, setInvTotal] = useState('');

  const [invSettingOpen, setInvSettingOpen] = useState(false);
  const [invSettingDraft, setInvSettingDraft] = useState('Weekly Net-7');
  const [pwOpen, setPwOpen] = useState(false);

  useEffect(() => {
    if (!newMenuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (newMenuRef.current && !newMenuRef.current.contains(e.target as Node)) setNewMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNewMenuOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [newMenuOpen]);

  const commit = (updater: (prev: CustomerRecord[]) => CustomerRecord[]) => {
    setCustomers((prev) => {
      const next = updater(prev);
      saveCustomersStore(next);
      return next;
    });
  };

  const copyText = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    pushToast({ type: 'info', title: `${label} copied` });
  };

  const filterFields: FilterFieldConfig[] = [
    { key: 'name', label: 'Name', type: 'text' },
    {
      key: 'type',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'Business', label: 'Business' },
        { value: 'Individual', label: 'Individual' },
      ],
    },
    { key: 'phone', label: 'Phone', type: 'text' },
    {
      key: 'zone',
      label: 'Zone',
      type: 'select',
      options: BAHRAIN_ZONES.map((z) => ({ value: z.name, label: z.name })),
    },
    { key: 'invoiceSetting', label: 'Invoice setting', type: 'text' },
  ];

  const filtered = useMemo(
    () =>
      customers.filter((c) =>
        activeFilters.every((f) => {
          const val = f.value.toLowerCase();
          if (f.key === 'name') return c.name.toLowerCase().includes(val) || c.numericId.includes(val);
          if (f.key === 'type') return c.type === f.value;
          if (f.key === 'phone') return c.phone.toLowerCase().includes(val);
          if (f.key === 'zone') return c.zone === f.value;
          if (f.key === 'invoiceSetting') return c.invoiceSetting.toLowerCase().includes(val);
          return true;
        }),
      ),
    [customers, activeFilters],
  );

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);
  const visibleColumns = columns.filter((c) => c.visible);
  const activeCustomer = customers.find((c) => c.id === selectedId) ?? null;

  const openCreateModal = (type: CustomerType) => {
    setNewMenuOpen(false);
    setCreateType(type);
    setCName('');
    setCPhone('+973 ');
    setCEmail('');
    setCZone('Manama');
    setCCr('');
    setCMinBal(type === 'Business' ? '-500' : '0');
    setCInvSetting(type === 'Business' ? 'Weekly Net-7' : 'None (Prepaid)');
    setCBank('BBK');
    setCIban('BH');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createType || !cName.trim() || !cPhone.trim()) {
      pushToast({ type: 'error', title: 'Name and phone are required' });
      return;
    }
    const numId = String(Math.floor(676000 + Math.random() * 9000));
    const newRec: CustomerRecord = {
      id: `cust-${Date.now()}`,
      numericId: numId,
      name: cName.trim(),
      type: createType,
      phone: cPhone.trim(),
      email: cEmail.trim() || `${numId}@mandoob.bh`,
      zone: cZone,
      tags: createType === 'Business' ? ['New Merchant'] : ['Individual'],
      balance: 0,
      blockedBalance: 0,
      minimumBalance: Number(cMinBal) || 0,
      invoiceSetting: cInvSetting,
      crNumber: createType === 'Business' ? cCr.trim() || undefined : undefined,
      bankName: createType === 'Business' ? cBank : undefined,
      iban: createType === 'Business' ? cIban.trim() : undefined,
      apiId: createType === 'Business' ? `biz_${numId}_bh` : undefined,
      clientId: createType === 'Business' ? `mdb_cli_${Math.random().toString(36).slice(2, 12)}` : undefined,
      clientSecret: createType === 'Business' ? generateApiSecret() : undefined,
      transactions: [],
      addresses: [],
      invoices: [],
    };
    commit((prev) => [newRec, ...prev]);
    setCreateType(null);
    setSelectedId(newRec.id);
    setProfileTab('base');
    pushToast({
      type: 'success',
      title: `${createType} account created`,
      description: newRec.type === 'Business' ? 'API credentials generated automatically.' : newRec.name,
    });
  };

  const handleAddTx = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;
    const amount = Number(txAmount);
    if (!amount || amount <= 0) {
      pushToast({ type: 'error', title: 'Enter a valid amount in BHD' });
      return;
    }
    const isCreditor = txSource === 'Payment' || txSource === 'Refund';
    const tx: CustomerTransaction = {
      id: `ctx-${Date.now()}`,
      amount,
      paymentMethod: txMethod,
      source: txSource,
      type: isCreditor ? 'Creditor' : 'Debtor',
      createdAt: new Date().toLocaleString('en-CA', { hour12: true }),
      note: txNote.trim() || `${txSource} posted by admin`,
    };
    commit((prev) =>
      prev.map((c) => {
        if (c.id !== activeCustomer.id) return c;
        return {
          ...c,
          balance: Number((c.balance + (isCreditor ? amount : -amount)).toFixed(3)),
          blockedBalance:
            txSource === 'Blocked' ? Number((c.blockedBalance + amount).toFixed(3)) : c.blockedBalance,
          transactions: [tx, ...c.transactions],
        };
      }),
    );
    setTxAmount('');
    setTxNote('');
    setTxModalOpen(false);
    pushToast({ type: 'success', title: `${txSource} recorded (${formatBHD(amount)})` });
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer || !aLabel.trim() || !aAddress.trim()) return;
    const addr: CustomerAddress = {
      id: `addr-${Date.now()}`,
      label: aLabel.trim(),
      zone: aZone,
      address: aAddress.trim(),
      contactName: aContact.trim() || activeCustomer.name,
      contactPhone: aPhone.trim() || activeCustomer.phone,
      isDefault: activeCustomer.addresses.length === 0,
    };
    commit((prev) =>
      prev.map((c) =>
        c.id === activeCustomer.id ? { ...c, addresses: [...c.addresses, addr] } : c,
      ),
    );
    setALabel('');
    setAAddress('');
    setAContact('');
    setAddrModalOpen(false);
    pushToast({ type: 'success', title: 'Address added' });
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCustomer) return;
    const total = Number(invTotal);
    if (!total || total <= 0) {
      pushToast({ type: 'error', title: 'Enter invoice total due' });
      return;
    }
    const inv: CustomerInvoice = {
      id: `inv-${Date.now()}`,
      code: `INV-2026-${String(Math.floor(1000 + Math.random() * 8999))}`,
      settingName: activeCustomer.invoiceSetting,
      status: 'Issued',
      periodStart: invStart,
      periodEnd: invEnd,
      dueDate: invDue,
      totalDue: total,
    };
    commit((prev) =>
      prev.map((c) =>
        c.id === activeCustomer.id ? { ...c, invoices: [inv, ...c.invoices] } : c,
      ),
    );
    setInvTotal('');
    setInvModalOpen(false);
    pushToast({ type: 'success', title: `Invoice ${inv.code} issued` });
  };

  const handleExportCustomersCsv = () => {
    downloadCsv(
      `mandoob-customers-${filtered.length}.csv`,
      ['ID', 'Name', 'Type', 'Phone', 'Email', 'Zone', 'Balance BHD', 'Blocked BHD', 'Invoice Setting'],
      filtered.map((c) => [
        c.numericId,
        c.name,
        c.type,
        c.phone,
        c.email,
        c.zone,
        c.balance.toFixed(3),
        c.blockedBalance.toFixed(3),
        c.invoiceSetting,
      ]),
    );
    pushToast({ type: 'success', title: `Exported ${filtered.length} customers` });
  };

  const handleMarkInvoicePaid = (customerId: string, invoiceId: string, code: string) => {
    commit((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? {
              ...c,
              invoices: c.invoices.map((inv) =>
                inv.id === invoiceId ? { ...inv, status: 'Paid' as const } : inv,
              ),
            }
          : c,
      ),
    );
    pushToast({ type: 'success', title: `Invoice ${code} marked as Paid` });
  };

  // --- CUSTOMER / BUSINESS 5-TAB PROFILE VIEW ---
  if (activeCustomer) {
    const totalPaid = activeCustomer.transactions
      .filter((t) => t.source === 'Payment')
      .reduce((s, t) => s + t.amount, 0);
    const unpaidInvoices = activeCustomer.invoices
      .filter((i) => i.status !== 'Paid')
      .reduce((s, i) => s + i.totalDue, 0);

    return (
      <div className="max-w-[1440px] mx-auto">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#52658a] hover:text-[#001036] mb-3 cursor-pointer"
        >
          <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          Back to Customers
        </button>

        {/* Merchant Header + 3 KPI Balance Boxes */}
        <div className="rounded-xl bg-white border border-[#dce3ef] p-5 mb-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="app-display text-2xl font-bold text-[#001036]">
                  {activeCustomer.name}
                </h1>
                <span className="font-mono text-xs text-[#647494]">{activeCustomer.numericId}</span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                    activeCustomer.type === 'Business'
                      ? 'bg-[#001036] text-[#7bfa00]'
                      : 'bg-[#f4f7fc] text-[#334155]'
                  }`}
                >
                  {activeCustomer.type}
                </span>
              </div>
              <p className="text-xs text-[#52658a] mt-1 tabular-nums">
                {activeCustomer.phone} · {activeCustomer.email} · {activeCustomer.zone}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setPwOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Change password
              </button>
              {onOpenOrders && (
                <button
                  type="button"
                  onClick={() => onOpenOrders(activeCustomer.name)}
                  className="h-9 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
                >
                  Orders
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#e8edf5]">
            <div className="rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-4 py-3">
              <span className="text-[11px] font-medium text-[#52658a] block">Balance</span>
              <span className="app-display text-xl font-bold text-[#001036] tabular-nums">
                {formatBHD(activeCustomer.balance)}
              </span>
            </div>
            <div className="rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-4 py-3">
              <span className="text-[11px] font-medium text-[#52658a] block">Blocked balance</span>
              <span className="app-display text-xl font-bold text-rose-700 tabular-nums">
                {formatBHD(activeCustomer.blockedBalance)}
              </span>
            </div>
            <div className="rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-4 py-3">
              <span className="text-[11px] font-medium text-[#52658a] block">Minimum balance</span>
              <span className="app-display text-xl font-bold text-[#001036] tabular-nums">
                {formatBHD(activeCustomer.minimumBalance)}
              </span>
            </div>
          </div>
        </div>

        {/* 5 Tabs */}
        <div className="flex items-center gap-1 border-b border-[#dce3ef] mb-5 overflow-x-auto">
          {(
            [
              ['base', 'Base Info'],
              ['wallet', 'Wallet'],
              ['address', `Address (${activeCustomer.addresses.length})`],
              ['invoice', `Invoice (${activeCustomer.invoices.length})`],
              ['accounting', 'Accounting'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setProfileTab(id)}
              className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                profileTab === id
                  ? 'border-[#001036] text-[#001036]'
                  : 'border-transparent text-[#647494] hover:text-[#001036]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab: Base Info */}
        {profileTab === 'base' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <section className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3 text-xs">
              <h2 className="app-display text-base font-bold text-[#001036]">Account &amp; Billing Profile</h2>
              <div className="flex justify-between"><span className="text-[#647494]">Customer Name</span><span className="font-semibold text-[#001036]">{activeCustomer.name}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Customer Type</span><span>{activeCustomer.type}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">CR Number</span><span className="font-mono">{activeCustomer.crNumber ?? '—'}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Invoice Setting</span><span className="font-semibold">{activeCustomer.invoiceSetting}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Withdraw Bank</span><span>{activeCustomer.bankName ?? '—'}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">IBAN</span><span className="font-mono text-[11px]">{activeCustomer.iban ?? '—'}</span></div>
              <div className="pt-3 border-t border-[#e8edf5] flex flex-wrap gap-1.5">
                {activeCustomer.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded-md bg-[#f4f7fc] border border-[#dce3ef] text-[11px] font-medium text-[#334155]">
                    {t}
                  </span>
                ))}
              </div>
            </section>

            {/* Business API Credentials */}
            {activeCustomer.type === 'Business' ? (
              <section className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="app-display text-base font-bold text-[#001036]">Merchant API Credentials</h2>
                  <button
                    type="button"
                    onClick={() => {
                      const secret = generateApiSecret();
                      commit((prev) =>
                        prev.map((c) => (c.id === activeCustomer.id ? { ...c, clientSecret: secret } : c)),
                      );
                      setShowSecret(true);
                      pushToast({ type: 'warning', title: 'ClientSecret regenerated', description: 'Update your webhook/POS connector.' });
                    }}
                    className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] text-[11px] font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Regenerate
                  </button>
                </div>

                {[
                  { label: 'ID', value: activeCustomer.apiId ?? '' },
                  { label: 'ClientId', value: activeCustomer.clientId ?? '' },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-3 py-2">
                    <div className="min-w-0">
                      <span className="text-[10.5px] font-semibold text-[#647494] block">{row.label}</span>
                      <span className="font-mono text-xs text-[#001036] truncate block">{row.value}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(row.value, row.label)}
                      className="h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#e9effa] cursor-pointer shrink-0 inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-2 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-3 py-2">
                  <div className="min-w-0">
                    <span className="text-[10.5px] font-semibold text-[#647494] block">ClientSecret</span>
                    <span className="font-mono text-xs text-[#001036] truncate block">
                      {showSecret ? activeCustomer.clientSecret : '••••••••••••••••••••••••'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowSecret((v) => !v)}
                      aria-label={showSecret ? 'Hide secret' : 'Show secret'}
                      className="w-7 h-7 rounded-md border border-[#dce3ef] bg-white flex items-center justify-center text-[#52658a] hover:text-[#001036] cursor-pointer"
                    >
                      {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => copyText(activeCustomer.clientSecret ?? '', 'ClientSecret')}
                      className="h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#e9effa] cursor-pointer inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                  </div>
                </div>
              </section>
            ) : (
              <section className="rounded-xl bg-white border border-[#dce3ef] p-5 flex items-center justify-center text-center text-xs text-[#52658a]">
                API credentials are available for Business merchant accounts.
              </section>
            )}
          </div>
        )}

        {/* Tab: Wallet */}
        {profileTab === 'wallet' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#52658a]">
                Ledger showing wallet top-ups (Creditor) and active order holds (Debtor).
              </p>
              <button
                type="button"
                onClick={() => setTxModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Transaction
              </button>
            </div>
            <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                      <th className="px-4 py-3 text-start">Amount</th>
                      <th className="px-4 py-3 text-start">Payment Method</th>
                      <th className="px-4 py-3 text-start">Source</th>
                      <th className="px-4 py-3 text-start">Created At</th>
                      <th className="px-4 py-3 text-start">Type</th>
                      <th className="px-4 py-3 text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f9]">
                    {activeCustomer.transactions.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-10 text-center text-[#647494]">No wallet transactions yet.</td></tr>
                    ) : (
                      activeCustomer.transactions.map((tx) => (
                        <tr key={tx.id}>
                          <td className="px-4 py-3 font-bold tabular-nums text-[#001036]">
                            {tx.type === 'Creditor' ? '+' : '-'}{formatBHD(tx.amount)}
                          </td>
                          <td className="px-4 py-3 text-[#475569]">{tx.paymentMethod}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${tx.source === 'Payment' ? 'bg-emerald-50 text-emerald-700' : tx.source === 'Blocked' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                              {tx.source}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[#52658a] tabular-nums">{tx.createdAt}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${tx.type === 'Creditor' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                              {tx.type}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-end">
                            <button
                              type="button"
                              onClick={() => setTxInfo(tx)}
                              className="h-7 px-2.5 rounded-md border border-[#dce3ef] text-[11px] font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                            >
                              Info
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Address */}
        {profileTab === 'address' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setAddrModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Address
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeCustomer.addresses.length === 0 ? (
                <div className="md:col-span-2 rounded-xl bg-white border border-[#dce3ef] p-10 text-center text-xs text-[#647494]">
                  No saved addresses yet. Add a default pickup or showroom location.
                </div>
              ) : (
                activeCustomer.addresses.map((addr) => (
                  <div key={addr.id} className="rounded-xl bg-white border border-[#dce3ef] p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#001036] shrink-0" />
                          <p className="text-sm font-bold text-[#001036]">{addr.label}</p>
                        </div>
                        {addr.isDefault && (
                          <span className="px-2 py-0.5 rounded-md bg-[#7bfa00]/40 text-[#001036] text-[10.5px] font-bold">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#475569] mt-1.5">{addr.address} · {addr.zone}</p>
                      <p className="text-xs text-[#647494] mt-1 tabular-nums">{addr.contactName} · {addr.contactPhone}</p>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#eef2f9]">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          onClick={() =>
                            commit((prev) =>
                              prev.map((c) =>
                                c.id === activeCustomer.id
                                  ? { ...c, addresses: c.addresses.map((a) => ({ ...a, isDefault: a.id === addr.id })) }
                                  : c,
                              ),
                            )
                          }
                          className="h-7 px-2.5 rounded-md border border-[#dce3ef] text-[11px] font-semibold text-[#001036] cursor-pointer"
                        >
                          Set default
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          commit((prev) =>
                            prev.map((c) =>
                              c.id === activeCustomer.id
                                ? { ...c, addresses: c.addresses.filter((a) => a.id !== addr.id) }
                                : c,
                            ),
                          )
                        }
                        aria-label="Delete address"
                        className="w-7 h-7 rounded-md border border-red-200 inline-flex items-center justify-center text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab: Invoice */}
        {profileTab === 'invoice' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setInvSettingDraft(activeCustomer.invoiceSetting);
                  setInvSettingOpen(true);
                }}
                className="h-9 px-3.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
              >
                Invoice setting
              </button>
              <button
                type="button"
                onClick={() => setInvModalOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                New Invoice
              </button>
            </div>
            <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                      <th className="px-4 py-3 text-start">Code</th>
                      <th className="px-4 py-3 text-start">Setting Name</th>
                      <th className="px-4 py-3 text-start">Status</th>
                      <th className="px-4 py-3 text-start">Order Period</th>
                      <th className="px-4 py-3 text-start">Due Date</th>
                      <th className="px-4 py-3 text-end">Total Due</th>
                      <th className="px-4 py-3 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f9]">
                    {activeCustomer.invoices.length === 0 ? (
                      <tr><td colSpan={7} className="px-4 py-10 text-center text-[#647494]">No invoices generated yet.</td></tr>
                    ) : (
                      activeCustomer.invoices.map((inv) => (
                        <tr key={inv.id}>
                          <td className="px-4 py-3 font-mono font-bold text-[#001036]">{inv.code}</td>
                          <td className="px-4 py-3 text-[#475569]">{inv.settingName}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${inv.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                              {inv.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[#52658a] tabular-nums">{inv.periodStart} → {inv.periodEnd}</td>
                          <td className="px-4 py-3 text-[#52658a] tabular-nums">{inv.dueDate}</td>
                          <td className="px-4 py-3 text-end font-bold text-[#001036] tabular-nums">{formatBHD(inv.totalDue)}</td>
                          <td className="px-4 py-3 text-end whitespace-nowrap">
                            {inv.status !== 'Paid' ? (
                              <button
                                type="button"
                                onClick={() => handleMarkInvoicePaid(activeCustomer.id, inv.id, inv.code)}
                                className="h-7 px-2.5 rounded-md bg-[#001036] text-[#7bfa00] text-[11px] font-semibold cursor-pointer"
                              >
                                Mark Paid
                              </button>
                            ) : (
                              <span className="text-[11px] text-emerald-700 font-medium">Settled</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Accounting */}
        {profileTab === 'accounting' && (
          <div className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="rounded-lg bg-[#f4f7fc] p-4">
                <span className="text-[#647494] block">Total Paid Deposits</span>
                <span className="app-display text-xl font-bold text-emerald-700 tabular-nums">{formatBHD(totalPaid)}</span>
              </div>
              <div className="rounded-lg bg-[#f4f7fc] p-4">
                <span className="text-[#647494] block">Blocked Holds</span>
                <span className="app-display text-xl font-bold text-rose-700 tabular-nums">{formatBHD(activeCustomer.blockedBalance)}</span>
              </div>
              <div className="rounded-lg bg-[#f4f7fc] p-4">
                <span className="text-[#647494] block">Unpaid Invoices</span>
                <span className="app-display text-xl font-bold text-[#001036] tabular-nums">{formatBHD(unpaidInvoices)}</span>
              </div>
              <div className="rounded-lg bg-[#f4f7fc] p-4">
                <span className="text-[#647494] block">Credit Room Available</span>
                <span className="app-display text-xl font-bold text-[#001036] tabular-nums">
                  {formatBHD(activeCustomer.balance - activeCustomer.minimumBalance)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                downloadCsv(
                  `statement-${activeCustomer.numericId}.csv`,
                  ['Date', 'Source', 'Type', 'Method', 'Amount BHD', 'Note'],
                  activeCustomer.transactions.map((t) => [
                    t.createdAt,
                    t.source,
                    t.type,
                    t.paymentMethod,
                    t.amount.toFixed(3),
                    t.note,
                  ]),
                );
                pushToast({ type: 'success', title: `Statement downloaded for ${activeCustomer.name}` });
              }}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Statement CSV
            </button>
          </div>
        )}

        {/* Modals */}
        <AppModal open={txModalOpen} onClose={() => setTxModalOpen(false)} title="Post Customer Transaction" size="sm"
          footer={<>
            <button type="button" onClick={() => setTxModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
            <button type="submit" form="cust-tx-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Post</button>
          </>}
        >
          <form id="cust-tx-form" onSubmit={handleAddTx} className="space-y-3">
            <label className="block"><span className="text-xs font-semibold block mb-1">Source</span>
              <select value={txSource} onChange={(e) => setTxSource(e.target.value as CustomerTransaction['source'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Payment">Payment (Creditor)</option>
                <option value="Refund">Refund (Creditor)</option>
                <option value="Blocked">Blocked Hold (Debtor)</option>
                <option value="Order Fee">Order Fee (Debtor)</option>
              </select>
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Method</span>
              <select value={txMethod} onChange={(e) => setTxMethod(e.target.value as CustomerTransaction['paymentMethod'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Wallet">Wallet</option>
                <option value="BenefitPay">BenefitPay</option>
                <option value="Tap Card">Tap Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Amount (BHD)</span>
              <input type="number" step="0.001" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Note</span>
              <input type="text" value={txNote} onChange={(e) => setTxNote(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
          </form>
        </AppModal>

        <AppModal open={Boolean(txInfo)} onClose={() => setTxInfo(null)} title="Transaction Details" size="sm"
          footer={<button type="button" onClick={() => setTxInfo(null)} className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Close</button>}
        >
          {txInfo && (
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-[#647494]">Source</span><span className="font-semibold">{txInfo.source}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Type</span><span className="font-semibold">{txInfo.type}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Amount</span><span className="font-bold tabular-nums">{formatBHD(txInfo.amount)}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Method</span><span>{txInfo.paymentMethod}</span></div>
              <div className="flex justify-between"><span className="text-[#647494]">Date</span><span className="tabular-nums">{txInfo.createdAt}</span></div>
              <p className="pt-2 border-t border-[#e8edf5] text-[#475569]">{txInfo.note}</p>
            </div>
          )}
        </AppModal>

        <AppModal open={addrModalOpen} onClose={() => setAddrModalOpen(false)} title="Add Saved Address" size="sm"
          footer={<>
            <button type="button" onClick={() => setAddrModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
            <button type="submit" form="addr-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save</button>
          </>}
        >
          <form id="addr-form" onSubmit={handleAddAddress} className="space-y-3">
            <label className="block"><span className="text-xs font-semibold block mb-1">Label *</span>
              <input value={aLabel} onChange={(e) => setALabel(e.target.value)} required placeholder="Warehouse / Branch" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Zone</span>
              <select value={aZone} onChange={(e) => setAZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                {BAHRAIN_ZONES.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
              </select>
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Address *</span>
              <input value={aAddress} onChange={(e) => setAAddress(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input value={aContact} onChange={(e) => setAContact(e.target.value)} placeholder="Contact name" className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
              <input value={aPhone} onChange={(e) => setAPhone(e.target.value)} placeholder="+973" className="h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </div>
          </form>
        </AppModal>

        <AppModal open={invModalOpen} onClose={() => setInvModalOpen(false)} title="Create Manual Invoice" size="sm"
          footer={<>
            <button type="button" onClick={() => setInvModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
            <button type="submit" form="cust-inv-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Issue Invoice</button>
          </>}
        >
          <form id="cust-inv-form" onSubmit={handleCreateInvoice} className="space-y-3">
            <label className="block"><span className="text-xs font-semibold block mb-1">Period Start</span>
              <input value={invStart} onChange={(e) => setInvStart(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Period End</span>
              <input value={invEnd} onChange={(e) => setInvEnd(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Due Date</span>
              <input value={invDue} onChange={(e) => setInvDue(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Total Due (BHD)</span>
              <input type="number" step="0.001" value={invTotal} onChange={(e) => setInvTotal(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </form>
        </AppModal>

        <AppModal open={invSettingOpen} onClose={() => setInvSettingOpen(false)} title="Update Invoice Setting" size="sm"
          footer={<>
            <button type="button" onClick={() => setInvSettingOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
            <button type="button" onClick={() => {
              commit((prev) => prev.map((c) => (c.id === activeCustomer.id ? { ...c, invoiceSetting: invSettingDraft } : c)));
              setInvSettingOpen(false);
              pushToast({ type: 'success', title: 'Invoice billing rule updated' });
            }} className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save</button>
          </>}
        >
          <select value={invSettingDraft} onChange={(e) => setInvSettingDraft(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] bg-white text-xs">
            {invoiceRuleNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
        </AppModal>

        <AppModal open={pwOpen} onClose={() => setPwOpen(false)} title="Reset Customer Portal Password" size="sm"
          footer={<button type="button" onClick={() => { setPwOpen(false); pushToast({ type: 'success', title: 'Reset link sent', description: activeCustomer.email }); }} className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Send Reset Email</button>}
        >
          <p className="text-xs text-[#475569]">Send a one-time portal password reset email to <strong>{activeCustomer.email}</strong>.</p>
        </AppModal>
      </div>
    );
  }

  // --- CUSTOMERS LIST VIEW ---
  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'العملاء والتجار' : 'Customers'}
        breadcrumb={['Home', 'Operation', 'Customers']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Managing merchant API credentials', 'Enabling invoicing for business accounts']}
        onLearnClick={(t) => pushToast({ type: 'info', title: t })}
        onOpenColumns={() => setColumnsOpen(true)}
        onExport={handleExportCustomersCsv}
        extraActions={
          <div className="relative" ref={newMenuRef}>
            <button
              type="button"
              onClick={() => setNewMenuOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              New
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {newMenuOpen && (
              <div className="absolute end-0 mt-1.5 w-48 rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.22)] p-1.5 z-40">
                <button
                  type="button"
                  onClick={() => openCreateModal('Business')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <Building2 className="w-4 h-4 text-[#52658a]" />
                  Business Merchant
                </button>
                <button
                  type="button"
                  onClick={() => openCreateModal('Individual')}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#52658a]" />
                  Individual Customer
                </button>
              </div>
            )}
          </div>
        }
      />

      <FilterBar
        fields={filterFields}
        activeFilters={activeFilters}
        onApplyFilter={(next) => { setActiveFilters((prev) => [...prev.filter((f) => f.key !== next.key), next]); setPage(1); }}
        onRemoveFilter={(key) => { setActiveFilters((prev) => prev.filter((f) => f.key !== key)); setPage(1); }}
        onClearAll={() => { setActiveFilters([]); setPage(1); }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                {visibleColumns.map((col) => <th key={col.key} className="px-4 py-3 text-start whitespace-nowrap">{col.label}</th>)}
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={visibleColumns.length + 1} className="px-6 py-12 text-center text-sm text-[#52658a]">
                    No customers match your active filters.
                  </td>
                </tr>
              ) : (
                paginated.map((c) => (
                <tr key={c.id} onClick={() => { setSelectedId(c.id); setProfileTab('base'); }} className="hover:bg-[#f4f7fc] transition-colors cursor-pointer">
                  {visibleColumns.map((col) => {
                    switch (col.key) {
                      case 'numericId': return <td key={col.key} className="px-4 py-3 font-mono text-[#52658a] tabular-nums">{c.numericId}</td>;
                      case 'name': return <td key={col.key} className="px-4 py-3 font-bold text-[#001036] whitespace-nowrap">{c.name}</td>;
                      case 'type': return (
                        <td key={col.key} className="px-4 py-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${c.type === 'Business' ? 'bg-[#001036] text-[#7bfa00]' : 'bg-[#f4f7fc] text-[#334155]'}`}>
                            {c.type}
                          </span>
                        </td>
                      );
                      case 'phone': return <td key={col.key} className="px-4 py-3 text-[#475569] tabular-nums whitespace-nowrap">{c.phone}</td>;
                      case 'zone': return <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">{c.zone}</td>;
                      case 'balance': return <td key={col.key} className="px-4 py-3 font-bold text-[#001036] tabular-nums whitespace-nowrap">{formatBHD(c.balance)}</td>;
                      case 'blockedBalance': return <td key={col.key} className="px-4 py-3 text-rose-700 font-semibold tabular-nums whitespace-nowrap">{formatBHD(c.blockedBalance)}</td>;
                      case 'invoiceSetting': return <td key={col.key} className="px-4 py-3 text-[#475569] whitespace-nowrap">{c.invoiceSetting}</td>;
                      default: return <td key={col.key} className="px-4 py-3">—</td>;
                    }
                  })}
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSelectedId(c.id); setProfileTab('base'); }}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white text-[11px] font-semibold text-[#001036] hover:bg-[#001036] hover:text-[#7bfa00] cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      Open
                    </button>
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar total={filtered.length} page={page} pageSize={pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
      </div>

      <EditColumnsModal open={columnsOpen} onClose={() => setColumnsOpen(false)} columns={columns} onSave={setColumns} />

      {/* Create Business / Individual Modal */}
      <AppModal
        open={Boolean(createType)}
        onClose={() => setCreateType(null)}
        title={`Create ${createType ?? ''} Account`}
        description={createType === 'Business' ? 'Auto-generates copyable API ID, ClientId, and ClientSecret.' : 'Register a new individual delivery customer.'}
        size="md"
        footer={<>
          <button type="button" onClick={() => setCreateType(null)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
          <button type="submit" form="create-cust-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Create</button>
        </>}
      >
        <form id="create-cust-form" onSubmit={handleCreateSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block sm:col-span-2"><span className="text-xs font-semibold block mb-1">{createType === 'Business' ? 'Business Name *' : 'Full Name *'}</span>
            <input value={cName} onChange={(e) => setCName(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Phone *</span>
            <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Email</span>
            <input type="email" value={cEmail} onChange={(e) => setCEmail(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Primary Zone</span>
            <select value={cZone} onChange={(e) => setCZone(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
              {BAHRAIN_ZONES.map((z) => <option key={z.id} value={z.name}>{z.name}</option>)}
            </select>
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Min Balance (BHD)</span>
            <input type="number" value={cMinBal} onChange={(e) => setCMinBal(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
          </label>
          {createType === 'Business' && (
            <>
              <label className="block"><span className="text-xs font-semibold block mb-1">CR Number</span>
                <input value={cCr} onChange={(e) => setCCr(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
              </label>
              <label className="block"><span className="text-xs font-semibold block mb-1">Invoice Setting</span>
                <select value={cInvSetting} onChange={(e) => setCInvSetting(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                  {invoiceRuleNames.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </label>
              <label className="block"><span className="text-xs font-semibold block mb-1">Bank Name</span>
                <input value={cBank} onChange={(e) => setCBank(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
              </label>
              <label className="block"><span className="text-xs font-semibold block mb-1">IBAN</span>
                <input value={cIban} onChange={(e) => setCIban(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono" />
              </label>
            </>
          )}
        </form>
      </AppModal>
    </div>
  );
}
