import { Check, ArrowRight, ArrowLeft, Globe } from 'lucide-react';
import { MANDOOB_LOGO, WORKFLOW_OPTIONS } from '../navConfig';
import type { AppLanguage, WorkflowId } from '../types';

interface OnboardingWorkflowsProps {
  selectedWorkflows: WorkflowId[];
  onToggleWorkflow: (id: WorkflowId) => void;
  onContinue: () => void;
  language: AppLanguage;
  onToggleLanguage: (lang: AppLanguage) => void;
  onBackToLanding?: () => void;
}

function WorkflowDiagram({ id, active }: { id: WorkflowId; active: boolean }) {
  const accent = active ? '#7bfa00' : '#dce3ef';
  const line = active ? '#001036' : '#94a3b8';
  const nodeFill = active ? '#001036' : '#ffffff';
  const nodeText = active ? '#7bfa00' : '#475569';

  if (id === 'direct') {
    return (
      <svg
        viewBox="0 0 260 112"
        className="w-full h-[112px] rounded-xl bg-[#f4f7fc] border border-[#e3e9f4]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="grid-direct" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5ebf5" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="260" height="112" fill="url(#grid-direct)" />
        {/* Direct route curve */}
        <path
          d="M 52 56 C 102 22, 158 22, 208 56"
          fill="none"
          stroke={line}
          strokeWidth="2.5"
          strokeDasharray={active ? 'none' : '5 5'}
          strokeLinecap="round"
        />
        <path
          d="M 52 56 C 102 90, 158 90, 208 56"
          fill="none"
          stroke={accent}
          strokeWidth="2"
          strokeDasharray="4 4"
          strokeLinecap="round"
          opacity={active ? 1 : 0.7}
        />
        {/* Pickup Node */}
        <circle cx="52" cy="56" r="16" fill={nodeFill} stroke={line} strokeWidth="2" />
        <text x="52" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill={nodeText}>
          P
        </text>
        <text x="52" y="88" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
          Pickup
        </text>
        {/* Mid badge */}
        <rect x="103" y="21" width="54" height="18" rx="4" fill={active ? '#001036' : '#e3e9f4'} />
        <text
          x="130"
          y="33"
          textAnchor="middle"
          fontSize="9"
          fontWeight="600"
          fill={active ? '#7bfa00' : '#475569'}
        >
          DIRECT
        </text>
        {/* Drop Node */}
        <circle cx="208" cy="56" r="16" fill={accent} stroke="#001036" strokeWidth="2" />
        <text x="208" y="60" textAnchor="middle" fontSize="11" fontWeight="700" fill="#001036">
          D
        </text>
        <text x="208" y="88" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">
          Drop-off
        </text>
      </svg>
    );
  }

  if (id === 'hub') {
    return (
      <svg
        viewBox="0 0 260 112"
        className="w-full h-[112px] rounded-xl bg-[#f4f7fc] border border-[#e3e9f4]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="grid-hub" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5ebf5" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="260" height="112" fill="url(#grid-hub)" />
        {/* Links */}
        <line x1="48" y1="36" x2="130" y2="56" stroke={line} strokeWidth="2" strokeLinecap="round" />
        <line x1="48" y1="76" x2="130" y2="56" stroke={line} strokeWidth="2" strokeLinecap="round" />
        <line x1="130" y1="56" x2="212" y2="36" stroke={line} strokeWidth="2" strokeDasharray={active ? 'none' : '4 4'} />
        <line x1="130" y1="56" x2="212" y2="76" stroke={line} strokeWidth="2" strokeDasharray={active ? 'none' : '4 4'} />
        {/* Merchant nodes */}
        <circle cx="48" cy="36" r="10" fill={nodeFill} stroke={line} strokeWidth="1.8" />
        <text x="48" y="39.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={nodeText}>M1</text>
        <circle cx="48" cy="76" r="10" fill={nodeFill} stroke={line} strokeWidth="1.8" />
        <text x="48" y="79.5" textAnchor="middle" fontSize="8" fontWeight="700" fill={nodeText}>M2</text>
        {/* Central Hub */}
        <rect
          x="104"
          y="34"
          width="52"
          height="44"
          rx="10"
          fill={active ? '#001036' : '#ffffff'}
          stroke={active ? '#7bfa00' : '#64748b'}
          strokeWidth="2.5"
        />
        <text x="130" y="54" textAnchor="middle" fontSize="10" fontWeight="700" fill={active ? '#7bfa00' : '#001036'}>
          HUB
        </text>
        <text x="130" y="67" textAnchor="middle" fontSize="8" fontWeight="500" fill={active ? '#dbe5f7' : '#64748b'}>
          Sort
        </text>
        {/* Drop nodes */}
        <circle cx="212" cy="36" r="10" fill={accent} stroke="#001036" strokeWidth="1.8" />
        <text x="212" y="39.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#001036">D1</text>
        <circle cx="212" cy="76" r="10" fill={accent} stroke="#001036" strokeWidth="1.8" />
        <text x="212" y="79.5" textAnchor="middle" fontSize="8" fontWeight="700" fill="#001036">D2</text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 260 112"
      className="w-full h-[112px] rounded-xl bg-[#f4f7fc] border border-[#e3e9f4]"
      aria-hidden="true"
    >
      <defs>
        <pattern id="grid-multi" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e5ebf5" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="260" height="112" fill="url(#grid-multi)" />
      {/* Multi-stop polyline */}
      <path
        d="M 38 66 L 90 36 L 144 68 L 192 32 L 226 64"
        fill="none"
        stroke={line}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Start */}
      <circle cx="38" cy="66" r="13" fill={nodeFill} stroke={line} strokeWidth="2" />
      <text x="38" y="70" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={nodeText}>P</text>
      <text x="38" y="92" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">Start</text>
      {/* Stop 1 */}
      <circle cx="90" cy="36" r="11" fill={accent} stroke="#001036" strokeWidth="1.8" />
      <text x="90" y="39.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#001036">1</text>
      {/* Stop 2 */}
      <circle cx="144" cy="68" r="11" fill={accent} stroke="#001036" strokeWidth="1.8" />
      <text x="144" y="71.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#001036">2</text>
      {/* Stop 3 */}
      <circle cx="192" cy="32" r="11" fill={accent} stroke="#001036" strokeWidth="1.8" />
      <text x="192" y="35.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#001036">3</text>
      {/* Stop 4 */}
      <circle cx="226" cy="64" r="11" fill={accent} stroke="#001036" strokeWidth="1.8" />
      <text x="226" y="67.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#001036">4</text>
      <text x="226" y="92" textAnchor="middle" fontSize="9" fontWeight="600" fill="#475569">Last</text>
    </svg>
  );
}

export function OnboardingWorkflows({
  selectedWorkflows,
  onToggleWorkflow,
  onContinue,
  language,
  onToggleLanguage,
  onBackToLanding,
}: OnboardingWorkflowsProps) {
  const isAr = language === 'ar';
  const count = selectedWorkflows.length;

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#001036] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#e3e9f4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={MANDOOB_LOGO}
              alt="Mandoob"
              className="h-8 w-auto object-contain shrink-0"
            />
            <span className="hidden sm:inline-block h-5 w-px bg-[#e3e9f4]" />
            <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.08em] text-[#556585] whitespace-nowrap">
              {isAr ? 'إعداد مساحة العمل' : 'Workspace Setup'}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#334155] hover:bg-[#f4f7fc] transition-colors cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
                <span className="hidden sm:inline">{isAr ? 'العودة للرئيسية' : 'Back to landing'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onToggleLanguage(isAr ? 'en' : 'ar')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] transition-colors cursor-pointer whitespace-nowrap"
              aria-label={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <Globe className="w-3.5 h-3.5 text-[#556585]" />
              {isAr ? 'English' : 'العربية'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-28 sm:pt-14 sm:pb-28">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#475569] mb-3">
            <span className="inline-block w-2 h-2 rounded-full bg-[#7bfa00] ring-2 ring-[#001036]" />
            <span>{isAr ? 'الخطوة 1 من 2 · نموذج التوصيل' : 'Step 1 of 2 · Delivery Model'}</span>
          </div>
          <h1 className="app-display text-3xl sm:text-4xl font-bold tracking-tight text-[#001036] mb-3">
            {isAr ? 'اختر مسارات التوصيل الخاصة بك' : 'Choose your delivery workflows'}
          </h1>
          <p className="text-[15px] leading-relaxed text-[#475569]">
            {isAr
              ? 'حدد نموذج عمل واحد أو أكثر لتخصيص لوحة التوزيع، المستودعات، وقواعد التسعير. يمكنك تغيير هذا لاحقاً من إعدادات العمليات.'
              : 'Select one or more models to tailor your dispatcher console, hubs, and pricing rules. You can enable or adjust workflows later inside Operation Setup.'}
          </p>
        </div>

        {/* 3 Workflow Cards */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
          role="group"
          aria-label={isAr ? 'خيارات مسارات التوصيل' : 'Delivery workflow options'}
        >
          {WORKFLOW_OPTIONS.map((wf) => {
            const active = selectedWorkflows.includes(wf.id);
            return (
              <button
                key={wf.id}
                type="button"
                role="checkbox"
                aria-checked={active}
                onClick={() => onToggleWorkflow(wf.id)}
                className={`group text-start flex flex-col rounded-2xl p-5 bg-white border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#001036] ${
                  active
                    ? 'border-[#001036] ring-2 ring-[#7bfa00] shadow-[0_12px_30px_-14px_rgba(0,16,54,0.22)]'
                    : 'border-[#dce3ef] hover:border-[#94a3b8] hover:shadow-[0_8px_22px_-14px_rgba(0,16,54,0.12)]'
                }`}
              >
                {/* Header row with selection checkbox */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="min-w-0">
                    <h2 className="app-display text-lg font-bold text-[#001036] leading-snug">
                      {isAr ? wf.titleAr : wf.title}
                    </h2>
                    <p className="text-xs font-medium text-[#556585] mt-0.5">
                      {isAr ? wf.subtitleAr : wf.subtitle}
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 shrink-0 rounded-md border flex items-center justify-center transition-colors ${
                      active
                        ? 'bg-[#001036] border-[#001036] text-[#7bfa00]'
                        : 'bg-white border-[#cbd5e1] group-hover:border-[#001036]'
                    }`}
                  >
                    {active && <Check className="w-4 h-4 stroke-[2.8]" />}
                  </span>
                </div>

                {/* Inline Route Diagram */}
                <div className="mb-4">
                  <WorkflowDiagram id={wf.id} active={active} />
                </div>

                {/* Description */}
                <p className="text-[13.5px] leading-relaxed text-[#334155] mb-4 flex-1">
                  {isAr ? wf.descriptionAr : wf.description}
                </p>

                {/* Unclipped Best For block */}
                <div className="pt-3 border-t border-[#e3e9f4] text-xs leading-relaxed text-[#475569]">
                  <span className="font-semibold text-[#001036]">
                    {isAr ? 'الأنسب لـ: ' : 'Best for: '}
                  </span>
                  {isAr ? wf.bestForAr : wf.bestFor}
                </div>
              </button>
            );
          })}
        </div>
      </main>

      {/* Bottom Sticky Action Bar */}
      <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur border-t border-[#e3e9f4]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-16 sm:pb-4">
          <div className="flex items-center gap-3 text-sm">
            <span
              className={`tabular-nums inline-flex items-center justify-center min-w-[26px] h-[26px] px-1.5 rounded-md text-xs font-bold ${
                count > 0 ? 'bg-[#001036] text-[#7bfa00]' : 'bg-[#e3e9f4] text-[#64748b]'
              }`}
            >
              {count}
            </span>
            <span className="font-medium text-[#334155]">
              {count === 0
                ? isAr
                  ? 'اختر مسار توصيل واحد على الأقل للمتابعة'
                  : 'Select at least 1 workflow to continue'
                : count === 1
                  ? isAr
                    ? 'تم اختيار مسار توصيل واحد'
                    : '1 workflow selected'
                  : isAr
                    ? `تم اختيار ${count} مسارات توصيل`
                    : `${count} workflows selected`}
            </span>
          </div>

          <button
            type="button"
            disabled={count === 0}
            onClick={onContinue}
            className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap ${
              count > 0
                ? 'bg-[#7bfa00] text-[#001036] hover:bg-[#6ee400] cursor-pointer shadow-[0_6px_20px_-6px_rgba(123,250,0,0.65)]'
                : 'bg-[#e3e9f4] text-[#94a3b8] cursor-not-allowed'
            }`}
          >
            <span>{isAr ? 'متابعة إلى مساحة العمل' : 'Continue'}</span>
            <ArrowRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </footer>
    </div>
  );
}
