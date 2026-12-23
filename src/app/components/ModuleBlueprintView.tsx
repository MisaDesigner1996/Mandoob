import { useState } from 'react';
import { ArrowLeft, Layers, SlidersHorizontal, SquareStack } from 'lucide-react';
import { MODULE_NAMES } from '../navConfig';
import type {
  ActiveFilter,
  AdminNavItem,
  AppLanguage,
  ColumnDefinition,
  FilterFieldConfig,
} from '../types';
import {
  EditColumnsModal,
  FilterBar,
  PageHeader,
  PaginationBar,
} from './DataPrimitives';
import { NavIcon } from './NavIcon';
import { useToast } from './ToastContext';

interface ModuleBlueprintViewProps {
  item: AdminNavItem;
  language: AppLanguage;
  onBackHome: () => void;
}

export function ModuleBlueprintView({
  item,
  language,
  onBackHome,
}: ModuleBlueprintViewProps) {
  const isAr = language === 'ar';
  const { pushToast } = useToast();

  const filterFields: FilterFieldConfig[] = (item.plannedFilters ?? ['Search', 'Status', 'Date range']).map(
    (label, idx) => ({
      key: `f-${idx}`,
      label,
      type: label.toLowerCase() === 'status' ? 'select' : 'text',
      options:
        label.toLowerCase() === 'status'
          ? [
              { value: 'Active', label: 'Active' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Archived', label: 'Archived' },
            ]
          : undefined,
    }),
  );

  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [columns, setColumns] = useState<ColumnDefinition[]>([
    { key: 'code', label: 'Code / ID', visible: true, locked: true },
    { key: 'name', label: 'Name', visible: true },
    { key: 'status', label: 'Status', visible: true },
    { key: 'zone', label: 'Zone', visible: true },
    { key: 'updatedAt', label: 'Updated At', visible: true },
  ]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  const moduleTitle = MODULE_NAMES[item.moduleNumber] ?? `Module ${item.moduleNumber}`;
  const visibleCols = columns.filter((c) => c.visible);

  return (
    <div className="max-w-[1440px] mx-auto">
      <PageHeader
        title={isAr ? item.labelAr : item.label}
        breadcrumb={item.breadcrumb}
        onBreadcrumbClick={(crumb) => {
          if (crumb === 'Home') onBackHome();
        }}
        learnLinks={item.learnLinks ?? [`Overview of ${item.label}`, `Best practices for ${moduleTitle}`]}
        onLearnClick={(topic) =>
          pushToast({
            type: 'info',
            title: topic,
            description: 'Interactive documentation opens with this module release.',
          })
        }
        onOpenColumns={() => setColumnsOpen(true)}
        onExport={() =>
          pushToast({
            type: 'success',
            title: `Export preview ready for ${item.label}`,
            description: `Full CSV export activates in Module ${item.moduleNumber}.`,
          })
        }
        primaryAction={{
          label: 'New',
          onClick: () =>
            pushToast({
              type: 'info',
              title: `Scheduled for Module ${item.moduleNumber}`,
              description: `${moduleTitle} is queued next after Module 1.`,
            }),
        }}
      />

      {/* Interactive Reusable FilterBar Preview */}
      <FilterBar
        fields={filterFields}
        activeFilters={activeFilters}
        onApplyFilter={(next) =>
          setActiveFilters((prev) => [...prev.filter((f) => f.key !== next.key), next])
        }
        onRemoveFilter={(key) =>
          setActiveFilters((prev) => prev.filter((f) => f.key !== key))
        }
        onClearAll={() => setActiveFilters([])}
      />

      {/* Main Container: Reusable Table Shell + Module Scope */}
      <div className="rounded-xl bg-white border border-[#dce3ef] overflow-hidden">
        {/* Table Header demonstrating EditColumnsModal live update */}
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-[#e8edf5] bg-[#f8fafd]">
                {visibleCols.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 text-start text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52658a] whitespace-nowrap"
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
          </table>
        </div>

        {/* Clean Empty / Blueprint State */}
        <div className="px-6 py-10 sm:py-12 max-w-3xl mx-auto text-center">
          <div className="w-12 h-12 mx-auto rounded-xl bg-[#001036] text-[#7bfa00] flex items-center justify-center mb-4">
            <NavIcon name={item.iconKey} className="w-6 h-6" />
          </div>
          <p className="font-mono text-xs font-semibold text-[#52658a] mb-1">
            Module {item.moduleNumber} · {moduleTitle}
          </p>
          <h2 className="app-display text-xl font-bold text-[#001036]">
            {isAr ? `${item.labelAr} جاهزة للبناء في الوحدة ${item.moduleNumber}` : `${item.label} is ready to build in Module ${item.moduleNumber}`}
          </h2>
          <p className="text-sm text-[#52658a] mt-2 leading-relaxed max-w-xl mx-auto">
            {item.description} The reusable header, Learn dropdown, filter chips, column editor, and pagination controls above are already live in Module 1.
          </p>

          {(item.plannedScreens?.length || item.plannedModals?.length) && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
              {item.plannedScreens && item.plannedScreens.length > 0 && (
                <div className="rounded-xl bg-[#f4f7fc] border border-[#e3e9f4] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#001036] mb-2">
                    <Layers className="w-3.5 h-3.5 text-[#52658a]" />
                    Planned screens &amp; tabs
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#475569]">
                    {item.plannedScreens.map((s) => (
                      <li key={s} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#001036] shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {item.plannedModals && item.plannedModals.length > 0 && (
                <div className="rounded-xl bg-[#f4f7fc] border border-[#e3e9f4] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#001036] mb-2">
                    <SquareStack className="w-3.5 h-3.5 text-[#52658a]" />
                    Planned modals &amp; actions
                  </div>
                  <ul className="space-y-1.5 text-xs text-[#475569]">
                    {item.plannedModals.map((m) => (
                      <li key={m} className="flex items-start gap-2">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#001036] shrink-0" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-semibold text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
            >
              <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? 'rotate-180' : ''}`} />
              {isAr ? 'العودة إلى الرئيسية' : 'Back to Admin Home'}
            </button>
            <button
              type="button"
              onClick={() => setColumnsOpen(true)}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Test Edit Columns
            </button>
          </div>
        </div>

        {/* Reusable Single-Line Pagination Bar */}
        <PaginationBar
          total={0}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </div>

      <EditColumnsModal
        open={columnsOpen}
        onClose={() => setColumnsOpen(false)}
        columns={columns}
        onSave={(next) => {
          setColumns(next);
          pushToast({
            type: 'success',
            title: 'Column layout updated',
            description: `${next.filter((c) => c.visible).length} of ${next.length} columns visible.`,
          });
        }}
      />
    </div>
  );
}
