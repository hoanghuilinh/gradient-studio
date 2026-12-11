import { useEffect, useState } from 'react';
import { GALLERY, type GalleryItem } from '../data/gallery';
import { FAMILIES, styleById, type Family } from '../data/styles';
import { renderThumb } from '../engine/renderer';
import type { Design } from '../state/design';
import { Icon } from './Icon';

interface Props {
  toDesign: (item: GalleryItem) => Design;
  onOpen: (item: GalleryItem) => void;
}

export function GalleryView({ toDesign, onOpen }: Props) {
  const [family, setFamily] = useState<Family | 'all'>('all');
  const [thumbs, setThumbs] = useState<Record<string, string>>({});

  // Draw thumbnails a few at a time so the page stays responsive.
  useEffect(() => {
    let cancelled = false;
    let i = 0;
    const next: Record<string, string> = {};
    const step = () => {
      if (cancelled) return;
      for (let k = 0; k < 4 && i < GALLERY.length; k++, i++) {
        const it = GALLERY[i];
        try { next[it.id] = renderThumb(toDesign(it), 560, 380); } catch { /* no WebGL */ }
      }
      setThumbs({ ...next });
      if (i < GALLERY.length) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    return () => { cancelled = true; };
  }, [toDesign]);

  const items = GALLERY.filter((g) => family === 'all' || styleById(g.style).family === family);

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Gallery</h2>
          <p>Starting points. Open one and everything stays editable.</p>
        </div>
        <div className="chips">
          {[{ id: 'all' as const, label: 'All' }, ...FAMILIES].map((f) => (
            <button key={f.id} className={`chip ${family === f.id ? 'is-on' : ''}`} onClick={() => setFamily(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      </div>
      <div className="card-grid">
        {items.map((it) => {
          const st = styleById(it.style);
          return (
            <button className="g-card" key={it.id} onClick={() => onOpen(it)}>
              <span className="g-thumb">
                {thumbs[it.id] && <img src={thumbs[it.id]} alt="" />}
                {st.pro && <span className="pro-mark"><Icon name="crown" size={12} fill /></span>}
                <span className="g-open">Open in studio</span>
              </span>
              <span className="g-meta">
                <strong>{it.name}</strong>
                <span>{st.name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
