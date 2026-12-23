import { useEffect, useState } from 'react';
import { BookOpen, Calendar, MessageSquare, Send, X } from 'lucide-react';
import { useToast } from './ToastContext';

export function SupportWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const { pushToast } = useToast();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    pushToast({
      type: 'success',
      title: 'Message sent to Mandoob Support',
      description: 'Our operations team usually replies within 10 minutes.',
    });
    setMessage('');
    setOpen(false);
  };

  return (
    <div className="fixed bottom-16 right-4 sm:bottom-5 sm:right-5 z-40">
      {open && (
        <div
          role="dialog"
          aria-label="Mandoob Support"
          className="modal-card-anim mb-3 w-[min(320px,calc(100vw-2rem))] rounded-2xl bg-white border border-[#dce3ef] shadow-[0_22px_50px_-14px_rgba(0,16,54,0.28)] overflow-hidden"
        >
          <div className="bg-[#001036] text-white px-4 py-3.5 flex items-start justify-between gap-3">
            <div>
              <p className="app-display text-sm font-semibold">Mandoob Support</p>
              <p className="text-xs text-white/70 mt-0.5">
                How can we help your fleet today?
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support chat"
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2">
            <button
              type="button"
              onClick={() => {
                pushToast({ type: 'info', title: 'Setup walkthrough requested', description: 'Pick a time in Bahrain (AST) with our onboarding specialist.' });
                setOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-[#e3e9f4] text-left text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#52658a] shrink-0" aria-hidden="true" />
              Schedule an onboarding call
            </button>
            <button
              type="button"
              onClick={() => {
                pushToast({ type: 'info', title: 'Help center opened', description: 'Browse setup guides for Dispatching, Zones, and Billing.' });
                setOpen(false);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg border border-[#e3e9f4] text-left text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-[#52658a] shrink-0" aria-hidden="true" />
              Browse operator guides
            </button>

            <form onSubmit={handleSend} className="pt-2 border-t border-[#edf1f8]">
              <label htmlFor="support-quick-msg" className="block text-[11px] font-medium text-[#52658a] mb-1.5">
                Quick message
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  id="support-quick-msg"
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about zones, drivers, billing…"
                  className="flex-1 min-w-0 h-9 px-3 rounded-lg border border-[#cfd8e8] text-xs text-[#001036] placeholder:text-[#8997b3]"
                />
                <button
                  type="submit"
                  disabled={!message.trim()}
                  aria-label="Send support message"
                  className="h-9 w-9 rounded-lg bg-[#001036] text-[#7bfa00] flex items-center justify-center disabled:opacity-40 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? 'Close support menu' : 'Open Mandoob support'}
        className="ml-auto w-12 h-12 rounded-full bg-[#001036] text-[#7bfa00] flex items-center justify-center shadow-[0_12px_28px_-8px_rgba(0,16,54,0.45)] hover:bg-[#0b1f4d] transition-transform hover:scale-105 cursor-pointer"
      >
        {open ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </button>
    </div>
  );
}
