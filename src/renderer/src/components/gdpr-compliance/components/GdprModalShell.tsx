import React, { useRef } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTitle,
  DialogDescription,
} from '../../ui/dialog';
import { cn } from '../../../lib/utils';

interface Props {
  /** Tailwind classes for the coloured header band */
  headerClassName: string;
  /** Icon rendered in the left badge of the header */
  icon: React.ReactNode;
  /** Modal title text */
  title: string;
  /** Subtitle / description text */
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}

/**
 * Reusable accessible modal shell for all GDPR detail modals.
 * Pattern mirrors CriterionDetailModal — Radix Dialog, Escape handling,
 * focus trap, scrollable body, close button only (no export).
 */
const GdprModalShell: React.FC<Props> = ({
  headerClassName,
  icon,
  title,
  subtitle,
  onClose,
  children,
}) => {
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogPortal>
        <DialogOverlay className="bg-black/50" />
        <DialogPrimitive.Content
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            scrollBodyRef.current?.focus();
          }}
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
          className={cn(
            'fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%]',
            'bg-white rounded-2xl shadow-2xl',
            'w-[calc(100%-2rem)] max-w-4xl max-h-[90vh]',
            'flex flex-col overflow-hidden focus:outline-none',
          )}
        >
          {/* ── Coloured header ── */}
          <div className={cn('text-white px-6 py-5 flex-shrink-0', headerClassName)}>
            <div className="flex items-start justify-between gap-4">
              {/* Left: icon badge + title */}
              <div className="flex items-start gap-3">
                <div
                  className="shrink-0 w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center"
                  aria-hidden="true"
                >
                  {icon}
                </div>
                <div>
                  <DialogTitle className="text-lg font-bold text-white">{title}</DialogTitle>
                  <DialogDescription className="text-white/80 text-sm mt-0.5">
                    {subtitle}
                  </DialogDescription>
                </div>
              </div>

              {/* Close button */}
              <button
                type="button"
                onClick={(event) => { if (event.detail > 0) onClose(); }}
                className="shrink-0 p-1.5 hover:bg-white/20 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/60"
                aria-label="Close modal"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* ── Scrollable body ── */}
          <div
            ref={scrollBodyRef}
            tabIndex={-1}
            className="flex-1 overflow-y-auto p-6 space-y-5 focus:outline-none"
          >
            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
};

export default GdprModalShell;
