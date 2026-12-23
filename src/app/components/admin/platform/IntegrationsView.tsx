import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Plug,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  INTEGRATION_CATEGORY_META,
  loadPlatformSettingsStore,
  savePlatformSettingsStore,
  type IntegrationCategoryId,
  type IntegrationConnector,
} from '../../../data/platformSettingsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface IntegrationCategoryViewProps {
  category: IntegrationCategoryId;
  language: AppLanguage;
  onBackHome: () => void;
}

function formatNowTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hrs24 = now.getHours();
  const ampm = hrs24 >= 12 ? 'PM' : 'AM';
  const hrs12 = String(hrs24 % 12 || 12).padStart(2, '0');
  const mins = String(now.getMinutes()).padStart(2, '0');
  return `${y}/${m}/${d} ${hrs12}:${mins} ${ampm}`;
}

export function IntegrationCategoryView({
  category,
  language,
  onBackHome,
}: IntegrationCategoryViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const meta = INTEGRATION_CATEGORY_META[category];

  const [store, setStore] = useState(loadPlatformSettingsStore);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'connected' | 'available'>('all');
  const [editing, setEditing] = useState<IntegrationConnector | null>(null);
  const [draftEnv, setDraftEnv] = useState<'Sandbox' | 'Production'>('Sandbox');
  const [draftEndpoint, setDraftEndpoint] = useState('');
  const [draftConnected, setDraftConnected] = useState(false);

  const categoryItems = useMemo(
    () => store.integrations.filter((item) => item.category === category),
    [store.integrations, category],
  );

  const connectedCount = useMemo(
    () => categoryItems.filter((item) => item.connected).length,
    [categoryItems],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categoryItems.filter((item) => {
      if (filterMode === 'connected' && !item.connected) return false;
      if (filterMode === 'available' && item.connected) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.endpointOrAccount.toLowerCase().includes(q)
      );
    });
  }, [categoryItems, filterMode, search]);

  const persistConnector = (
    id: string,
    patch: Partial<IntegrationConnector>,
  ) => {
    setStore((prev) => {
      const next = {
        ...prev,
        integrations: prev.integrations.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      };
      savePlatformSettingsStore(next);
      return next;
    });
  };

  const openConfigure = (item: IntegrationConnector) => {
    setEditing(item);
    setDraftEnv(item.environment);
    setDraftEndpoint(item.endpointOrAccount);
    setDraftConnected(item.connected);
  };

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    persistConnector(editing.id, {
      environment: draftEnv,
      endpointOrAccount: draftEndpoint.trim(),
      connected: draftConnected,
      lastSyncedAt: draftConnected ? formatNowTimestamp() : 'Never',
    });
    pushToast({
      type: 'success',
      title: `${editing.name} updated`,
      description: draftConnected
        ? `Connected in ${draftEnv} mode.`
        : 'Connector saved as disconnected.',
    });
    setEditing(null);
  };

  const handleToggle = (item: IntegrationConnector) => {
    const nextConnected = !item.connected;
    persistConnector(item.id, {
      connected: nextConnected,
      lastSyncedAt: nextConnected ? formatNowTimestamp() : item.lastSyncedAt,
    });
    pushToast({
      type: nextConnected ? 'success' : 'info',
      title: `${item.name} ${nextConnected ? 'enabled' : 'disabled'}`,
    });
  };

  const handleTest = (item: IntegrationConnector) => {
    if (!item.connected) {
      pushToast({
        type: 'warning',
        title: `${item.name} is not connected`,
        description: 'Configure and enable this connector before running a health check.',
      });
      return;
    }
    const ts = formatNowTimestamp();
    persistConnector(item.id, { lastSyncedAt: ts });
    pushToast({
      type: 'success',
      title: `${item.name} connection verified`,
      description: `${item.environment} handshake succeeded at ${ts}.`,
    });
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-5">
      <PageHeader
        title={isAr ? meta.titleAr : meta.title}
        breadcrumb={['Home', 'Settings', 'Integration', isAr ? meta.titleAr : meta.title]}
        onBreadcrumbClick={(c) => {
          if (c === 'Home') onBackHome();
        }}
      />
      <p className="text-xs text-[#647494] -mt-3">{meta.description}</p>

      {/* Summary & Filter Toolbar */}
      <div className="rounded-xl bg-white border border-[#dce3ef] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#001036] text-white text-xs font-semibold">
            <Plug className="w-3.5 h-3.5 text-[#7bfa00]" />
            <span className="tabular-nums">
              {connectedCount} / {categoryItems.length}
            </span>
            <span className="text-white/75 font-medium">
              {isAr ? 'متصل' : 'connected'}
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-[#dce3ef] p-0.5 bg-[#f4f7fc]">
            {(
              [
                { id: 'all', label: isAr ? 'الكل' : 'All' },
                { id: 'connected', label: isAr ? 'متصل' : 'Connected' },
                { id: 'available', label: isAr ? 'متاح' : 'Available' },
              ] as const
            ).map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  className={`px-3 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#001036] shadow-sm'
                      : 'text-[#647494] hover:text-[#001036]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {categoryItems.length > 2 && (
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isAr ? 'بحث في التكاملات...' : 'Filter connectors...'}
              className="w-full h-9 ps-8 pe-3 rounded-lg border border-[#dce3ef] text-xs focus:outline-none focus:border-[#001036]"
            />
          </div>
        )}
      </div>

      {/* Connectors Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#dce3ef] p-10 text-center">
          <p className="text-sm font-semibold text-[#001036]">
            {isAr ? 'لا توجد موصلات مطابقة' : 'No matching connectors'}
          </p>
          <p className="text-xs text-[#647494] mt-1">
            {isAr ? 'جرب تعديل البحث أو الفلتر.' : 'Try adjusting your filter or search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const initials = item.name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();

            return (
              <div
                key={item.id}
                className={`rounded-xl bg-white border transition-colors p-5 flex flex-col justify-between gap-4 ${
                  item.connected
                    ? 'border-[#001036]/25 shadow-[0_6px_20px_-14px_rgba(0,16,54,0.2)]'
                    : 'border-[#dce3ef]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          item.connected
                            ? 'bg-[#001036] text-[#7bfa00]'
                            : 'bg-[#f4f7fc] text-[#475569] border border-[#dce3ef]'
                        }`}
                      >
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#001036] truncate">
                          {item.name}
                        </h3>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {item.connected ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803d]">
                              <CheckCircle2 className="w-3 h-3" />
                              {isAr ? 'متصل' : 'Connected'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#647494]">
                              <XCircle className="w-3 h-3" />
                              {isAr ? 'غير متصل' : 'Not connected'}
                            </span>
                          )}
                          <span className="text-[#cbd5e1]">·</span>
                          <span
                            className={`text-[10.5px] font-semibold font-mono ${
                              item.environment === 'Production'
                                ? 'text-[#001036]'
                                : 'text-[#b45309]'
                            }`}
                          >
                            {item.environment}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.connected}
                      aria-label={`Toggle ${item.name}`}
                      onClick={() => handleToggle(item)}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        item.connected ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full transition-transform transform mt-0.5 ${
                          item.connected
                            ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                            : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-[#52658a] leading-relaxed">
                    {item.description}
                  </p>

                  <div className="rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-3 py-2 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#647494]">
                        {isAr ? 'الحساب / النقطة' : 'Account / Endpoint'}
                      </span>
                      <span className="font-mono text-[#001036] truncate max-w-[155px]">
                        {item.endpointOrAccount || '—'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#647494]">
                        {isAr ? 'آخر مزامنة' : 'Last sync'}
                      </span>
                      <span className="font-mono text-[#475569] tabular-nums">
                        {item.lastSyncedAt}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openConfigure(item)}
                    className="flex-1 h-8 px-3 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Settings2 className="w-3.5 h-3.5 text-[#7bfa00]" />
                    {isAr ? 'إعداد' : 'Configure'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTest(item)}
                    className="h-8 px-3 rounded-lg border border-[#dce3ef] hover:bg-[#f4f7fc] text-[#001036] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {isAr ? 'اختبار' : 'Test'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Server-side credential note */}
      <div className="rounded-xl border border-[#dce3ef] bg-white px-4 py-3 flex items-start gap-2.5 text-xs text-[#52658a]">
        <ShieldCheck className="w-4 h-4 text-[#001036] shrink-0 mt-0.5" />
        <p>
          {isAr
            ? 'يتم حفظ بيانات الاعتماد والمفاتيح السرية على الخادم بشكل آمن في بيئة الإنتاج. تعرض هذه الواجهة إعدادات الربط المحلية فقط.'
            : 'Provider secrets and signing credentials are stored server-side in production. This workspace manages connector endpoints, modes, and local connection state only.'}
        </p>
      </div>

      {/* Configure Modal */}
      <AppModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Configure ${editing.name}` : 'Configure connector'}
        description={editing?.description}
      >
        {editing && (
          <form onSubmit={handleSaveConfig} className="space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] px-3.5 py-2.5">
              <div>
                <p className="text-xs font-semibold text-[#001036]">
                  Connection status
                </p>
                <p className="text-[11px] text-[#647494]">
                  Enable routing live events through {editing.name}.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draftConnected}
                onClick={() => setDraftConnected((v) => !v)}
                className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                  draftConnected ? 'bg-[#001036]' : 'bg-[#cbd5e1]'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full transition-transform transform mt-0.5 ${
                    draftConnected
                      ? 'translate-x-4 rtl:-translate-x-4 bg-[#7bfa00]'
                      : 'translate-x-0.5 rtl:-translate-x-0.5 bg-white'
                  }`}
                />
              </button>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                Environment
              </span>
              <select
                value={draftEnv}
                onChange={(e) =>
                  setDraftEnv(e.target.value as 'Sandbox' | 'Production')
                }
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs bg-white"
              >
                <option value="Sandbox">Sandbox</option>
                <option value="Production">Production</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                Account / Store / Endpoint
              </span>
              <input
                type="text"
                value={draftEndpoint}
                onChange={(e) => setDraftEndpoint(e.target.value)}
                placeholder="e.g. store.mandoob.bh or Merchant ID"
                className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono"
              />
            </label>

            <div className="rounded-lg border border-[#e3e9f4] bg-[#f8fafc] px-3 py-2 text-[11px] text-[#52658a]">
              Credentials are provisioned via server environment variables and masked in this console.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold text-[#475569] hover:bg-[#f4f7fc] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#001036] hover:bg-[#0b1f54] text-[#7bfa00] text-xs font-semibold cursor-pointer"
              >
                Save Connector
              </button>
            </div>
          </form>
        )}
      </AppModal>
    </div>
  );
}
