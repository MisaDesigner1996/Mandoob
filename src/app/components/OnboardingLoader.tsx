import { useEffect, useState } from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { MANDOOB_LOGO, WORKFLOW_OPTIONS } from '../navConfig';
import type { AppLanguage, WorkflowId } from '../types';

interface OnboardingLoaderProps {
  selectedWorkflows: WorkflowId[];
  language: AppLanguage;
  onComplete: () => void;
}

const LOADER_STEPS = [
  {
    en: 'Configuring selected delivery workflows',
    ar: 'جارٍ تهيئة مسارات التوصيل المختارة',
    delay: 0,
  },
  {
    en: 'Loading Bahrain zones (Manama, Riffa, Muharraq)',
    ar: 'جارٍ تحميل مناطق البحرين (المنامة، الرفاع، المحرق)',
    delay: 650,
  },
  {
    en: 'Preparing sample fleet, merchants & dispatch rules',
    ar: 'جارٍ تجهيز الأسطول والتجار وقواعد التوزيع',
    delay: 1350,
  },
  {
    en: 'Workspace ready — opening Dispatcher Console',
    ar: 'مساحة العمل جاهزة — جارٍ فتح لوحة التوزيع',
    delay: 2050,
  },
];

export function OnboardingLoader({
  selectedWorkflows,
  language,
  onComplete,
}: OnboardingLoaderProps) {
  const isAr = language === 'ar';
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    const timers: number[] = [];
    LOADER_STEPS.forEach((step, idx) => {
      if (idx === 0) return;
      timers.push(window.setTimeout(() => setStepIndex(idx), step.delay));
    });
    timers.push(window.setTimeout(() => onComplete(), 2650));

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [onComplete]);

  const activeNames = WORKFLOW_OPTIONS.filter((wf) =>
    selectedWorkflows.includes(wf.id),
  ).map((wf) => (isAr ? wf.titleAr : wf.title));

  const progressPct = ((stepIndex + 1) / LOADER_STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-[#f4f7fc] text-[#001036] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-6">
          <img
            src={MANDOOB_LOGO}
            alt="Mandoob"
            className="h-8 w-auto object-contain"
          />
          <button
            type="button"
            onClick={onComplete}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#e3e9f4]/50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isAr ? 'دخول مباشر' : 'Launch now'}</span>
            <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl bg-white border border-[#dce3ef] overflow-hidden shadow-[0_18px_45px_-22px_rgba(0,16,54,0.18)]">
          {/* Top Progress Area */}
          <div className="p-6 sm:p-8 border-b border-[#e3e9f4]">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
              <div>
                <h1 className="app-display text-2xl sm:text-3xl font-bold text-[#001036]">
                  {isAr ? 'جارٍ إعداد بيئة مندوب...' : 'Setting up your Mandoob workspace'}
                </h1>
                <p className="text-sm text-[#556585] mt-1">
                  {activeNames.join(' · ')}
                </p>
              </div>
              <span className="tabular-nums text-sm font-bold text-[#001036]">
                {Math.round(progressPct)}%
              </span>
            </div>

            {/* Animated Progress Bar */}
            <div className="h-2.5 w-full rounded-full bg-[#e3e9f4] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#001036] transition-all duration-500 ease-out relative"
                style={{ width: `${progressPct}%` }}
              >
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#7bfa00]/60 to-transparent mandoob-loader-bar" />
              </div>
            </div>

            {/* Live step status list */}
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LOADER_STEPS.map((step, idx) => {
                const done = idx < stepIndex;
                const current = idx === stepIndex;
                return (
                  <div
                    key={step.en}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                      current
                        ? 'bg-[#f4f7fc] text-[#001036] border border-[#dce3ef]'
                        : done
                          ? 'text-[#334155]'
                          : 'text-[#94a3b8]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center ${
                        done
                          ? 'bg-[#7bfa00] text-[#001036]'
                          : current
                            ? 'bg-[#001036] text-[#7bfa00]'
                            : 'bg-[#e3e9f4] text-[#94a3b8]'
                      }`}
                    >
                      {done ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : (
                        <span className="tabular-nums text-[10px] font-bold">{idx + 1}</span>
                      )}
                    </span>
                    <span className="truncate">{isAr ? step.ar : step.en}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skeleton preview of Dispatcher + Map workspace */}
          <div className="grid grid-cols-12 h-[220px] sm:h-[260px] bg-[#f4f7fc]" aria-hidden="true">
            {/* Slim navy rail */}
            <div className="col-span-1 bg-[#001036] flex flex-col items-center py-4 gap-3">
              <div className="w-6 h-6 rounded-md bg-[#7bfa00]" />
              <div className="w-5 h-5 rounded bg-white/15" />
              <div className="w-5 h-5 rounded bg-white/15" />
              <div className="w-5 h-5 rounded bg-white/15" />
              <div className="mt-auto w-5 h-5 rounded-full bg-white/20" />
            </div>

            {/* Order Queue skeleton */}
            <div className="col-span-5 sm:col-span-4 bg-white border-e border-[#e3e9f4] p-3 flex flex-col gap-2.5">
              <div className="h-7 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4]" />
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} className="h-8 rounded-md bg-[#eef2f9]" />
                ))}
              </div>
              {[0, 1, 2].map((row) => (
                <div
                  key={row}
                  className="p-2.5 rounded-lg border border-[#e3e9f4] bg-[#fbfcfe] flex flex-col gap-1.5"
                >
                  <div className="flex justify-between gap-2">
                    <div className="h-3 w-16 rounded bg-[#dce3ef]" />
                    <div className="h-3 w-12 rounded bg-[#7bfa00]/50" />
                  </div>
                  <div className="h-2.5 w-3/4 rounded bg-[#e8edf6]" />
                  <div className="h-2.5 w-1/2 rounded bg-[#eef2f9]" />
                </div>
              ))}
            </div>

            {/* Map skeleton */}
            <div className="col-span-6 sm:col-span-7 relative overflow-hidden bg-[#eaf0f9]">
              <svg className="absolute inset-0 w-full h-full opacity-55" preserveAspectRatio="none" viewBox="0 0 400 260">
                <path d="M-20 180 Q 120 120, 230 155 T 430 90" fill="none" stroke="#ffffff" strokeWidth="14" />
                <path d="M80 -10 Q 150 130, 140 280" fill="none" stroke="#ffffff" strokeWidth="10" />
                <path d="M270 -10 L 310 270" fill="none" stroke="#ffffff" strokeWidth="8" />
                <path d="M75 190 L 185 110 L 315 125" fill="none" stroke="#001036" strokeWidth="2.2" strokeDasharray="5 5" />
                <circle cx="75" cy="190" r="8" fill="#001036" />
                <circle cx="185" cy="110" r="9" fill="#7bfa00" stroke="#001036" strokeWidth="2" />
                <circle cx="315" cy="125" r="8" fill="#001036" />
              </svg>
              <div className="absolute top-3 start-3 h-7 w-28 rounded-lg bg-white/90 border border-[#dce3ef]" />
              <div className="absolute bottom-3 end-3 h-7 w-24 rounded-lg bg-[#001036]/90" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
