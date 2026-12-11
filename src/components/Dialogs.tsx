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

export function ProDialog({ reason, onClose, onUpgrade }: { reason: string; onClose: () => void; onUpgrade: () => void }) {
  return (
    <Dialog title="Unlock Pro" onClose={onClose}>
      <p className="dialog-lead">{reason}</p>
      <ul className="pro-list">
        <li><Icon name="check" size={16} /> All 34 styles, including Aurora, Silk, Melt, Kasane and Rang</li>
        <li><Icon name="check" size={16} /> 4K and 5K exports</li>
        <li><Icon name="check" size={16} /> Unlimited saved gradients</li>
      </ul>
      <div className="dialog-actions">
        <button className="btn" onClick={onClose}>Not now</button>
        <button className="btn btn-primary" onClick={onUpgrade}>
          <Icon name="crown" size={16} fill /> Upgrade to Pro
        </button>
      </div>
    </Dialog>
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
