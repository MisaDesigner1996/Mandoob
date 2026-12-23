import { useState } from 'react';
import { Copy, Plus, Save, Trash2 } from 'lucide-react';
import { loadFleetStore } from '../../../data/fleetStore';
import { loadOperationSetupStore } from '../../../data/operationSetupStore';
import {
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
} from '../../../data/platformSettingsStore';
import type { AppLanguage } from '../../../types';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. COMPANY PROFILE VIEW
 * ========================================================================= */
export function CompanyProfileView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const cp = store.companyProfile;

  const update = <K extends keyof typeof cp>(key: K, val: string) => {
    setStore((prev) => ({
      ...prev,
      companyProfile: { ...prev.companyProfile, [key]: val },
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    savePlatformSettingsStore(store);
    pushToast({ type: 'success', title: 'Company profile saved' });
  };

  return (
    <div className="max-w-[1100px] mx-auto">
      <PageHeader
        title={isAr ? 'ملف الشركة' : 'Company profile'}
        breadcrumb={['Home', 'Settings', 'General', 'Company profile']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
      />

      <form onSubmit={handleSave} className="rounded-xl bg-white border border-[#dce3ef] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Brand name *</span>
            <input type="text" required value={cp.brandName} onChange={(e) => update('brandName', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Legal entity name *</span>
            <input type="text" required value={cp.legalName} onChange={(e) => update('legalName', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">CR number</span>
            <input type="text" value={cp.crNumber} onChange={(e) => update('crNumber', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">VAT registration #</span>
            <input type="text" value={cp.vatNumber} onChange={(e) => update('vatNumber', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Website URL</span>
            <input type="url" value={cp.website} onChange={(e) => update('website', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Privacy policy URL</span>
            <input type="url" value={cp.privacyUrl} onChange={(e) => update('privacyUrl', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Terms of service URL</span>
            <input type="url" value={cp.termsUrl} onChange={(e) => update('termsUrl', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Registered address</span>
            <input type="text" value={cp.address} onChange={(e) => update('address', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-[#eef2f9]">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">About Us (English)</span>
            <textarea rows={3} value={cp.aboutEn} onChange={(e) => update('aboutEn', e.target.value)} className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">About Us (Arabic)</span>
            <textarea rows={3} dir="rtl" value={cp.aboutAr} onChange={(e) => update('aboutAr', e.target.value)} className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
          </label>
        </div>

        <div className="flex justify-end">
          <button type="submit" className="h-9 px-5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
}

/* =========================================================================
 * 2. PROJECT SETTINGS VIEW (Faithful to captured reference screenshot)
 * ========================================================================= */
function formatPreviewDate(fmt: string): string {
  if (fmt === 'dd/MM/yyyy') return '23/12/2026';
  if (fmt === 'MM/dd/yyyy') return '12/23/2026';
  return '2026/12/23';
}

export function ProjectSettingsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadPlatformSettingsStore);
  const workingTypes = loadFleetStore().workingTypes;
  const zones = loadOperationSetupStore().zones;
  const ps = store.projectSettings;

  const update = <K extends keyof typeof ps>(key: K, val: (typeof ps)[K]) => {
    setStore((prev) => ({
      ...prev,
      projectSettings: { ...prev.projectSettings, [key]: val },
    }));
  };

  const saveSection = (section: string) => {
    savePlatformSettingsStore(store);
    pushToast({ type: 'success', title: `${section} saved` });
  };

  const timePreview = ps.timeFormat === '12h' ? '6:37:53 PM' : '18:37:53';

  return (
    <div className="max-w-[1440px] mx-auto space-y-4">
      <PageHeader
        title={isAr ? 'إعدادات المشروع' : 'Project settings'}
        breadcrumb={['Home', 'Settings', 'General', 'Project settings']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        learnLinks={['Currency & rounding rules', 'Predefined wallet top-up presets']}
        onLearnClick={(topic) => pushToast({ type: 'info', title: topic })}
      />

      {/* General Card */}
      <section className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="app-display text-sm font-bold text-[#001036]">General</h2>
          <button
            type="button"
            onClick={() => saveSection('General settings')}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] text-xs font-semibold text-[#001036] cursor-pointer transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Webhook secret <span className="text-red-500">*</span>
            </span>
            <div className="flex gap-1.5">
              <input
                type="text"
                readOnly
                value={ps.webhookSecret}
                className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-[#dce3ef] bg-[#f8fafd] font-mono text-xs text-[#334155]"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(ps.webhookSecret).catch(() => {});
                  pushToast({ type: 'info', title: 'Webhook secret copied' });
                }}
                className="h-9 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Country <span className="text-red-500">*</span>
            </span>
            <select value={ps.country} onChange={(e) => update('country', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="BH : Bahrain">BH : Bahrain</option>
              <option value="SA : Saudi Arabia">SA : Saudi Arabia</option>
              <option value="AE : United Arab Emirates">AE : United Arab Emirates</option>
              <option value="KW : Kuwait">KW : Kuwait</option>
              <option value="PK : Pakistan">PK : Pakistan</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Call prefix <span className="text-red-500">*</span>
            </span>
            <select value={ps.callPrefix} onChange={(e) => update('callPrefix', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono">
              <option value="+">+</option>
              <option value="00">00</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Phone code</span>
            <input type="text" value={ps.phoneCode} onChange={(e) => update('phoneCode', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Currency <span className="text-red-500">*</span>
            </span>
            <select value={ps.currency} onChange={(e) => update('currency', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="BHD : Bahraini Dinar">BHD : Bahraini Dinar</option>
              <option value="SAR : Saudi Riyal">SAR : Saudi Riyal</option>
              <option value="AED : UAE Dirham">AED : UAE Dirham</option>
              <option value="USD : US Dollar">USD : US Dollar</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Default Drivers Working Types <span className="text-red-500">*</span>
            </span>
            <select value={ps.defaultWorkingTypeId} onChange={(e) => update('defaultWorkingTypeId', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              {workingTypes.map((wt) => (
                <option key={wt.id} value={wt.id}>{wt.title}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Default customer withdraw <span className="text-red-500">*</span>
            </span>
            <select value={ps.defaultCustomerWithdrawRule} onChange={(e) => update('defaultCustomerWithdrawRule', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Standard Weekly (Net-3)">Standard Weekly (Net-3)</option>
              <option value="Instant Payout (Fee applies)">Instant Payout (Fee applies)</option>
              <option value="Monthly Settlement">Monthly Settlement</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Default zone <span className="text-red-500">*</span>
            </span>
            <select value={ps.defaultZone} onChange={(e) => update('defaultZone', e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              {zones.map((z) => (
                <option key={z.id} value={z.name}>{z.name}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">
              Tracking link expiration (in Days)
            </span>
            <input
              type="number"
              min={1}
              max={90}
              value={ps.trackingLinkExpiryDays}
              onChange={(e) => update('trackingLinkExpiryDays', Math.max(1, Number(e.target.value) || 7))}
              className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs tabular-nums"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Length Unit</span>
            <select value={ps.lengthUnit} onChange={(e) => update('lengthUnit', e.target.value as 'Kilometer' | 'Mile')} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Kilometer">Kilometer</option>
              <option value="Mile">Mile</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Length Unit Format</span>
            <select value={ps.lengthUnitFormat} onChange={(e) => update('lengthUnitFormat', e.target.value as 'Short' | 'Full')} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Short">Short ({ps.lengthUnit === 'Kilometer' ? 'km' : 'mi'})</option>
              <option value="Full">Full ({ps.lengthUnit})</option>
            </select>
          </label>

          <div className="hidden md:block" />

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Date format</span>
            <select value={ps.dateFormat} onChange={(e) => update('dateFormat', e.target.value as typeof ps.dateFormat)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono">
              <option value="yyyy/MM/dd">yyyy/MM/dd</option>
              <option value="dd/MM/yyyy">dd/MM/yyyy</option>
              <option value="MM/dd/yyyy">MM/dd/yyyy</option>
            </select>
            <p className="text-[11px] font-mono text-[#647494] mt-1">{formatPreviewDate(ps.dateFormat)}</p>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Time format</span>
            <select value={ps.timeFormat} onChange={(e) => update('timeFormat', e.target.value as '12h' | '24h')} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono">
              <option value="12h">12h</option>
              <option value="24h">24h</option>
            </select>
            <p className="text-[11px] font-mono text-[#647494] mt-1">
              {timePreview} · {formatPreviewDate(ps.dateFormat)} {timePreview}
            </p>
          </label>
        </div>
      </section>

      {/* Pricing Round Steps Card */}
      <section className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="app-display text-sm font-bold text-[#001036]">Pricing</h2>
          <button
            type="button"
            onClick={() => saveSection('Pricing round steps')}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] text-xs font-semibold text-[#001036] cursor-pointer transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Commission round step *</span>
            <input type="number" step="0.001" min="0.001" value={ps.commissionRoundStep} onChange={(e) => update('commissionRoundStep', Number(e.target.value) || 0.005)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono tabular-nums" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Promotion round step *</span>
            <input type="number" step="0.001" min="0.001" value={ps.promotionRoundStep} onChange={(e) => update('promotionRoundStep', Number(e.target.value) || 0.005)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono tabular-nums" />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-[#001036] block mb-1.5">Order price round step *</span>
            <input type="number" step="0.001" min="0.001" value={ps.orderPriceRoundStep} onChange={(e) => update('orderPriceRoundStep', Number(e.target.value) || 0.005)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono tabular-nums" />
          </label>
        </div>
      </section>

      {/* Predefined Payment Values Card */}
      <section className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="app-display text-sm font-bold text-[#001036]">Payment</h2>
          <button
            type="button"
            onClick={() => saveSection('Predefined payment values')}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-[#f8fafd] hover:bg-[#001036] hover:text-[#7bfa00] text-xs font-semibold text-[#001036] cursor-pointer transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(
            [
              { key: 'customerPaymentValues', label: 'Customer predefined payment values (BHD):' },
              { key: 'driverPaymentValues', label: 'Driver predefined payment values (BHD):' },
            ] as const
          ).map(({ key, label }) => (
            <div key={key} className="space-y-2.5">
              <p className="text-xs font-semibold text-[#001036]">{label}</p>
              {ps[key].map((val, idx) => (
                <div key={`${key}-${idx}`} className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={val}
                    onChange={(e) => {
                      const next = [...ps[key]];
                      next[idx] = Math.max(1, Number(e.target.value) || 1);
                      update(key, next);
                    }}
                    className="flex-1 h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => update(key, ps[key].filter((_, i) => i !== idx))}
                    className="h-9 px-3 rounded-lg border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => {
                  const last = ps[key][ps[key].length - 1] ?? 10;
                  update(key, [...ps[key], last + 50]);
                }}
                className="h-8 px-3 rounded-lg border border-[#dce3ef] bg-[#eff6ff] hover:bg-[#dbeafe] text-[#0066ff] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
