import { useState } from 'react';
import { Edit2, Save, Trash2 } from 'lucide-react';
import {
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
  type CustomFieldConfig,
  type LanguageStringItem,
  type PlatformTag,
} from '../../../data/platformSettingsStore';
import { MANDOOB_LOGO } from '../../../navConfig';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. APPS CUSTOMIZATION VIEW
 * ========================================================================= */
export function AppsCustomizationView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const cfg = store.appsConfig;

  const update = <K extends keyof typeof cfg>(key: K, val: (typeof cfg)[K]) => {
    setStore((prev) => ({ ...prev, appsConfig: { ...prev.appsConfig, [key]: val } }));
  };

  return (
    <div className="max-w-[1000px] mx-auto">
      <PageHeader
        title={isAr ? 'تخصيص التطبيقات' : 'Apps'}
        breadcrumb={['Home', 'Settings', 'Customization', 'Apps']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{
          label: 'Save Changes',
          onClick: () => {
            savePlatformSettingsStore(store);
            pushToast({ type: 'success', title: 'App settings saved' });
          },
        }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Customer signup mode</span>
            <select value={cfg.customerSignupMode} onChange={(e) => update('customerSignupMode', e.target.value as typeof cfg.customerSignupMode)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Open">Open</option>
              <option value="OTP Verified">OTP Verified</option>
              <option value="Admin Approval">Admin Approval</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Driver signup mode</span>
            <select value={cfg.driverSignupMode} onChange={(e) => update('driverSignupMode', e.target.value as typeof cfg.driverSignupMode)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Self-Registration (Review)">Self-Registration (Review)</option>
              <option value="Invite Only">Invite Only</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Max drop-offs per multi-stop order</span>
            <input type="number" min={1} max={50} value={cfg.maxDropoffsPerOrder} onChange={(e) => update('maxDropoffsPerOrder', Math.max(1, Number(e.target.value) || 10))} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums" />
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Min Customer App</span>
              <input type="text" value={cfg.minCustomerAppVersion} onChange={(e) => update('minCustomerAppVersion', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Min Driver App</span>
              <input type="text" value={cfg.minDriverAppVersion} onChange={(e) => update('minDriverAppVersion', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
          </div>
        </div>

        <div className="pt-3 border-t border-[#eef2f9] space-y-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">Social Login Providers</p>
          <div className="flex flex-wrap gap-3">
            {([
              ['google', 'Google Sign-In'],
              ['apple', 'Sign in with Apple'],
              ['facebook', 'Facebook Login'],
            ] as const).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2 rounded-lg border border-[#dce3ef] px-3 py-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.socialLogins[key]}
                  onChange={(e) => update('socialLogins', { ...cfg.socialLogins, [key]: e.target.checked })}
                  className="w-4 h-4 accent-[#001036]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-[#eef2f9] grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex items-center gap-2 rounded-lg border border-[#dce3ef] p-3 text-xs cursor-pointer">
            <input type="checkbox" checked={cfg.allowGuestTracking} onChange={(e) => update('allowGuestTracking', e.target.checked)} className="w-4 h-4 accent-[#001036]" />
            Allow guest tracking links
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-[#dce3ef] p-3 text-xs cursor-pointer">
            <input type="checkbox" checked={cfg.requireEmailOnSignup} onChange={(e) => update('requireEmailOnSignup', e.target.checked)} className="w-4 h-4 accent-[#001036]" />
            Require email on signup
          </label>
          <label className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/60 p-3 text-xs font-semibold text-amber-900 cursor-pointer">
            <input type="checkbox" checked={cfg.maintenanceMode} onChange={(e) => update('maintenanceMode', e.target.checked)} className="w-4 h-4 accent-amber-700" />
            Maintenance mode
          </label>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 2. LANGUAGES & RTL STRINGS VIEW
 * ========================================================================= */
export function LanguagesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [editing, setEditing] = useState<LanguageStringItem | null>(null);
  const [en, setEn] = useState('');
  const [ar, setAr] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const next = {
      ...store,
      languageStrings: store.languageStrings.map((s) =>
        s.id === editing.id ? { ...s, en: en.trim(), ar: ar.trim() } : s,
      ),
    };
    setStore(next);
    savePlatformSettingsStore(next);
    setEditing(null);
    pushToast({ type: 'success', title: 'Translation updated' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'اللغات والترجمة' : 'Languages'}
        breadcrumb={['Home', 'Settings', 'Customization', 'Languages']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Key</th>
                <th className="px-4 py-3 text-start">Section</th>
                <th className="px-4 py-3 text-start">English (LTR)</th>
                <th className="px-4 py-3 text-start">Arabic (RTL)</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.languageStrings.map((item) => (
                <tr key={item.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 font-mono text-[11px] font-semibold text-[#001036]">{item.key}</td>
                  <td className="px-4 py-3 text-[#52658a]">{item.section}</td>
                  <td className="px-4 py-3 text-[#001036]">{item.en}</td>
                  <td className="px-4 py-3 text-[#001036]" dir="rtl">{item.ar}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(item);
                        setEn(item.en);
                        setAr(item.ar);
                      }}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-[11px] font-semibold cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal open={Boolean(editing)} onClose={() => setEditing(null)} title={`Edit String — ${editing?.key ?? ''}`} size="md">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">English (LTR)</span>
            <input type="text" required value={en} onChange={(e) => setEn(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Arabic (RTL)</span>
            <input type="text" required dir="rtl" value={ar} onChange={(e) => setAr(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. BRANDING VIEW
 * ========================================================================= */
export function BrandingView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const b = store.branding;

  const update = <K extends keyof typeof b>(key: K, val: (typeof b)[K]) => {
    setStore((prev) => ({ ...prev, branding: { ...prev.branding, [key]: val } }));
  };

  return (
    <div className="max-w-[1100px] mx-auto">
      <PageHeader
        title={isAr ? 'الهوية البصرية' : 'Branding'}
        breadcrumb={['Home', 'Settings', 'Customization', 'Branding']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{
          label: 'Save Branding',
          onClick: () => {
            savePlatformSettingsStore(store);
            pushToast({ type: 'success', title: 'Brand tokens saved' });
          },
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {([
              ['primaryColor', 'Primary Navy'],
              ['accentColor', 'Electric Accent'],
              ['canvasColor', 'App Canvas'],
            ] as const).map(([key, label]) => (
              <label key={key} className="block">
                <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">{label}</span>
                <div className="flex items-center gap-2 rounded-lg border border-[#dce3ef] px-2 h-9">
                  <input type="color" value={b[key]} onChange={(e) => update(key, e.target.value)} className="w-6 h-6 rounded border-0 cursor-pointer" />
                  <span className="font-mono text-[11px] uppercase">{b[key]}</span>
                </div>
              </label>
            ))}
          </div>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">App display title</span>
            <input type="text" value={b.appTitle} onChange={(e) => update('appTitle', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tagline (English)</span>
            <input type="text" value={b.taglineEn} onChange={(e) => update('taglineEn', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tagline (Arabic)</span>
            <input type="text" dir="rtl" value={b.taglineAr} onChange={(e) => update('taglineAr', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Email footer</span>
            <input type="text" value={b.emailFooter} onChange={(e) => update('emailFooter', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[#dce3ef] p-6 flex flex-col justify-between" style={{ backgroundColor: b.canvasColor }}>
          <div className="rounded-xl p-5 shadow-md space-y-4" style={{ backgroundColor: b.primaryColor }}>
            <div className="bg-white rounded-lg p-2.5 inline-flex">
              <img src={MANDOOB_LOGO} alt="Mandoob" className="h-7 w-auto object-contain" />
            </div>
            <div>
              <p className="text-base font-bold text-white">{b.appTitle}</p>
              <p className="text-xs text-white/75 mt-1">{b.taglineEn}</p>
            </div>
            <span
              className="inline-flex h-9 px-4 rounded-lg text-xs font-bold items-center"
              style={{ backgroundColor: b.accentColor, color: b.primaryColor }}
            >
              Sample Primary Action
            </span>
          </div>
          <p className="text-[10.5px] text-[#52658a] text-center mt-4">{b.emailFooter}</p>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
 * 4. TAGS VIEW
 * ========================================================================= */
const TAG_SWATCHES = ['#001036', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

export function TagsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [entityFilter, setEntityFilter] = useState<'All' | PlatformTag['entity']>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PlatformTag | null>(null);
  const [name, setName] = useState('');
  const [entity, setEntity] = useState<PlatformTag['entity']>('Order');
  const [color, setColor] = useState('#001036');
  const [description, setDescription] = useState('');

  const commit = (next: typeof store) => {
    setStore(next);
    savePlatformSettingsStore(next);
  };

  const filtered = store.tags.filter((t) => entityFilter === 'All' || t.entity === entityFilter);

  const openEdit = (t: PlatformTag | null) => {
    setEditing(t);
    setName(t?.name ?? '');
    setEntity(t?.entity ?? 'Order');
    setColor(t?.color ?? '#001036');
    setDescription(t?.description ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const rec: PlatformTag = {
      id: editing?.id ?? `tag-${Date.now()}`,
      name: name.trim(),
      entity,
      color,
      description: description.trim(),
    };
    commit({
      ...store,
      tags: editing ? store.tags.map((t) => (t.id === editing.id ? rec : t)) : [...store.tags, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Tag updated' : 'Tag created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'الوسوم' : 'Tags'}
        breadcrumb={['Home', 'Settings', 'Data Management', 'Tags']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'وسم جديد' : 'New Tag', onClick: () => openEdit(null) }}
      />

      <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5 mb-4">
        {(['All', 'Customer', 'Driver', 'Order'] as const).map((ent) => (
          <button key={ent} type="button" onClick={() => setEntityFilter(ent)} className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${entityFilter === ent ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'}`}>
            {ent}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-white border border-dashed border-[#cfd8e8] p-8 text-center">
          <p className="text-sm font-semibold text-[#001036]">
            {isAr ? 'لا توجد وسوم مطابقة' : 'No tags found'}
          </p>
          <p className="text-xs text-[#647494] mt-1">
            {isAr
              ? 'جرّب تغيير الفلتر أو أنشئ وسماً جديداً.'
              : 'Try another filter or create a new tag.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((t) => (
            <div key={t.id} className="rounded-xl bg-white border border-[#dce3ef] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#001036]">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }} />
                  {t.name}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#f4f7fc] text-[10.5px] font-semibold text-[#52658a]">{t.entity}</span>
              </div>
              <p className="text-xs text-[#647494]">{t.description || 'Used for filtering and routing rules'}</p>
              <div className="pt-2 border-t border-[#eef2f9] flex justify-end gap-1.5">
                <button type="button" onClick={() => openEdit(t)} aria-label="Edit tag" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => { commit({ ...store, tags: store.tags.filter((x) => x.id !== t.id) }); pushToast({ type: 'info', title: 'Tag removed' }); }} aria-label="Delete tag" className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Tag' : 'Create Tag'} size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Tag name *</span>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Applies to</span>
            <select value={entity} onChange={(e) => setEntity(e.target.value as PlatformTag['entity'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Order">Order</option>
              <option value="Customer">Customer</option>
              <option value="Driver">Driver</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Description</span>
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="flex gap-2">
            {TAG_SWATCHES.map((s) => (
              <button key={s} type="button" onClick={() => setColor(s)} className={`w-6 h-6 rounded-full cursor-pointer border-2 ${color === s ? 'border-[#7bfa00] ring-2 ring-[#001036]' : 'border-white shadow-xs'}`} style={{ backgroundColor: s }} />
            ))}
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer inline-flex items-center gap-1"><Save className="w-3.5 h-3.5" />Save Tag</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 5. CUSTOM FIELDS VIEW
 * ========================================================================= */
export function CustomFieldsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomFieldConfig | null>(null);
  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [entity, setEntity] = useState<CustomFieldConfig['entity']>('Order');
  const [fieldType, setFieldType] = useState<CustomFieldConfig['fieldType']>('Text');
  const [options, setOptions] = useState('');
  const [required, setRequired] = useState(false);

  const commit = (next: typeof store) => {
    setStore(next);
    savePlatformSettingsStore(next);
  };

  const openEdit = (cf: CustomFieldConfig | null) => {
    setEditing(cf);
    setName(cf?.name ?? '');
    setKey(cf?.key ?? '');
    setEntity(cf?.entity ?? 'Order');
    setFieldType(cf?.fieldType ?? 'Text');
    setOptions(cf?.options ?? '');
    setRequired(cf?.required ?? false);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const safeKey =
      (key.trim() || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_')).replace(/^_|_$/g, '') ||
      `field_${Date.now().toString(36)}`;
    const rec: CustomFieldConfig = {
      id: editing?.id ?? `cf-${Date.now()}`,
      name: name.trim(),
      key: safeKey,
      entity,
      fieldType,
      required,
      options: fieldType === 'Select' ? options.trim() : '',
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      customFields: editing
        ? store.customFields.map((c) => (c.id === editing.id ? rec : c))
        : [...store.customFields, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Custom field updated' : 'Custom field added' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'الحقول المخصصة' : 'Custom Fields'}
        breadcrumb={['Home', 'Settings', 'Data Management', 'Custom Fields']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'حقل جديد' : 'Add Field', onClick: () => openEdit(null) }}
      />

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Field Label</th>
                <th className="px-4 py-3 text-start">JSON Key</th>
                <th className="px-4 py-3 text-start">Entity</th>
                <th className="px-4 py-3 text-start">Type</th>
                <th className="px-4 py-3 text-start">Required</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-end">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {store.customFields.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#647494]">
                    {isAr
                      ? 'لا توجد حقول مخصصة بعد. أضف أول حقل لتوسيع بيانات الطلبات أو العملاء.'
                      : 'No custom fields configured yet. Add a field to extend Order, Customer, or Driver records.'}
                  </td>
                </tr>
              ) : store.customFields.map((cf) => (
                <tr key={cf.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 font-semibold text-[#001036]">
                    {cf.name}
                    {cf.options && <span className="block text-[10.5px] font-normal text-[#647494]">{cf.options}</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#52658a]">{cf.key}</td>
                  <td className="px-4 py-3">{cf.entity}</td>
                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded bg-[#eef3fb] text-[#001036] text-[10.5px] font-semibold">{cf.fieldType}</span></td>
                  <td className="px-4 py-3">{cf.required ? 'Yes' : 'Optional'}</td>
                  <td className="px-4 py-3">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input type="checkbox" checked={cf.active} onChange={() => commit({ ...store, customFields: store.customFields.map((x) => x.id === cf.id ? { ...x, active: !x.active } : x) })} className="w-3.5 h-3.5 accent-[#001036]" />
                      {cf.active ? 'On' : 'Off'}
                    </label>
                  </td>
                  <td className="px-4 py-3 text-end whitespace-nowrap">
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(cf)} aria-label="Edit field" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => { commit({ ...store, customFields: store.customFields.filter((x) => x.id !== cf.id) }); pushToast({ type: 'info', title: 'Custom field deleted' }); }} aria-label="Delete field" className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Custom Field' : 'Add Custom Field'} size="md">
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Field label *</span>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">JSON key</span>
              <input type="text" value={key} onChange={(e) => setKey(e.target.value)} placeholder="auto_generated" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Entity</span>
              <select value={entity} onChange={(e) => setEntity(e.target.value as CustomFieldConfig['entity'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Order">Order</option>
                <option value="Customer">Customer</option>
                <option value="Driver">Driver</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Data type</span>
              <select value={fieldType} onChange={(e) => setFieldType(e.target.value as CustomFieldConfig['fieldType'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Text">Text</option>
                <option value="Number">Number</option>
                <option value="Select">Select (choices)</option>
                <option value="Boolean">Boolean (toggle)</option>
                <option value="JSON">JSON object</option>
              </select>
            </label>
          </div>
          {fieldType === 'Select' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Choices (comma-separated)</span>
              <input type="text" value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Small, Medium, Large" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          )}
          <label className="inline-flex items-center gap-2 text-xs text-[#001036] cursor-pointer">
            <input type="checkbox" checked={required} onChange={(e) => setRequired(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
            Required field on creation
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Field</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
