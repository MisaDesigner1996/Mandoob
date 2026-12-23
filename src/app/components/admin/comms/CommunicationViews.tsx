import { useState } from 'react';
import {
  Copy,
  Edit2,
  RefreshCw,
  Send,
  Trash2,
  Webhook,
} from 'lucide-react';
import {
  WEBHOOK_EVENTS,
  loadCommsStore,
  saveCommsStore,
  type NotificationTemplate,
  type QuickChatMessage,
  type WebhookEndpoint,
} from '../../../data/commsStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

/* =========================================================================
 * 1. SHARED AUTOMATION TEMPLATES VIEW (SMS / EMAIL / PUSH)
 * ========================================================================= */
export function AutomationTemplatesView({
  channel,
  title,
  titleAr,
  language,
  onBackHome,
}: ViewProps & { channel: 'sms' | 'email' | 'push'; title: string; titleAr: string }) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [editing, setEditing] = useState<NotificationTemplate | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const list = store.templates.filter((t) => t.channel === channel);

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const openEdit = (tpl: NotificationTemplate) => {
    setEditing(tpl);
    setSubject(tpl.subject ?? '');
    setBody(tpl.body);
    setSoundEnabled(Boolean(tpl.soundEnabled));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !body.trim()) return;
    commit({
      ...store,
      templates: store.templates.map((t) =>
        t.id === editing.id
          ? {
              ...t,
              subject: channel === 'sms' ? undefined : subject.trim(),
              body: body.trim(),
              soundEnabled: channel === 'push' ? soundEnabled : undefined,
            }
          : t,
      ),
    });
    setEditing(null);
    pushToast({ type: 'success', title: `${editing.label} template saved` });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? titleAr : title}
        breadcrumb={['Home', 'Settings', 'Communication', title]}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((tpl) => (
          <div key={tpl.id} className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3 flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="app-display text-sm font-bold text-[#001036]">{tpl.label}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="font-mono text-[10.5px] text-[#52658a] bg-[#f4f7fc] px-2 py-0.5 rounded">
                    {tpl.eventKey}
                  </span>
                  <span className="text-[10.5px] font-semibold text-[#001036] bg-[#eef3fb] px-2 py-0.5 rounded">
                    {tpl.recipient}
                  </span>
                </div>
              </div>
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={tpl.enabled}
                  onChange={() =>
                    commit({
                      ...store,
                      templates: store.templates.map((t) =>
                        t.id === tpl.id ? { ...t, enabled: !t.enabled } : t,
                      ),
                    })
                  }
                  className="w-4 h-4 accent-[#001036]"
                />
                {tpl.enabled ? 'On' : 'Off'}
              </label>
            </div>

            {tpl.subject && (
              <p className="text-xs font-semibold text-[#001036] border-t border-[#eef2f9] pt-2.5">
                Subject: <span className="font-normal text-[#334155]">{tpl.subject}</span>
              </p>
            )}
            <p className="text-xs text-[#475569] leading-relaxed bg-[#f8fafd] border border-[#e8edf5] rounded-lg p-3">
              {tpl.body}
            </p>

            <div className="mt-auto pt-1 flex items-center justify-between text-[11px] text-[#647494]">
              <span>
                {channel === 'push'
                  ? tpl.soundEnabled
                    ? 'Sound alert: On'
                    : 'Silent push'
                  : 'Variables auto-filled at send'}
              </span>
              <button
                type="button"
                onClick={() => openEdit(tpl)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white hover:bg-[#f4f7fc] text-xs font-semibold text-[#001036] cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                Edit Template
              </button>
            </div>
          </div>
        ))}
      </div>

      <AppModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing ? `Edit — ${editing.label}` : 'Edit Template'}
        size="md"
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          {channel !== 'sms' && (
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">
                {channel === 'push' ? 'Notification title' : 'Email subject'}
              </span>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
            </label>
          )}
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Message body</span>
            <textarea rows={4} required value={body} onChange={(e) => setBody(e.target.value)} className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
          </label>
          <div className="flex flex-wrap gap-1.5">
            {['{order_code}', '{driver_name}', '{eta_min}', '{tracking_url}', '{total_due}'].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setBody((prev) => `${prev} ${chip}`)}
                className="px-2 py-1 rounded bg-[#f4f7fc] border border-[#dce3ef] font-mono text-[10.5px] text-[#001036] hover:bg-[#e8effa] cursor-pointer"
              >
                + {chip}
              </button>
            ))}
          </div>
          {channel === 'push' && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#001036] cursor-pointer">
              <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="w-4 h-4 accent-[#001036]" />
              Play alert sound on device
            </label>
          )}
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Template</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. WEBHOOKS VIEW
 * ========================================================================= */
