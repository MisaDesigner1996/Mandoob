import { useState } from 'react';
import { Edit2, Save, Trash2 } from 'lucide-react';
import { loadCustomersStore } from '../../data/customerStore';
import {
  loadFinanceStore,
  saveFinanceStore,
  type InvoiceCycleRule,
  type PromoCode,
} from '../../data/financeStore';
import { formatBHD } from '../../data/mockOperations';
import type { AppLanguage } from '../../types';
import { AppModal } from '../AppModal';
import { PageHeader } from '../DataPrimitives';
import { useToast } from '../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

export function InvoiceSettingsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadFinanceStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<InvoiceCycleRule | null>(null);
  const [name, setName] = useState('');
  const [cycle, setCycle] = useState<InvoiceCycleRule['cycle']>('Weekly');
  const [dueDays, setDueDays] = useState('7');
  const [vatPercent, setVatPercent] = useState('10');
  const [autoIssue, setAutoIssue] = useState(true);

  const commit = (next: typeof store) => {
    setStore(next);
    saveFinanceStore(next);
  };

  const openEdit = (rule: InvoiceCycleRule | null) => {
    setEditing(rule);
    setName(rule?.name ?? '');
    setCycle(rule?.cycle ?? 'Weekly');
    setDueDays(String(rule?.dueDays ?? 7));
    setVatPercent(String(rule?.vatPercent ?? 10));
    setAutoIssue(rule?.autoIssue ?? true);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: InvoiceCycleRule = {
      id: editing?.id ?? `ir-${Date.now()}`,
      name: name.trim(),
      cycle,
      dueDays: Number(dueDays) || 7,
      vatPercent: Number(vatPercent) || 0,
      autoIssue,
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      invoiceRules: editing
        ? store.invoiceRules.map((r) => (r.id === editing.id ? rec : r))
        : [...store.invoiceRules, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Billing rule updated' : 'Billing rule created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'إعدادات الفواتير' : 'Invoice Settings'}
        breadcrumb={['Home', 'Settings', 'Invoicing & Finance', 'Invoice Settings']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'جديد' : 'New', onClick: () => openEdit(null) }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {store.invoiceRules.map((rule) => (
          <div key={rule.id} className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="app-display text-base font-bold text-[#001036]">{rule.name}</h2>
                <p className="text-xs text-[#52658a]">{rule.cycle} cycle · Net-{rule.dueDays} due</p>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={rule.active}
                  onChange={() =>
                    commit({
                      ...store,
                      invoiceRules: store.invoiceRules.map((r) =>
                        r.id === rule.id ? { ...r, active: !r.active } : r,
                      ),
                    })
                  }
                  className="w-4 h-4 accent-[#001036]"
                />
                {rule.active ? 'Active' : 'Off'}
              </label>
            </div>
            <div className="pt-3 border-t border-[#eef2f9] flex items-center justify-between text-xs text-[#475569] tabular-nums">
              <span>VAT: <strong>{rule.vatPercent}%</strong> · Auto-issue: <strong>{rule.autoIssue ? 'Yes' : 'Manual'}</strong></span>
              <div className="inline-flex gap-1.5">
                <button type="button" onClick={() => openEdit(rule)} aria-label="Edit rule" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const usedBy = loadCustomersStore().filter((c) => c.invoiceSetting === rule.name).length;
                    if (usedBy > 0) {
                      pushToast({
                        type: 'warning',
                        title: 'Cannot delete rule in use',
                        description: `${usedBy} customer(s) are assigned to ${rule.name}.`,
                      });
                      return;
                    }
                    commit({ ...store, invoiceRules: store.invoiceRules.filter((r) => r.id !== rule.id) });
                    pushToast({ type: 'info', title: `${rule.name} deleted` });
                  }}
                  aria-label="Delete rule"
                  className="w-7 h-7 rounded-md border border-red-200 inline-flex items-center justify-center text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Invoice Rule' : 'New Invoice Rule'} size="sm"
        footer={<>
          <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
          <button type="submit" form="ir-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save</button>
        </>}
      >
        <form id="ir-form" onSubmit={handleSave} className="space-y-3">
          <label className="block"><span className="text-xs font-semibold block mb-1">Rule Name *</span>
            <input value={name} onChange={(e) => setName(e.target.value)} required className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="block"><span className="text-xs font-semibold block mb-1">Cycle</span>
              <select value={cycle} onChange={(e) => setCycle(e.target.value as InvoiceCycleRule['cycle'])} className="w-full h-9 px-2 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Weekly">Weekly</option>
                <option value="Bi-Weekly">Bi-Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Due Days</span>
              <input type="number" value={dueDays} onChange={(e) => setDueDays(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">VAT %</span>
              <input type="number" value={vatPercent} onChange={(e) => setVatPercent(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={autoIssue} onChange={(e) => setAutoIssue(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
            Auto-issue invoices at cycle close
          </label>
        </form>
      </AppModal>
    </div>
  );
}

export function PromotionsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadFinanceStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<PromoCode['discountType']>('Percent');
  const [value, setValue] = useState('10');
  const [maxDiscount, setMaxDiscount] = useState('3');
  const [firstN, setFirstN] = useState('1');
  const [validUntil, setValidUntil] = useState('2027-06-30');

  const commit = (next: typeof store) => {
    setStore(next);
    saveFinanceStore(next);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    const promo: PromoCode = {
      id: `pr-${Date.now()}`,
      code: code.trim().toUpperCase(),
      discountType,
      value: Number(value) || 0,
      maxDiscount: Number(maxDiscount) || 0,
      firstNOrders: Number(firstN) || 1,
      validUntil,
      usedCount: 0,
      active: true,
    };
    commit({ ...store, promotions: [promo, ...store.promotions] });
    setCode('');
    setModalOpen(false);
    pushToast({ type: 'success', title: `Promo code ${promo.code} created` });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'العروض والخصومات' : 'Promotions'}
        breadcrumb={['Home', 'Settings', 'Invoicing & Finance', 'Promotions']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'رمز جديد' : 'New', onClick: () => setModalOpen(true) }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Code</th>
                <th className="px-4 py-3 text-start">Discount</th>
                <th className="px-4 py-3 text-start">Max Cap</th>
                <th className="px-4 py-3 text-start">Eligibility</th>
                <th className="px-4 py-3 text-start">Valid Until</th>
                <th className="px-4 py-3 text-start">Used</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.promotions.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-mono font-bold text-[#001036]">{p.code}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {p.discountType === 'Percent' ? `${p.value}%` : formatBHD(p.value)}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatBHD(p.maxDiscount)}</td>
                  <td className="px-4 py-3 text-[#475569]">First {p.firstNOrders} order(s)</td>
                  <td className="px-4 py-3 tabular-nums text-[#52658a]">{p.validUntil}</td>
                  <td className="px-4 py-3 tabular-nums font-semibold">{p.usedCount}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        commit({
                          ...store,
                          promotions: store.promotions.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x)),
                        })
                      }
                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold cursor-pointer ${
                        p.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {p.active ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => commit({ ...store, promotions: store.promotions.filter((x) => x.id !== p.id) })}
                      aria-label={`Delete ${p.code}`}
                      className="w-7 h-7 rounded-md border border-red-200 inline-flex items-center justify-center text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Promotion Code" size="sm"
        footer={<>
          <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs cursor-pointer">Cancel</button>
          <button type="submit" form="promo-form" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Create</button>
        </>}
      >
        <form id="promo-form" onSubmit={handleAdd} className="space-y-3">
          <label className="block"><span className="text-xs font-semibold block mb-1">Promo Code *</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="SAVE15" className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs font-mono uppercase" />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block"><span className="text-xs font-semibold block mb-1">Type</span>
              <select value={discountType} onChange={(e) => setDiscountType(e.target.value as PromoCode['discountType'])} className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-xs">
                <option value="Percent">Percent (%)</option>
                <option value="Fixed BHD">Fixed BHD</option>
              </select>
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Value</span>
              <input type="number" step="0.1" value={value} onChange={(e) => setValue(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">Max Cap (BHD)</span>
              <input type="number" step="0.1" value={maxDiscount} onChange={(e) => setMaxDiscount(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
            <label className="block"><span className="text-xs font-semibold block mb-1">First N Orders</span>
              <input type="number" value={firstN} onChange={(e) => setFirstN(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs tabular-nums" />
            </label>
          </div>
          <label className="block"><span className="text-xs font-semibold block mb-1">Valid Until</span>
            <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs" />
          </label>
        </form>
      </AppModal>
    </div>
  );
}

export function CustomerWithdrawSettingView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadFinanceStore);
  const [draft, setDraft] = useState(store.customerWithdrawRules);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const next = { ...store, customerWithdrawRules: draft };
    setStore(next);
    saveFinanceStore(next);
    pushToast({ type: 'success', title: 'Customer withdrawal rules saved' });
  };

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title={isAr ? 'سياسات سحب العملاء' : 'Customer Withdraw'}
        breadcrumb={['Home', 'Settings', 'Invoicing & Finance', 'Customer Withdraw']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
      />

      <form onSubmit={handleSave} className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block"><span className="text-xs font-semibold block mb-1">Flat Fee (BHD)</span>
            <input type="number" step="0.05" value={draft.flatFee} onChange={(e) => setDraft({ ...draft, flatFee: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Percentage Fee (%)</span>
            <input type="number" step="0.1" value={draft.percentFee} onChange={(e) => setDraft({ ...draft, percentFee: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Minimum Withdrawal (BHD)</span>
            <input type="number" step="1" value={draft.minAmount} onChange={(e) => setDraft({ ...draft, minAmount: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Maximum Withdrawal (BHD)</span>
            <input type="number" step="10" value={draft.maxAmount} onChange={(e) => setDraft({ ...draft, maxAmount: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Auto-Approve Under (BHD)</span>
            <input type="number" step="5" value={draft.autoApproveUnder} onChange={(e) => setDraft({ ...draft, autoApproveUnder: Number(e.target.value) })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm tabular-nums" />
          </label>
          <label className="block"><span className="text-xs font-semibold block mb-1">Settlement SLA</span>
            <input type="text" value={draft.settlementSla} onChange={(e) => setDraft({ ...draft, settlementSla: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[#cfd8e8] text-sm" />
          </label>
        </div>

        <div className="pt-4 border-t border-[#e8edf5] flex justify-end">
          <button type="submit" className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">
            <Save className="w-4 h-4" />
            Save Policy
          </button>
        </div>
      </form>
    </div>
  );
}
