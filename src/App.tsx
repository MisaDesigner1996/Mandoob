/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {Suspense, lazy, useEffect, useState} from 'react';

const OptionOneIncident = lazy(() => import('./options/OptionOneIncident'));
const OptionTwoDrime = lazy(() => import('./options/OptionTwoDrime'));

type OptionKey = '1' | '2';

function readInitialOption(): OptionKey {
  if (typeof window === 'undefined') {
    return '2';
  }
  const param = new URLSearchParams(window.location.search).get('option');
  if (param === '1' || param === '2') {
    return param;
  }
  try {
    const saved = window.localStorage.getItem('mandoob_design_option');
    if (saved === '1' || saved === '2') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return '2';
}

export default function App() {
  const [activeOption, setActiveOption] = useState<OptionKey>(readInitialOption);

  useEffect(() => {
    try {
      window.localStorage.setItem('mandoob_design_option', activeOption);
      const url = new URL(window.location.href);
      url.searchParams.set('option', activeOption);
      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore history/storage restrictions
    }
  }, [activeOption]);

  const switchOption = (next: OptionKey) => {
    if (next === activeOption) {
      return;
    }
    setActiveOption(next);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-white text-sm font-medium text-[#4e6157]">
            Loading design preview…
          </div>
        }
      >
        <div key={activeOption} className="option-switch-anim">
          {activeOption === '1' ? <OptionOneIncident /> : <OptionTwoDrime />}
        </div>
      </Suspense>

      {/* Unobtrusive Floating Client Option Switcher (mobile safe-area aware) */}
      <div
        role="region"
        aria-label="Design option switcher"
        className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 rounded-full border border-white/15 bg-[#001036]/94 p-0.5 sm:p-1 text-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.48)] backdrop-blur-md"
      >
        <button
          type="button"
          onClick={() => switchOption('1')}
          aria-pressed={activeOption === '1'}
          className={`min-h-[32px] sm:min-h-[34px] rounded-full px-3.5 sm:px-3.5 py-1 text-[11px] sm:text-[11.5px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
            activeOption === '1'
              ? 'bg-[#feee00] text-[#141414] shadow-sm'
              : 'text-white/75 hover:text-white'
          }`}
        >
          Option 01
        </button>
        <button
          type="button"
          onClick={() => switchOption('2')}
          aria-pressed={activeOption === '2'}
          className={`min-h-[32px] sm:min-h-[34px] rounded-full px-3.5 sm:px-3.5 py-1 text-[11px] sm:text-[11.5px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
            activeOption === '2'
              ? 'bg-[#7bfa00] text-[#001036] shadow-sm'
              : 'text-white/75 hover:text-white'
          }`}
        >
          Option 02
        </button>
      </div>
    </>
  );
}
