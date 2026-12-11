import { useEffect, type ReactNode } from 'react';
import { Icon } from './Icon';

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label={title}>
        <div className="dialog-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="xmark" size={16} />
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
      <p className="dialog-lead">
        {exact
          ? 'This CSS draws exactly what you see on the canvas.'
          : 'This style is drawn with WebGL, so the CSS is a close match, not an exact copy. Export a PNG for the exact look.'}
      </p>
      <pre className="code">{css}</pre>
      <div className="dialog-actions">
        <button className="btn btn-primary" onClick={onCopy}>
          <Icon name="copy" size={16} /> Copy CSS
        </button>
      </div>
    </Dialog>
  );
}
