import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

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
  canVideo: boolean;
  canCopyImage: boolean;
  onCopyImage: () => void;
  onPng: (size: ExportSize) => void;
  onVideo: (size: VideoSize) => void;
  onCss: () => void;
}

export function ExportMenu({ canVideo, canCopyImage, onCopyImage, onPng, onVideo, onCss }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  return (
    <div className="menu-wrap" ref={ref}>
      <button className="btn btn-primary" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu">
        <Icon name="download" size={16} /> Export <Icon name="chevron-down" size={14} />
      </button>
      {open && (
        <div className="menu" role="menu">
          <div className="menu-title">Image (PNG)</div>
          {SIZES.map((s) => (
            <button key={s.id} role="menuitem" className="menu-item" onClick={() => { setOpen(false); onPng(s); }}>
              <Icon name="image" size={16} />
              <span>{s.label}</span>
            </button>
          ))}
          {canCopyImage && (
            <button role="menuitem" className="menu-item" onClick={() => { setOpen(false); onCopyImage(); }}>
              <Icon name="copy" size={16} />
              <span>Copy image · 1920×1080</span>
            </button>
          )}
          {canVideo && (
            <>
              <div className="menu-sep" />
              <div className="menu-title">Video, moving</div>
              {VIDEO_SIZES.map((s) => (
                <button key={s.id} role="menuitem" className="menu-item" onClick={() => { setOpen(false); onVideo(s); }}>
                  <Icon name="video" size={16} />
                  <span>{s.label}</span>
                </button>
              ))}
            </>
          )}
          <div className="menu-sep" />
          <button role="menuitem" className="menu-item" onClick={() => { setOpen(false); onCss(); }}>
            <Icon name="code" size={16} />
            <span>CSS code</span>
          </button>
        </div>
      )}
    </div>
  );
}
