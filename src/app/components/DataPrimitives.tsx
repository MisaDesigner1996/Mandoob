import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  RotateCcw,
  Settings2,
  X,
} from 'lucide-react';
import type { ActiveFilter, ColumnDefinition, FilterFieldConfig } from '../types';
import { AppModal } from './AppModal';

interface PageHeaderProps {
  title: string;
  breadcrumb: string[];
  onBreadcrumbClick?: (crumb: string, index: number) => void;
  learnLinks?: string[];
  onLearnClick?: (topic: string) => void;
  onOpenColumns?: () => void;
  onExport?: () => void;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  extraActions?: ReactNode;
}

export function PageHeader({
  title,
  breadcrumb,
  onBreadcrumbClick,
  learnLinks,
  onLearnClick,
  onOpenColumns,
  onExport,
  primaryAction,
  extraActions,
}: PageHeaderProps) {
  const [learnOpen, setLearnOpen] = useState(false);
  const learnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!learnOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (learnRef.current && !learnRef.current.contains(e.target as Node)) {
        setLearnOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLearnOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [learnOpen]);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
      <div className="min-w-0">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#647494]">
          {breadcrumb.map((crumb, idx) => {
            const isLast = idx === breadcrumb.length - 1;
            return (
              <span key={`${crumb}-${idx}`} className="inline-flex items-center gap-1.5">
                {idx > 0 && <span aria-hidden="true">/</span>}
                {isLast || !onBreadcrumbClick ? (
                  <span className={isLast ? 'text-[#001036] font-medium' : ''}>{crumb}</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onBreadcrumbClick(crumb, idx)}
                    className="hover:text-[#001036] transition-colors cursor-pointer"
                  >
                    {crumb}
                  </button>
                )}
              </span>
            );
          })}
        </nav>
        <h1 className="app-display mt-1 text-2xl font-bold text-[#001036] tracking-tight truncate">
          {title}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {learnLinks && learnLinks.length > 0 && (
          <div className="relative" ref={learnRef}>
            <button
              type="button"
              onClick={() => setLearnOpen((o) => !o)}
              aria-expanded={learnOpen}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
              Learn
              <ChevronDown className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
            </button>
            {learnOpen && (
              <div className="absolute end-0 mt-1.5 w-72 rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.22)] py-1.5 z-40">
                <p className="px-3.5 py-1.5 text-[11px] font-semibold text-[#647494]">
                  Guides &amp; documentation
                </p>
                {learnLinks.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setLearnOpen(false);
                      onLearnClick?.(topic);
                    }}
                    className="w-full text-start flex items-start gap-2.5 px-3.5 py-2 text-xs text-[#001036] hover:bg-[#f4f7fc] transition-colors cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5 mt-0.5 text-[#52658a] shrink-0" aria-hidden="true" />
                    <span>{topic}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {onOpenColumns && (
          <button
            type="button"
            onClick={onOpenColumns}
            title="Edit columns"
            aria-label="Edit columns"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#dce3ef] bg-white text-[#52658a] hover:text-[#001036] hover:bg-[#f1f5fc] transition-colors cursor-pointer"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        )}

        {onExport && (
          <button
            type="button"
            onClick={onExport}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f1f5fc] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#52658a]" aria-hidden="true" />
            Export
          </button>
        )}

        {extraActions}

        {primaryAction && (
          <button
            type="button"
            onClick={primaryAction.onClick}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            {primaryAction.label}
          </button>
        )}
      </div>
    </div>
  );
}

interface FilterBarProps {
  fields: FilterFieldConfig[];
  activeFilters: ActiveFilter[];
  onApplyFilter: (filter: ActiveFilter) => void;
  onRemoveFilter: (key: string) => void;
  onClearAll: () => void;
}

export function FilterBar({
  fields,
  activeFilters,
  onApplyFilter,
  onRemoveFilter,
  onClearAll,
}: FilterBarProps) {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [draftValue, setDraftValue] = useState('');
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!openKey) return;
    const onOutside = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenKey(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenKey(null);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [openKey]);

  const handleOpen = (field: FilterFieldConfig) => {
    if (openKey === field.key) {
      setOpenKey(null);
      return;
    }
    const existing = activeFilters.find((f) => f.key === field.key);
    setDraftValue(existing?.value ?? '');
    setOpenKey(field.key);
  };

  const handleApply = (field: FilterFieldConfig) => {
    const trimmed = draftValue.trim();
    if (!trimmed) {
      onRemoveFilter(field.key);
    } else {
      onApplyFilter({ key: field.key, label: field.label, value: trimmed });
    }
    setOpenKey(null);
  };

  return (
    <div ref={barRef} className="flex flex-wrap items-center gap-2 mb-4">
      {fields.map((field) => {
        const active = activeFilters.find((f) => f.key === field.key);
        const isOpen = openKey === field.key;

        return (
          <div key={field.key} className="relative">
            <button
              type="button"
              onClick={() => handleOpen(field)}
              className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'border-[#001036] bg-[#001036] text-white'
                  : 'border-[#dce3ef] bg-white text-[#415375] hover:border-[#b7c4dc] hover:text-[#001036]'
              }`}
            >
              {!active && <Plus className="w-3 h-3 text-[#647494]" aria-hidden="true" />}
              <span>{field.label}</span>
              {active && (
                <>
                  <span className="text-white/50">|</span>
                  <span className="text-[#7bfa00] font-semibold max-w-[120px] truncate">
                    {active.value}
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Remove ${field.label} filter`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFilter(field.key);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        e.preventDefault();
                        onRemoveFilter(field.key);
                      }
                    }}
                    className="ms-0.5 rounded hover:bg-white/20 p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </span>
                </>
              )}
            </button>

            {isOpen && (
              <div className="absolute start-0 mt-1.5 w-64 rounded-xl bg-white border border-[#dce3ef] shadow-[0_18px_40px_-14px_rgba(0,16,54,0.24)] p-3.5 z-40">
                <label className="block text-xs font-semibold text-[#001036] mb-1.5">
                  {field.type === 'select' ? `Select ${field.label}` : `${field.label} contains`}
                </label>
                {field.type === 'select' && field.options ? (
                  <select
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    className="w-full h-9 px-2.5 rounded-lg border border-[#cfd8e8] bg-white text-sm text-[#001036]"
                  >
                    <option value="">All</option>
                    {field.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    autoFocus
                    value={draftValue}
                    onChange={(e) => setDraftValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleApply(field);
                    }}
                    placeholder={field.placeholder ?? `Filter by ${field.label.toLowerCase()}…`}
                    className="w-full h-9 px-3 rounded-lg border border-[#cfd8e8] text-sm text-[#001036] placeholder:text-[#8997b3]"
                  />
                )}
                <div className="flex items-center justify-end gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => setOpenKey(null)}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-[#52658a] hover:bg-[#f1f5fc] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApply(field)}
                    className="h-8 px-3.5 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {activeFilters.length > 0 && (
        <button
          type="button"
          onClick={onClearAll}
          className="h-8 px-2.5 text-xs font-semibold text-[#52658a] hover:text-[#001036] underline underline-offset-2 cursor-pointer whitespace-nowrap"
        >
          Clear filters ({activeFilters.length})
        </button>
      )}
    </div>
  );
}

