import type {ViewMode} from '../data/wireframeData';

interface SectionMetaProps {
  index: string;
  title: string;
  buyerQuestion: string;
  rationale: string;
  showNotes: boolean;
  viewMode: ViewMode;
}

export function SectionMeta({
  index,
  title,
  buyerQuestion,
  rationale,
  showNotes,
  viewMode,
}: SectionMetaProps) {
  if (!showNotes) {
    return null;
  }

  return (
    <div
      className={`mb-6 flex flex-col gap-1.5 pb-3 border-b text-xs leading-relaxed ${
        viewMode === 'wireframe'
          ? 'border-dashed border-rule-strong text-ink-muted'
          : 'border-rule text-ink-muted'
      }`}
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="font-mono tabular-nums text-ink font-medium">Section {index}</span>
        <span aria-hidden="true">·</span>
        <span className="font-medium text-ink">{title}</span>
        <span aria-hidden="true">·</span>
        <span>Buyer question: “{buyerQuestion}”</span>
      </div>
      <p className="max-w-3xl text-ink-subtle">
        <span className="font-medium text-ink-muted">UX logic:</span> {rationale}
      </p>
    </div>
  );
}
