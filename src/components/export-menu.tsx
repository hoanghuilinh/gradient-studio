import { useEffect, useRef, useState } from 'react';
import { Icon } from './icon';
import { btnPrimary } from '@/lib/ui';

export interface ExportSize {
  id: string;
  label: string;
  w: number;
  h: number;
}

export const SIZES: ExportSize[] = [
  { id: 'canvas', label: 'Same as canvas', w: 0, h: 0 },
  { id: 'hd', label: 'Desktop · 1920×1080', w: 1920, h: 1080 },
  { id: 'phone', label: 'Phone · 1179×2556', w: 1179, h: 2556 },
  { id: 'square', label: 'Square · 2048×2048', w: 2048, h: 2048 },
  { id: '4k', label: '4K · 3840×2160', w: 3840, h: 2160 },
  { id: '5k', label: '5K · 5120×2880', w: 5120, h: 2880 },
];

export const COPY_SIZES: ExportSize[] = [
  { id: 'c-canvas', label: 'Same as canvas', w: 0, h: 0 },
  { id: 'c-hd', label: 'Wide · 1920×1080', w: 1920, h: 1080 },
  { id: 'c-square', label: 'Square · 1080×1080', w: 1080, h: 1080 },
];

export interface VideoSize {
  id: string;
  label: string;
  w: number;
  h: number;
  seconds: number;
}

export const VIDEO_SIZES: VideoSize[] = [
  { id: 'v720', label: '720p · 6 seconds', w: 1280, h: 720, seconds: 6 },
  { id: 'v1080', label: '1080p · 10 seconds', w: 1920, h: 1080, seconds: 10 },
  { id: 'vphone', label: 'Phone · 1080×1920 · 10 s', w: 1080, h: 1920, seconds: 10 },
];

interface Props {
  /** Open below the button (header) or above it (phone action bar). */
  side: 'down' | 'up';
  canVideo: boolean;
  canCopyImage: boolean;
  /** The size Cmd/Ctrl+C copies; marked with the shortcut in the menu. */
  copySize: string;
  shortcut: string;
  onCopyImage: (size: ExportSize) => void;
  onPng: (size: ExportSize) => void;
  onVideo: (size: VideoSize) => void;
  onCss: () => void;
}

const item = 'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none';
const title = 'px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground';
const sep = 'my-1 h-px bg-border';

// Step 3 of docs/ke-hoach-v2.md replaces this menu with the Export dialog.
export function ExportMenu({ side, canVideo, canCopyImage, copySize, shortcut, onCopyImage, onPng, onVideo, onCss }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    ref.current?.querySelector<HTMLElement>('[role=menuitem]')?.focus();
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        ref.current?.querySelector<HTMLElement>('[aria-haspopup]')?.focus();
      }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role=menuitem]') ?? [])];
      const at = items.indexOf(document.activeElement as HTMLElement);
      if (at < 0) return;
      e.preventDefault();
      items[(at + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus();
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', key);
    };
  }, [open]);

  const pick = (fn: () => void) => () => { setOpen(false); fn(); };

  return (
    <div className="relative" ref={ref}>
      <button className={btnPrimary} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <Icon name="download" /> Export <Icon name="chevron-down" size={14} />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Export"
          className={`absolute right-0 z-40 max-h-[min(70svh,640px)] w-72 overflow-y-auto rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-2xl ${side === 'down' ? 'top-full mt-2' : 'bottom-full mb-2'}`}
        >
          <div className={title}>Image (PNG)</div>
          {SIZES.map((s) => (
            <button key={s.id} role="menuitem" className={item} onClick={pick(() => onPng(s))}>
              <Icon name="image" /> <span>{s.label}</span>
            </button>
          ))}
          {canCopyImage && (
            <>
              <div className={sep} />
              <div className={title}>Copy image, paste anywhere</div>
              {COPY_SIZES.map((s) => (
                <button key={s.id} role="menuitem" className={item} onClick={pick(() => onCopyImage(s))}>
                  <Icon name="copy" /> <span className="flex-1">{s.label}</span>
                  {s.id === copySize && (
                    <kbd className="rounded-md border border-border px-1.5 py-0.5 text-xs font-medium" aria-label={`Shortcut ${shortcut}`}>{shortcut}</kbd>
                  )}
                </button>
              ))}
            </>
          )}
          {canVideo && (
            <>
              <div className={sep} />
              <div className={title}>Video, moving</div>
              {VIDEO_SIZES.map((s) => (
                <button key={s.id} role="menuitem" className={item} onClick={pick(() => onVideo(s))}>
                  <Icon name="video" /> <span>{s.label}</span>
                </button>
              ))}
            </>
          )}
          <div className={sep} />
          <button role="menuitem" className={item} onClick={pick(onCss)}>
            <Icon name="code" /> <span>CSS code</span>
          </button>
        </div>
      )}
    </div>
  );
}
