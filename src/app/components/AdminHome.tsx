import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ADMIN_NAV_GROUPS, ALL_ADMIN_ITEMS, MODULE_NAMES } from '../navConfig';
import type { AppLanguage, WorkflowId } from '../types';
import { NavIcon } from './NavIcon';

interface AdminHomeProps {
  language: AppLanguage;
  selectedWorkflows: WorkflowId[];
  onNavigate: (pageId: string) => void;
  onOpenDispatcher: () => void;
}

export function AdminHome({
  language,
  selectedWorkflows,
  onNavigate,
  onOpenDispatcher,
}: AdminHomeProps) {
  const isAr = language === 'ar';
  const [query, setQuery] = useState('');

  const trimmed = query.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    if (!trimmed) return ADMIN_NAV_GROUPS;
    return ADMIN_NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.label.toLowerCase().includes(trimmed) ||
          item.labelAr.includes(trimmed) ||
          item.description.toLowerCase().includes(trimmed) ||
          group.title.toLowerCase().includes(trimmed) ||
          group.titleAr.includes(trimmed) ||
          `module ${item.moduleNumber}`.includes(trimmed),
      ),
    })).filter((g) => g.items.length > 0);
  }, [trimmed]);

  const totalMatches = filteredGroups.reduce((acc, g) => acc + g.items.length, 0);

  return (
    <div className="max-w-[1440px] mx-auto">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#52658a] mb-1">
            {isAr ? 'لوحة الإدارة · خريطة النظام الكاملة' : 'Admin Console · Full Platform Directory'}
          </p>
          <h1 className="app-display text-2xl sm:text-3xl font-bold text-[#001036] tracking-tight">
            {isAr ? 'الرئيسية' : 'Home'}
          </h1>
          <p className="text-sm text-[#52658a] mt-1 tabular-nums">
            {isAr
              ? `${ADMIN_NAV_GROUPS.length} مجموعات · ${ALL_ADMIN_ITEMS.length} صفحة · ${selectedWorkflows.length} مسارات مفعلة`
              : `${ADMIN_NAV_GROUPS.length} groups · ${ALL_ADMIN_ITEMS.length} pages · ${selectedWorkflows.length} active workflows`}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 text-[#647494] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isAr ? 'ابحث في 54 صفحة أو وحدة…' : 'Search all 54 pages or modules…'}
              aria-label={isAr ? 'البحث في صفحات الإدارة' : 'Search admin pages'}
              className="w-full h-10 ps-9 pe-8 rounded-lg border border-[#dce3ef] bg-white text-sm text-[#001036] placeholder:text-[#8997b3]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={isAr ? 'مسح البحث' : 'Clear search'}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-0.5 rounded text-[#647494] hover:text-[#001036] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenDispatcher}
            className="inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>{isAr ? 'فتح لوحة التوزيع' : 'Open Dispatcher'}</span>
            <ArrowRight className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Empty Search Result */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-xl bg-white border border-[#dce3ef] p-10 text-center">
          <p className="app-display text-base font-semibold text-[#001036]">
            {isAr ? 'لا توجد نتائج مطابقة' : 'No matching pages found'}
          </p>
          <p className="text-sm text-[#52658a] mt-1">
            {isAr
              ? `لم نجد أي صفحة تطابق "${query}".`
              : `No page matched "${query}". Try searching for "Orders", "Dispatching", or "Pricing".`}
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold cursor-pointer"
          >
            {isAr ? 'مسح البحث' : 'Clear search'}
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {trimmed && (
            <p className="text-xs font-medium text-[#52658a] tabular-nums">
              {isAr
                ? `عرض ${totalMatches} نتيجة مطابقة`
                : `Showing ${totalMatches} matching ${totalMatches === 1 ? 'page' : 'pages'}`}
            </p>
          )}

          {filteredGroups.map((group) => (
            <section key={group.id} aria-labelledby={`group-heading-${group.id}`}>
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#e3e9f4]">
                <div className="flex items-center gap-2 min-w-0">
                  <NavIcon name={group.iconKey} className="w-4 h-4 text-[#001036]" />
                  <h2
                    id={`group-heading-${group.id}`}
                    className="app-display text-base font-bold text-[#001036] truncate"
                  >
                    {isAr ? group.titleAr : group.title}
                  </h2>
                </div>
                <span className="text-xs text-[#647494] tabular-nums shrink-0">
                  {group.items.length} {isAr ? 'صفحات' : group.items.length === 1 ? 'page' : 'pages'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                {group.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="group text-start flex flex-col rounded-xl bg-white border border-[#e3e9f4] p-4 hover:border-[#001036]/40 hover:shadow-[0_10px_24px_-16px_rgba(0,16,54,0.2)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#001036]"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <span className="w-9 h-9 rounded-lg bg-[#f4f7fc] border border-[#e3e9f4] flex items-center justify-center text-[#001036] group-hover:bg-[#001036] group-hover:text-[#7bfa00] group-hover:border-[#001036] transition-colors shrink-0">
                        <NavIcon name={item.iconKey} className="w-4 h-4" />
                      </span>
                      <span
                        className={`text-[11px] font-mono font-semibold tabular-nums ${
                          item.built ? 'text-emerald-700' : 'text-[#647494]'
                        }`}
                      >
                        {item.built ? 'LIVE' : `M${item.moduleNumber}`}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-[#001036] leading-snug mb-1">
                      {isAr ? item.labelAr : item.label}
                    </h3>
                    <p className="text-xs text-[#52658a] leading-relaxed flex-1">
                      {item.description}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-[#edf2f9] flex items-center justify-between text-[11px] text-[#647494]">
                      <span className="truncate">{MODULE_NAMES[item.moduleNumber]}</span>
                      <ArrowRight
                        className={`w-3.5 h-3.5 text-[#001036] opacity-40 group-hover:opacity-100 transition-opacity shrink-0 ${isAr ? 'rotate-180' : ''}`}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
