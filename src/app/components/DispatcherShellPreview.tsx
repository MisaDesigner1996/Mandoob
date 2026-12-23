import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Download,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { WORKFLOW_OPTIONS } from '../navConfig';
import type { AppLanguage, WorkflowId } from '../types';
import { AppModal } from './AppModal';
import { useToast } from './ToastContext';

interface DispatcherShellPreviewProps {
  language: AppLanguage;
  selectedWorkflows: WorkflowId[];
  onOpenAdmin: () => void;
  onRerunOnboarding: () => void;
}

export function DispatcherShellPreview({
  language,
  selectedWorkflows,
  onOpenAdmin,
  onRerunOnboarding,
}: DispatcherShellPreviewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const [dateRange, setDateRange] = useState<'today' | 'tomorrow' | 'week'>('today');
  const [panelOpen, setPanelOpen] = useState(true);
  const [announcement, setAnnouncement] = useState(
    isAr
      ? 'العمل طبيعي في مناطق المنامة والرفاع والمحرق.'
      : 'Normal operations across Manama, Riffa & Muharraq hubs.',
  );
  const [editBannerOpen, setEditBannerOpen] = useState(false);
  const [draftBanner, setDraftBanner] = useState(announcement);
  const [createInfoOpen, setCreateInfoOpen] = useState(false);

  const activeWorkflowObjects = WORKFLOW_OPTIONS.filter((wf) =>
    selectedWorkflows.includes(wf.id),
  );

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftBanner.trim()) return;
    setAnnouncement(draftBanner.trim());
    setEditBannerOpen(false);
    pushToast({
      type: 'success',
      title: isAr ? 'تم تحديث التنبيه' : 'Announcement updated',
      description: isAr
        ? 'تم عرض الرسالة لجميع المشغلين.'
        : 'All dispatchers now see the updated shift notice.',
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#f4f7fc] min-h-screen">
      {/* Dispatcher Top Bar */}
      <header className="h-14 shrink-0 bg-white border-b border-[#e3e9f4] px-3 sm:px-4 flex items-center justify-between gap-2 overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            aria-label={panelOpen ? 'Hide side panel' : 'Show side panel'}
            className="w-8 h-8 rounded-lg border border-[#dce3ef] flex items-center justify-center text-[#334155] hover:bg-[#f4f7fc] cursor-pointer"
          >
            {panelOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
          </button>

          <div className="relative flex items-center">
            <Calendar className="w-3.5 h-3.5 text-[#52658a] absolute start-2.5 pointer-events-none" />
            <select
              aria-label="Date range"
              value={dateRange}
              onChange={(e) => {
                const next = e.target.value as 'today' | 'tomorrow' | 'week';
                setDateRange(next);
                pushToast({
                  type: 'info',
                  title: `Date filter: ${next === 'today' ? 'Today' : next === 'tomorrow' ? 'Tomorrow' : 'Next 7 days'}`,
                });
              }}
              className="h-8 ps-8 pe-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036]"
            >
              <option value="today">{isAr ? 'اليوم' : 'Today'}</option>
              <option value="tomorrow">{isAr ? 'غداً' : 'Tomorrow'}</option>
              <option value="week">{isAr ? 'آخر 7 أيام' : 'Last 7 days'}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              setDraftBanner(announcement);
              setEditBannerOpen(true);
            }}
            className="hidden md:inline-flex items-center gap-2 h-8 px-3 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] text-xs text-[#334155] hover:border-[#b7c4dc] max-w-[340px] cursor-pointer"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#001036] shrink-0" />
            <span className="truncate">{announcement}</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              pushToast({
                type: 'success',
                title: isAr ? 'تقرير الطلبات جاهز' : 'Export queued',
                description: isAr
                  ? 'سيتم تفعيل تصدير ملف CSV الكامل في الوحدة 2.'
                  : 'Full live order CSV export activates in Module 2.',
              })
            }
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#52658a]" />
            <span className="hidden sm:inline">{isAr ? 'تصدير' : 'Export'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCreateInfoOpen(true)}
            className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-[#7bfa00] text-[#001036] text-xs font-bold hover:bg-[#6ee400] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            {isAr ? 'إنشاء طلب' : 'Create Order'}
          </button>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* Left Collapsible Queue Shell */}
        {panelOpen && (
          <aside className="w-[300px] sm:w-[320px] shrink-0 bg-white border-e border-[#e3e9f4] p-4 flex flex-col gap-4 overflow-y-auto z-10">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#647494] mb-1">
                {isAr ? 'الوحدة 1 · هيكل لوحة التوزيع' : 'Module 1 · Dispatcher Shell'}
              </p>
              <h2 className="app-display text-lg font-bold text-[#001036]">
                {isAr ? 'المسارات المفعّلة' : 'Active workflows'}
              </h2>
              <p className="text-xs text-[#52658a] mt-1 leading-relaxed">
                {isAr
                  ? 'سيتم بناء قائمة الطلبات الحية، 8 أيقونات للحالات، ودرج إنشاء الطلبات في الوحدة 2.'
                  : 'Live order queue, 8 status filters, and the full Create Order drawer arrive in Module 2.'}
              </p>
            </div>

            <div className="space-y-2">
              {activeWorkflowObjects.map((wf) => (
                <div
                  key={wf.id}
                  className="rounded-xl bg-[#f4f7fc] border border-[#e3e9f4] p-3"
                >
                  <p className="text-sm font-semibold text-[#001036]">
                    {isAr ? wf.titleAr : wf.title}
                  </p>
                  <p className="text-xs text-[#52658a] mt-0.5">
                    {isAr ? wf.subtitleAr : wf.subtitle}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#e8edf5] space-y-2 mt-auto">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="w-full inline-flex items-center justify-between h-10 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
              >
                <span>{isAr ? 'تصفح جميع صفحات الإدارة (54)' : 'Browse Admin Home (54 pages)'}</span>
                <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={onRerunOnboarding}
                className="w-full inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#334155] hover:bg-[#f4f7fc] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#52658a]" />
                {isAr ? 'تغيير مسارات التوصيل' : 'Change workflows'}
              </button>
            </div>
          </aside>
        )}

        {/* Map Canvas Placeholder (Bahrain / Manama) */}
        <main className="flex-1 relative bg-[#eaf0f9] overflow-hidden flex items-center justify-center p-6">
          {/* Stylized Bahrain road network SVG */}
          <svg
            className="absolute inset-0 w-full h-full opacity-75"
            viewBox="0 0 1000 650"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <pattern id="map-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#dce5f2" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="1000" height="650" fill="url(#map-grid)" />
            {/* Stylized coastline / highway corridors */}
            <path d="M 0 420 Q 260 320, 500 350 T 1000 220" fill="none" stroke="#ffffff" strokeWidth="22" />
            <path d="M 220 0 Q 320 260, 290 650" fill="none" stroke="#ffffff" strokeWidth="16" />
            <path d="M 610 0 Q 670 300, 740 650" fill="none" stroke="#ffffff" strokeWidth="14" />
            <path d="M 0 180 L 1000 410" fill="none" stroke="#ffffff" strokeWidth="10" />
            {/* Sample route preview line */}
            <path
              d="M 290 255 L 495 348 L 690 295"
              fill="none"
              stroke="#001036"
              strokeWidth="3"
              strokeDasharray="7 7"
              strokeLinecap="round"
            />
            {/* Zone pins */}
            <g transform="translate(290,255)">
              <circle r="11" fill="#001036" />
              <circle r="4" fill="#7bfa00" />
              <text x="16" y="4" fontSize="12" fontWeight="700" fill="#001036">Manama</text>
            </g>
            <g transform="translate(495,348)">
              <circle r="13" fill="#7bfa00" stroke="#001036" strokeWidth="2.5" />
              <text x="18" y="4" fontSize="12" fontWeight="700" fill="#001036">Isa Town Hub</text>
            </g>
            <g transform="translate(690,295)">
              <circle r="11" fill="#001036" />
              <circle r="4" fill="#7bfa00" />
              <text x="16" y="4" fontSize="12" fontWeight="700" fill="#001036">Muharraq</text>
            </g>
          </svg>

          {/* Center Summary Card */}
          <div className="relative z-10 max-w-md w-full rounded-2xl bg-white/95 backdrop-blur border border-[#dce3ef] p-6 shadow-[0_20px_50px_-20px_rgba(0,16,54,0.22)]">
            <p className="font-mono text-xs font-semibold text-[#52658a] mb-1">
              {isAr ? 'اكتملت الوحدة 1 · جاهز للمراجعة' : 'Module 1 Complete · Ready for QA'}
            </p>
            <h1 className="app-display text-xl font-bold text-[#001036]">
              {isAr ? 'هيكل مندوب جاهز للعمل' : 'Mandoob shell is live'}
            </h1>
            <p className="text-sm text-[#475569] mt-2 leading-relaxed">
              {isAr
                ? 'تم بناء شاشة اختيار المسارات، التحميل، التبديل بين الموزع والإدارة، الصفحة الرئيسية (54 صفحة)، الملف الشخصي، ومكونات الجداول والفلاتر.'
                : 'Onboarding, dual-shell navigation, EN/AR RTL switch, Admin Home (54 pages), Profile, and reusable table/filter/modal primitives are live.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
              >
                {isAr ? 'فتح الرئيسية (Admin)' : 'Open Admin Home'}
                <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setCreateInfoOpen(true)}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
              >
                {isAr ? 'معاينة الوحدة 2' : 'Preview Module 2'}
              </button>
            </div>
          </div>
        </main>
      </div>

      {/* Edit Announcement Modal */}
      <AppModal
        open={editBannerOpen}
        onClose={() => setEditBannerOpen(false)}
        title={isAr ? 'تعديل تنبيه الوردية' : 'Edit shift announcement'}
        description={
          isAr
            ? 'تظهر هذه الرسالة في الشريط العلوي لجميع الموزعين.'
            : 'Displayed in the top bar for all active dispatchers.'
        }
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditBannerOpen(false)}
              className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              form="banner-form"
              className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
            >
              {isAr ? 'حفظ التنبيه' : 'Save notice'}
            </button>
          </>
        }
      >
        <form id="banner-form" onSubmit={handleSaveBanner}>
          <textarea
            rows={3}
            value={draftBanner}
            onChange={(e) => setDraftBanner(e.target.value)}
            className="w-full p-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036]"
          />
        </form>
      </AppModal>

      {/* Module 2 Coming Next Modal */}
      <AppModal
        open={createInfoOpen}
        onClose={() => setCreateInfoOpen(false)}
        title={isAr ? 'إنشاء طلب — الوحدة 2' : 'Create Order — Module 2'}
        description={
          isAr
            ? 'الوحدة التالية: لوحة التوزيع الحية'
            : 'Next up: Live Dispatcher Console'
        }
        size="md"
        footer={
          <button
            type="button"
            onClick={() => setCreateInfoOpen(false)}
            className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
          >
            {isAr ? 'حسناً' : 'Got it'}
          </button>
        }
      >
        <div className="space-y-2.5 text-sm text-[#475569] leading-relaxed">
          <p>
            Once you finish testing Module 1, confirm to build <strong>Module 2 — Live Dispatcher Console</strong>, which includes:
          </p>
          <ul className="space-y-1.5 text-xs text-[#334155]">
            <li>• Live order queue with 8 clickable status counters (Unassigned, Assigned, Started, Pickedup, Done, etc.)</li>
            <li>• Full <strong>Create Order</strong> drawer (Customer, Vehicle, Service, Pickup/Drop-off stops, Schedule, COD, Price preview)</li>
            <li>• Order Detail drawer with Events timeline, Price breakdown, and live Driver assignment</li>
            <li>• Interactive Bahrain map with layers, driver pins, and estimated path toggle</li>
          </ul>
        </div>
      </AppModal>
    </div>
  );
}
