import {useState} from 'react';
import {Image as ImageIcon} from 'lucide-react';
import type {MediaAsset, ViewMode} from '../data/wireframeData';

interface MediaSlotProps {
  asset: MediaAsset;
  viewMode: ViewMode;
  className?: string;
  overlayCaption?: string;
}

export function MediaSlot({asset, viewMode, className = '', overlayCaption}: MediaSlotProps) {
  const [imageError, setImageError] = useState(false);

  if (viewMode === 'wireframe') {
    return (
      <div
        className={`relative overflow-hidden rounded-lg border border-dashed border-rule-strong bg-[#efefe9] flex flex-col justify-between p-5 ${asset.aspectClass} ${className}`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full text-ink/10"
        >
          <line x1="0" y1="0" x2="100" y2="100" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          <line x1="100" y1="0" x2="0" y2="100" stroke="currentColor" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="relative z-10 flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="font-mono tabular-nums text-ink">{asset.ratioLabel}</span>
          <span className="text-ink-subtle">Custom Editorial Asset</span>
        </div>

        <div className="relative z-10 max-w-md bg-[#efefe9]/90 py-2">
          <div className="flex items-center gap-2 text-ink mb-1">
            <ImageIcon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
            <p className="text-sm font-medium">{asset.slotTitle}</p>
          </div>
          <p className="text-xs leading-relaxed text-ink-muted">{asset.artDirection}</p>
        </div>

        <div className="relative z-10 text-xs font-mono text-ink-subtle">
          Toggle Visual Preview above to inspect rendered photography
        </div>
      </div>
    );
  }

  if (imageError) {
    return (
      <div
        className={`relative overflow-hidden rounded-lg border border-rule bg-gradient-to-br from-[#e7ecf2] to-[#f4f6f8] flex flex-col items-center justify-center p-6 text-center ${asset.aspectClass} ${className}`}
      >
        <ImageIcon className="h-7 w-7 text-ink-subtle mb-2" aria-hidden="true" />
        <p className="text-sm font-medium text-ink">{asset.slotTitle}</p>
        <p className="text-xs text-ink-muted mt-1 max-w-xs">{asset.artDirection}</p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-lg border border-rule bg-[#e9edf2] ${asset.aspectClass} ${className}`}>
      <img
        src={asset.src}
        alt={asset.alt}
        referrerPolicy="no-referrer"
        onError={() => setImageError(true)}
        className="h-full w-full object-cover transition-transform duration-300"
      />
      {overlayCaption ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pb-3 pt-10">
          <p className="text-xs font-medium text-white">{overlayCaption}</p>
        </div>
      ) : null}
    </div>
  );
}