function makeSecret() {
  return `whsec_mnd_${Math.random().toString(36).slice(2, 14)}`;
}

export function WebhooksView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WebhookEndpoint | null>(null);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>(['order.created', 'order.delivered']);

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const openEdit = (w: WebhookEndpoint | null) => {
    setEditing(w);
    setName(w?.name ?? '');
    setUrl(w?.url ?? 'https://');
    setEvents(w?.events ?? ['order.created', 'order.delivered']);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim() || events.length === 0) {
      pushToast({ type: 'warning', title: 'Provide a name, URL, and at least one event' });
      return;
    }
    const rec: WebhookEndpoint = {
      id: editing?.id ?? `whk-${Date.now()}`,
      name: name.trim(),
      url: url.trim(),
      secret: editing?.secret ?? makeSecret(),
      events,
      active: editing?.active ?? true,
      lastStatus: editing?.lastStatus ?? 'Pending',
      lastTriggeredAt: editing?.lastTriggeredAt ?? 'Never',
    };
    commit({
      ...store,
      webhooks: editing
        ? store.webhooks.map((w) => (w.id === editing.id ? rec : w))
        : [rec, ...store.webhooks],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Webhook updated' : 'Webhook created' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'روابط الويب' : 'Webhooks'}
        breadcrumb={['Home', 'Settings', 'Communication', 'Webhooks']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'رابط جديد' : 'New Webhook', onClick: () => openEdit(null) }}
      />

      <div className="space-y-3.5">
        {store.webhooks.map((w) => (
          <div key={w.id} className="rounded-xl bg-white border border-[#dce3ef] p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-9 h-9 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center shrink-0">
                  <Webhook className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="app-display text-sm font-bold text-[#001036]">{w.name}</h2>
                  <p className="font-mono text-[11px] text-[#52658a] break-all">{w.url}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${
                    w.lastStatus === 'Healthy'
                      ? 'bg-emerald-50 text-emerald-700'
                      : w.lastStatus === 'Failed'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {w.lastStatus}
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={w.active}
                    onChange={() =>
                      commit({
                        ...store,
                        webhooks: store.webhooks.map((item) =>
                          item.id === w.id ? { ...item, active: !item.active } : item,
                        ),
                      })
                    }
                    className="w-4 h-4 accent-[#001036]"
                  />
                  {w.active ? 'On' : 'Off'}
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {w.events.map((ev) => (
                <span key={ev} className="px-2 py-0.5 rounded bg-[#f4f7fc] border border-[#e3e9f4] font-mono text-[10.5px] text-[#001036]">
                  {ev}
                </span>
              ))}
            </div>

            <div className="pt-3 border-t border-[#eef2f9] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-[#647494]">Secret:</span>
                <code className="font-mono text-[11px] bg-[#f4f7fc] px-2 py-0.5 rounded text-[#001036]">
                  {w.secret}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(w.secret).catch(() => {});
                    pushToast({ type: 'info', title: 'Signing secret copied' });
                  }}
                  aria-label="Copy secret"
                  className="text-[#52658a] hover:text-[#001036] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commit({
                      ...store,
                      webhooks: store.webhooks.map((item) =>
                        item.id === w.id ? { ...item, secret: makeSecret() } : item,
                      ),
                    });
                    pushToast({ type: 'success', title: 'Signing secret rotated' });
                  }}
                  aria-label="Rotate secret"
                  className="text-[#52658a] hover:text-[#001036] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const stamp = new Date().toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' });
                    commit({
                      ...store,
                      webhooks: store.webhooks.map((item) =>
                        item.id === w.id ? { ...item, lastStatus: 'Healthy', lastTriggeredAt: stamp } : item,
                      ),
                    });
                    pushToast({
                      type: 'success',
                      title: 'Test payload queued',
                      description: `Sample event dispatched to ${w.name}.`,
                    });
                  }}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#001036] text-[#7bfa00] text-[11px] font-semibold cursor-pointer"
                >
                  <Send className="w-3 h-3" />
                  Test
                </button>
                <button type="button" onClick={() => openEdit(w)} aria-label="Edit webhook" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    commit({ ...store, webhooks: store.webhooks.filter((item) => item.id !== w.id) });
                    pushToast({ type: 'info', title: 'Webhook deleted' });
                  }}
                  aria-label="Delete webhook"
                  className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Webhook' : 'Create Webhook'} size="md">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Endpoint name *</span>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Target URL *</span>
            <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs font-mono" />
          </label>
          <div>
            <span className="text-[11px] font-semibold text-[#475569] block mb-1.5">Subscribed events</span>
            <div className="grid grid-cols-2 gap-1.5">
              {WEBHOOK_EVENTS.map((ev) => {
                const checked = events.includes(ev);
                return (
                  <label key={ev} className="flex items-center gap-2 rounded-md border border-[#dce3ef] px-2.5 py-1.5 text-[11px] font-mono cursor-pointer">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setEvents((prev) =>
                          checked ? prev.filter((x) => x !== ev) : [...prev, ev],
                        )
                      }
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {ev}
                  </label>
                );
              })}
            </div>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Webhook</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 3. CHAT QUICK MESSAGES VIEW
 * ========================================================================= */
