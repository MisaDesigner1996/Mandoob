import { useMemo, useState } from 'react';
import {
  Headset,
  MessageSquare,
  Search,
  Send,
  X,
} from 'lucide-react';
import {
  loadCommsStore,
  saveCommsStore,
  type BroadcastMessage,
  type SupportTicket,
} from '../../../data/commsStore';
import { loadCustomersStore } from '../../../data/customerStore';
import { loadDispatchStore } from '../../../data/dispatchStore';
import type { AppLanguage } from '../../../types';
import { AppModal } from '../../AppModal';
import { PageHeader } from '../../DataPrimitives';
import { useToast } from '../../ToastContext';

interface ViewProps {
  language: AppLanguage;
  onBackHome: () => void;
}

function nowStamp(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}/${m}/${day} ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
}

/* =========================================================================
 * 1. MESSAGES BOX VIEW
 * ========================================================================= */
export function MessagesBoxView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const customers = useMemo(() => loadCustomersStore(), []);
  const drivers = useMemo(() => loadDispatchStore().drivers, []);

  const [tab, setTab] = useState<'Customer' | 'Driver'>('Customer');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const [targetScope, setTargetScope] = useState<'all' | 'single'>('all');
  const [recipientQuery, setRecipientQuery] = useState('');
  const [channel, setChannel] = useState<BroadcastMessage['channel']>('Push');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.messages.filter((m) => {
      if (m.audience !== tab) return false;
      if (q && !`${m.title} ${m.body} ${m.recipientLabel}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [store.messages, tab, search]);

  const rosterOptions = useMemo(() => {
    const q = recipientQuery.trim().toLowerCase();
    const list =
      tab === 'Customer'
        ? customers.map((c) => ({ id: c.id, label: `${c.name} (${c.phone})` }))
        : drivers.map((d) => ({ id: d.id, label: `${d.name} (${d.phone})` }));
    return q ? list.filter((i) => i.label.toLowerCase().includes(q)) : list;
  }, [tab, customers, drivers, recipientQuery]);

  const [selectedRecipient, setSelectedRecipient] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    if (targetScope === 'single' && !selectedRecipient) {
      pushToast({ type: 'warning', title: 'Select a specific recipient or switch to All' });
      return;
    }
    const deliveredCount =
      targetScope === 'single'
        ? 1
        : tab === 'Customer'
        ? customers.length
        : drivers.length;

    const msg: BroadcastMessage = {
      id: `msg-${Date.now()}`,
      audience: tab,
      recipientLabel:
        targetScope === 'all'
          ? tab === 'Customer'
            ? 'All Customers'
            : 'All Active Drivers'
          : selectedRecipient,
      channel,
      title: title.trim(),
      body: body.trim(),
      sentAt: nowStamp(),
      deliveredCount,
      status: 'Sent',
    };
    const next = { ...store, messages: [msg, ...store.messages] };
    setStore(next);
    saveCommsStore(next);
    setModalOpen(false);
    setTitle('');
    setBody('');
    setRecipientQuery('');
    setSelectedRecipient('');
    pushToast({
      type: 'success',
      title: `${channel} message sent`,
      description: `Delivered to ${deliveredCount} ${tab.toLowerCase()}(s).`,
    });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'صندوق الرسائل' : 'Messages Box'}
        breadcrumb={['Home', 'Operation', 'Messages Box']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
        primaryAction={{
          label: isAr ? 'رسالة جديدة' : 'New Message',
          onClick: () => setModalOpen(true),
        }}
      />

      <div className="border-b border-[#dce3ef] mb-4 flex items-center justify-between flex-wrap gap-3">
        <div role="tablist" className="flex items-center gap-1">
          {(['Customer', 'Driver'] as const).map((t) => {
            const active = tab === t;
            const count = store.messages.filter((m) => m.audience === t).length;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t)}
                className={`relative px-4 py-2.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-2 ${
                  active ? 'text-[#001036]' : 'text-[#647494] hover:text-[#001036]'
                }`}
              >
                {t === 'Customer' ? (isAr ? 'رسائل العملاء' : 'Customers Messages') : (isAr ? 'رسائل السائقين' : 'Drivers Messages')}
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${active ? 'bg-[#001036] text-[#7bfa00]' : 'bg-[#e8edf5] text-[#475569]'}`}>
                  {count}
                </span>
                {active && <span className="absolute bottom-0 start-0 end-0 h-[2.5px] bg-[#001036] rounded-t" />}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64 mb-2">
          <Search className="w-3.5 h-3.5 text-[#647494] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages…"
            className="w-full h-8 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs"
          />
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Message</th>
                <th className="px-4 py-3 text-start">Recipient</th>
                <th className="px-4 py-3 text-start">Channel</th>
                <th className="px-4 py-3 text-end">Delivered</th>
                <th className="px-4 py-3 text-start">Sent At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-[#f8fafd]">
                  <td className="px-4 py-3 max-w-md">
                    <p className="font-bold text-[#001036] flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#0066ff] shrink-0" />
                      {m.title}
                    </p>
                    <p className="text-[11px] text-[#52658a] mt-0.5 line-clamp-2">{m.body}</p>
                  </td>
                  <td className="px-4 py-3 text-[#334155] whitespace-nowrap">{m.recipientLabel}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-0.5 rounded-md bg-[#eef3fb] text-[#001036] text-[10.5px] font-semibold">
                      {m.channel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-end font-semibold tabular-nums text-[#001036]">
                    {m.deliveredCount}
                  </td>
                  <td className="px-4 py-3 text-[#52658a] tabular-nums whitespace-nowrap">{m.sentAt}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#647494]">
                    No messages sent to {tab.toLowerCase()}s yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AppModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`New ${tab} Message`}
        description="Send a broadcast or targeted alert via Push, SMS, or In-App."
        size="md"
      >
        <form onSubmit={handleSend} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Channel</span>
              <select value={channel} onChange={(e) => setChannel(e.target.value as BroadcastMessage['channel'])} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="Push">Push Notification</option>
                <option value="SMS">SMS</option>
                <option value="In-App">In-App Inbox</option>
              </select>
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-[#475569] block mb-1">Audience scope</span>
              <select value={targetScope} onChange={(e) => setTargetScope(e.target.value as 'all' | 'single')} className="w-full h-9 px-2.5 rounded-lg border border-[#dce3ef] text-xs">
                <option value="all">All {tab}s ({tab === 'Customer' ? customers.length : drivers.length})</option>
                <option value="single">Specific phone / account</option>
              </select>
            </label>
          </div>

          {targetScope === 'single' && (
            <div className="rounded-lg border border-[#dce3ef] bg-[#f8fafd] p-3 space-y-2">
              <input
                type="search"
                value={recipientQuery}
                onChange={(e) => setRecipientQuery(e.target.value)}
                placeholder={`Search ${tab.toLowerCase()} by name or phone…`}
                className="w-full h-8 px-2.5 rounded-md border border-[#dce3ef] bg-white text-xs"
              />
              <select
                value={selectedRecipient}
                onChange={(e) => setSelectedRecipient(e.target.value)}
                className="w-full h-9 px-2.5 rounded-md border border-[#dce3ef] bg-white text-xs"
              >
                <option value="">Select recipient…</option>
                {rosterOptions.map((opt) => (
                  <option key={opt.id} value={opt.label}>{opt.label}</option>
                ))}
              </select>
            </div>
          )}

          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Title *</span>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Weather Delay Notice" className="w-full h-9 px-3 rounded-lg border border-[#dce3ef] text-xs" />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-[#475569] block mb-1">Description *</span>
            <textarea required rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write the message content…" className="w-full p-3 rounded-lg border border-[#dce3ef] text-xs resize-none" />
          </label>
          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="h-9 px-4 rounded-lg border border-[#dce3ef] text-xs font-semibold cursor-pointer">Cancel</button>
            <button type="submit" className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Send className="w-3.5 h-3.5" />
              Send Message
            </button>
          </div>
        </form>
      </AppModal>
    </div>
  );
}

/* =========================================================================
 * 2. SUPPORT TICKETS VIEW (with Detail Drawer & Live Reply Thread)
 * ========================================================================= */
const TICKET_STATUS_STYLES: Record<SupportTicket['status'], string> = {
  Open: 'bg-amber-50 text-amber-800',
  'In Progress': 'bg-blue-50 text-blue-700',
  Resolved: 'bg-emerald-50 text-emerald-700',
};

const PRIORITY_STYLES: Record<SupportTicket['priority'], string> = {
  Low: 'bg-slate-100 text-slate-600',
  Normal: 'bg-blue-50 text-blue-700',
  High: 'bg-amber-50 text-amber-800',
  Urgent: 'bg-red-50 text-red-700',
};

export function SupportTicketsView({ language, onBackHome }: ViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();
  const [store, setStore] = useState(loadCommsStore);
  const [tab, setTab] = useState<'Customer' | 'Driver'>('Customer');
  const [statusFilter, setStatusFilter] = useState<'All' | SupportTicket['status']>('All');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.tickets.filter((t) => {
      if (t.audience !== tab) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (q && !`${t.code} ${t.requesterName} ${t.subject} ${t.orderCode ?? ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [store.tickets, tab, statusFilter, search]);

  const activeTicket = store.tickets.find((t) => t.id === activeId) ?? null;

  const updateTicketStatus = (ticketId: string, status: SupportTicket['status']) => {
    const next = {
      ...store,
      tickets: store.tickets.map((t) => (t.id === ticketId ? { ...t, status } : t)),
    };
    setStore(next);
    saveCommsStore(next);
    pushToast({ type: 'success', title: `Ticket marked as ${status}` });
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    const reply = {
      id: `rep-${Date.now()}`,
      sender: 'Agent' as const,
      author: 'Tariq Al-Khalifa',
      text: replyText.trim(),
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    const next = {
      ...store,
      tickets: store.tickets.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: t.status === 'Open' ? ('In Progress' as const) : t.status,
              replies: [...t.replies, reply],
            }
          : t,
      ),
    };
    setStore(next);
    saveCommsStore(next);
    setReplyText('');
    pushToast({ type: 'success', title: 'Reply sent' });
  };

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? 'الدعم الفني' : 'Support'}
        breadcrumb={['Home', 'Operation', 'Support']}
        onBreadcrumbClick={(c) => { if (c === 'Home') onBackHome(); }}
      />

      <div className="border-b border-[#dce3ef] mb-4 flex items-center justify-between flex-wrap gap-3">
        <div role="tablist" className="flex items-center gap-1">
          {(['Customer', 'Driver'] as const).map((t) => {
            const active = tab === t;
            const openCount = store.tickets.filter((x) => x.audience === t && x.status !== 'Resolved').length;
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t)}
                className={`relative px-4 py-2.5 text-xs font-semibold cursor-pointer inline-flex items-center gap-2 ${
                  active ? 'text-[#001036]' : 'text-[#647494] hover:text-[#001036]'
                }`}
              >
                {t === 'Customer' ? (isAr ? 'تذاكر العملاء' : 'Customer Tickets') : (isAr ? 'تذاكر السائقين' : 'Driver Tickets')}
                {openCount > 0 && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${active ? 'bg-[#001036] text-[#7bfa00]' : 'bg-amber-100 text-amber-800'}`}>
                    {openCount}
                  </span>
                )}
                {active && <span className="absolute bottom-0 start-0 end-0 h-[2.5px] bg-[#001036] rounded-t" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mb-2">
          <div className="relative w-52">
            <Search className="w-3.5 h-3.5 text-[#647494] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket, order…"
              className="w-full h-8 ps-8 pe-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs"
            />
          </div>
          <select
            aria-label="Filter ticket status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | SupportTicket['status'])}
            className="h-8 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-xs"
          >
            <option value="All">All statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd] text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a]">
                <th className="px-4 py-3 text-start">Ticket</th>
                <th className="px-4 py-3 text-start">Requester</th>
                <th className="px-4 py-3 text-start">Subject</th>
                <th className="px-4 py-3 text-start">Priority</th>
                <th className="px-4 py-3 text-start">Status</th>
                <th className="px-4 py-3 text-start">Created</th>
                <th className="px-4 py-3 text-end">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f9]">
              {filtered.map((t) => (
                <tr key={t.id} onClick={() => setActiveId(t.id)} className="hover:bg-[#f8fafd] cursor-pointer">
                  <td className="px-4 py-3 font-mono font-bold text-[#001036] whitespace-nowrap">
                    {t.code}
                    {t.orderCode && <span className="block text-[10px] text-[#647494] font-normal">#{t.orderCode}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#001036]">{t.requesterName}</p>
                    <p className="text-[11px] text-[#647494] tabular-nums">{t.requesterPhone}</p>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#334155]">{t.subject}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${PRIORITY_STYLES[t.priority]}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold ${TICKET_STATUS_STYLES[t.status]}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#52658a] tabular-nums whitespace-nowrap">{t.createdAt}</td>
                  <td className="px-4 py-3 text-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveId(t.id);
                      }}
                      className="h-7 px-2.5 rounded-md bg-[#001036] text-[#7bfa00] text-[11px] font-semibold cursor-pointer"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#647494]">
                    No support tickets match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Detail Drawer */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-[#001036]/40" onClick={() => setActiveId(null)} aria-hidden="true" />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl border-s border-[#dce3ef] flex flex-col">
            <div className="px-5 py-4 border-b border-[#e8edf5] flex items-start justify-between gap-2 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <Headset className="w-4 h-4 text-[#001036]" />
                  <span className="font-mono text-xs font-bold text-[#001036]">{activeTicket.code}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${PRIORITY_STYLES[activeTicket.priority]}`}>
                    {activeTicket.priority}
                  </span>
                </div>
                <h2 className="app-display text-sm font-bold text-[#001036] mt-1">{activeTicket.subject}</h2>
                <p className="text-[11px] text-[#647494]">
                  {activeTicket.requesterName} · {activeTicket.requesterPhone}
                </p>
              </div>
              <button type="button" onClick={() => setActiveId(null)} aria-label="Close drawer" className="w-8 h-8 rounded-lg hover:bg-[#f4f7fc] flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-5 py-2.5 bg-[#f8fafd] border-b border-[#e8edf5] flex items-center justify-between gap-2 text-xs shrink-0">
              <span className="text-[#52658a] font-medium">Status</span>
              <div className="inline-flex gap-1">
                {(['Open', 'In Progress', 'Resolved'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateTicketStatus(activeTicket.id, st)}
                    className={`h-7 px-2.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                      activeTicket.status === st
                        ? 'bg-[#001036] text-[#7bfa00]'
                        : 'border border-[#dce3ef] bg-white text-[#475569] hover:bg-[#eef3fb]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {activeTicket.replies.map((rep) => {
                const isAgent = rep.sender === 'Agent';
                return (
                  <div
                    key={rep.id}
                    className={`rounded-xl p-3 text-xs max-w-[88%] ${
                      isAgent
                        ? 'ms-auto bg-[#001036] text-white'
                        : 'me-auto bg-[#f4f7fc] border border-[#e3e9f4] text-[#001036]'
                    }`}
                  >
                    <p className={`text-[10px] font-semibold mb-1 ${isAgent ? 'text-[#7bfa00]' : 'text-[#52658a]'}`}>
                      {rep.author} · {rep.time}
                    </p>
                    <p className="leading-relaxed">{rep.text}</p>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleReply} className="p-4 border-t border-[#e8edf5] bg-white flex gap-2 shrink-0">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply…"
                className="flex-1 h-9 px-3 rounded-lg border border-[#dce3ef] text-xs"
              />
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#7bfa00] text-[#001036] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#6ee400]"
              >
                <Send className="w-3.5 h-3.5" />
                Reply
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