interface EditColumnsModalProps {
  open: boolean;
  onClose: () => void;
  columns: ColumnDefinition[];
  onSave: (next: ColumnDefinition[]) => void;
}

export function EditColumnsModal({ open, onClose, columns, onSave }: EditColumnsModalProps) {
  const [draft, setDraft] = useState<ColumnDefinition[]>(columns);

  useEffect(() => {
    if (open) setDraft(columns);
  }, [open, columns]);

  const toggle = (key: string) => {
    setDraft((prev) =>
      prev.map((c) => (c.key === key && !c.locked ? { ...c, visible: !c.visible } : c))
    );
  };

  const resetAll = () => {
    setDraft((prev) => prev.map((c) => ({ ...c, visible: true })));
  };

  return (
    <AppModal
      open={open}
      onClose={onClose}
      title="Edit columns"
      description="Choose which columns appear in this table view."
      size="md"
      footer={
        <>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 me-auto h-9 px-3 rounded-lg text-xs font-medium text-[#52658a] hover:text-[#001036] hover:bg-[#eef2f9] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Show all
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] hover:bg-[#f4f7fc] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(draft);
              onClose();
            }}
            className="h-9 px-4 rounded-lg bg-[#001036] text-[#7bfa00] text-xs font-semibold hover:bg-[#0b1f4d] cursor-pointer"
          >
            Save layout
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {draft.map((col) => (
          <label
            key={col.key}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border transition-colors ${
              col.locked
                ? 'border-[#e8edf5] bg-[#f8fafd] opacity-70 cursor-not-allowed'
                : col.visible
                ? 'border-[#001036]/25 bg-[#f2f6fd] cursor-pointer'
                : 'border-[#e2e8f2] bg-white hover:bg-[#f8fafd] cursor-pointer'
            }`}
          >
            <input
              type="checkbox"
              checked={col.visible}
              disabled={col.locked}
              onChange={() => toggle(col.key)}
              className="w-4 h-4 rounded accent-[#001036]"
            />
            <span className="text-sm font-medium text-[#001036] truncate">{col.label}</span>
            {col.locked && (
              <span className="ms-auto text-[11px] text-[#647494]">Required</span>
            )}
          </label>
        ))}
      </div>
    </AppModal>
  );
}

interface PaginationBarProps {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function PaginationBar({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-[#e8edf5] bg-white text-xs text-[#52658a]">
      <div className="flex items-center gap-2 whitespace-nowrap">
        <span>Show</span>
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            onPageChange(1);
          }}
          className="h-8 px-2 rounded-lg border border-[#dce3ef] bg-white text-xs font-medium text-[#001036] tabular-nums"
        >
          {[15, 25, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
        <span>entries</span>
        <span className="text-[#cbd5e1] mx-1">·</span>
        <span className="tabular-nums">
          Showing <strong className="font-semibold text-[#001036]">{start}</strong>–
          <strong className="font-semibold text-[#001036]">{end}</strong> of{' '}
          <strong className="font-semibold text-[#001036]">{total}</strong>
        </span>
      </div>

      <div className="flex items-center gap-1.5 self-start sm:self-auto">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-[#001036] font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f4f7fc] cursor-pointer whitespace-nowrap"
        >
          <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Prev
        </button>
        <span className="h-8 min-w-[32px] px-2 inline-flex items-center justify-center rounded-lg bg-[#001036] text-[#7bfa00] font-semibold tabular-nums">
          {page}
        </span>
        <span className="px-1 text-[#7486a8] tabular-nums">/ {totalPages}</span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-[#dce3ef] bg-white text-[#001036] font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#f4f7fc] cursor-pointer whitespace-nowrap"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