export function QuickMessagesView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [roleFilter, setRoleFilter] = useState<'All' | 'Driver' | 'Customer'>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QuickChatMessage | null>(null);
  const [role, setRole] = useState<'Driver' | 'Customer'>('Driver');
  const [textEn, setTextEn] = useState('');
  const [textAr, setTextAr] = useState('');

  const commit = (next: typeof store) => {
    setStore(next);
    saveCommsStore(next);
  };

  const filtered = store.quickMessages.filter((q) => roleFilter === 'All' || q.role === roleFilter);

  const openEdit = (q: QuickChatMessage | null) => {
    setEditing(q);
    setRole(q?.role ?? 'Driver');
    setTextEn(q?.textEn ?? '');
    setTextAr(q?.textAr ?? '');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textEn.trim()) return;
    const rec: QuickChatMessage = {
      id: editing?.id ?? `qm-${Date.now()}`,
      role,
      textEn: textEn.trim(),
      textAr: textAr.trim() || textEn.trim(),
      active: editing?.active ?? true,
    };
    commit({
      ...store,
      quickMessages: editing
        ? store.quickMessages.map((q) => (q.id === editing.id ? rec : q))
        : [...store.quickMessages, rec],
    });
    setModalOpen(false);
    pushToast({ type: 'success', title: editing ? 'Quick reply updated' : 'Quick reply added' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'الردود السريعة' : 'Chat quick messages'}
        breadcrumb={['Home', 'Settings', 'Communication', 'Chat quick messages']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{ label: isAr ? 'رد سريع جديد' : 'Add Quick Reply', onClick: () => openEdit(null) }}
      />

      <div className="inline-flex rounded-lg border border-[#dce3ef] bg-white p-0.5 mb-4">
        {(['All', 'Driver', 'Customer'] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRoleFilter(r)}
            className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${
              roleFilter === r ? 'bg-[#001036] text-[#7bfa00]' : 'text-[#52658a]'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <table className="w-full text-start border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
              <th className="px-4 py-3 text-start">Role</th>
              <th className="px-4 py-3 text-start">English Phrase</th>
              <th className="px-4 py-3 text-start">Arabic Phrase</th>
              <th className="px-4 py-3 text-start">Status</th>
              <th className="px-4 py-3 text-end">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eef2f9]">
            {filtered.map((q) => (
              <tr key={q.id} className="hover:bg-[#f8fafd]">
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded bg-[#eef3fb] text-[#001036] text-[10.5px] font-semibold">
                    {q.role}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium text-[#001036]">{q.textEn}</td>
                <td className="px-4 py-3 text-[#334155]" dir="rtl">{q.textAr}</td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={q.active}
                      onChange={() =>
                        commit({
                          ...store,
                          quickMessages: store.quickMessages.map((item) =>
                            item.id === q.id ? { ...item, active: !item.active } : item,
                          ),
                        })
                      }
                      className="w-3.5 h-3.5 accent-[#001036]"
                    />
                    {q.active ? 'Active' : 'Off'}
                  </label>
                </td>
                <td className="px-4 py-3 text-end whitespace-nowrap">
                  <div className="inline-flex gap-1">
                    <button type="button" onClick={() => openEdit(q)} aria-label="Edit phrase" className="w-7 h-7 rounded-md border border-[#dce3ef] inline-flex items-center justify-center hover:bg-[#f4f7fc] cursor-pointer">
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        commit({ ...store, quickMessages: store.quickMessages.filter((item) => item.id !== q.id) });
                        pushToast({ type: 'info', title: 'Quick reply deleted' });
                      }}
                      aria-label="Delete phrase"
                      className="w-7 h-7 rounded-md border border-red-200 text-red-700 inline-flex items-center justify-center hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AppModal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Quick Reply' : 'Add Quick Reply'} size="sm">
        <form onSubmit={handleSave} className="space-y-3.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Role</span>
            <select value={role} onChange={(e) => setRole(e.target.value as 'Driver' | 'Customer')} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
              <option value="Driver">Driver</option>
              <option value="Customer">Customer</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">English text *</span>
            <input type="text" required value={textEn} onChange={(e) => setTextEn(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Arabic text</span>
            <input type="text" dir="rtl" value={textAr} onChange={(e) => setTextAr(e.target.value)} className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer">Save Reply</button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}
