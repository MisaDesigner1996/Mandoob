import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface AppModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: ReactNode;
  footer?: ReactNode;
}

const SIZE_CLASSES: Record<NonNullable<AppModalProps['size']>, string> = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export function AppModal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  children,
  footer,
}: AppModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-modal-title"
    >
      <div
        className="modal-backdrop-anim fixed inset-0 bg-[#001036]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`modal-card-anim relative w-full ${SIZE_CLASSES[size]} max-h-[88vh] flex flex-col bg-white rounded-xl border border-[#dce3ef] shadow-[0_24px_60px_-16px_rgba(0,16,54,0.28)] overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#e8edf5]">
          <div className="min-w-0">
            <h2 id="app-modal-title" className="app-display text-lg font-semibold text-[#001036]">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-sm text-[#52658a]">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center text-[#52658a] hover:text-[#001036] hover:bg-[#eef2f9] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t border-[#e8edf5] bg-[#f8fafd]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
