import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './icon';
import { btnPrimary, iconBtn } from '@/lib/ui';

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  // Focus moves into the dialog on open and back to where it was on close.
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    boxRef.current?.querySelector<HTMLElement>('button')?.focus();
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('keydown', esc);
      back?.focus?.();
    };
  }, []);
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={boxRef}
        className="w-full max-w-lg rounded-2xl border border-border bg-popover p-5 text-popover-foreground shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className={iconBtn} onClick={onClose} aria-label="Close">
            <Icon name="xmark" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CssDialog({ css, exact, onClose, onCopy }: { css: string; exact: boolean; onClose: () => void; onCopy: () => void }) {
  return (
    <Dialog title="CSS code" onClose={onClose}>
      <p className="mb-3 text-sm text-muted-foreground">
        {exact
          ? 'This CSS draws exactly what you see on the canvas.'
          : 'This style is drawn with WebGL, so the CSS is a close match, not an exact copy. Export a PNG for the exact look.'}
      </p>
      <pre className="max-h-72 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs whitespace-pre-wrap break-all" tabIndex={0}>{css}</pre>
      <div className="mt-4 flex justify-end">
        <button className={btnPrimary} onClick={onCopy}>
          <Icon name="copy" /> Copy CSS
        </button>
      </div>
    </Dialog>
  );
}
