// Gallery, Palettes, Saved and What's new, restyled with Tailwind. Step 4 of
// docs/ke-hoach-v2.md reworks them (Saved as a sheet, What's new as a popover).
import { useEffect, useState, type ReactNode } from 'react';
import { CHANGELOG } from '@/data/changelog';
import { GALLERY, type GalleryItem } from '@/data/gallery';
import { PALETTES, type Palette } from '@/data/palettes';
import { FAMILIES, styleById, type Family } from '@/data/styles';
import { wantsLightText } from '@/engine/color';
import { renderThumb } from '@/engine/renderer';
import type { Design, SavedItem } from '@/state/design';
import { Icon } from './icon';
import { btn, btnPrimary, chip, focusRing, iconBtn } from '@/lib/ui';

function Page({ title, lead, side, children }: { title: string; lead: string; side?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{lead}</p>
        </div>
        {side}
      </div>
      {children}
    </div>
  );
}

/* ---------- Gallery ---------- */

export function GalleryView({ toDesign, onOpen }: { toDesign: (item: GalleryItem) => Design; onOpen: (item: GalleryItem) => void }) {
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
    <Page
      title="Gallery"
      lead="Starting points. Open one and everything stays editable."
      side={
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter gallery">
          {[{ id: 'all' as const, label: 'All' }, ...FAMILIES].map((f) => (
            <button key={f.id} aria-pressed={family === f.id} className={chip(family === f.id)} onClick={() => setFamily(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
        {items.map((it) => (
          <button className={`g-card group flex flex-col gap-2 rounded-2xl text-left ${focusRing}`} key={it.id} onClick={() => onOpen(it)}>
            <span className="relative block aspect-[56/38] overflow-hidden rounded-2xl bg-muted shadow-[0_0_0_1px_var(--border)]">
              {thumbs[it.id] && <img src={thumbs[it.id]} alt="" className="block size-full object-cover" />}
              <span className="absolute right-3 bottom-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-neutral-950 opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                Open in Studio
              </span>
            </span>
            <span className="flex flex-col px-1">
              <strong className="text-sm font-semibold">{it.name}</strong>
              <span className="text-xs text-muted-foreground">{styleById(it.style).name}</span>
            </span>
          </button>
        ))}
      </div>
    </Page>
  );
}

/* ---------- Palettes ---------- */

export function PaletteView({ current, onUse, onCopy }: { current: string; onUse: (p: Palette) => void; onCopy: (text: string, msg: string) => void }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (hex: string) => {
    onCopy(hex, `${hex} copied`);
    setCopied(hex);
    setTimeout(() => setCopied((c) => (c === hex ? null : c)), 1200);
  };

  return (
    <Page title="Palettes" lead="Click a colour to copy its hex code. Use a palette to send it to the Studio.">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-5">
        {PALETTES.map((p) => {
          const on = current === p.name;
          return (
            <div className={`flex flex-col gap-3 rounded-2xl border bg-card p-4 ${on ? 'border-foreground' : 'border-border'}`} key={p.id}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">{p.name}</h3>
                <div className="flex items-center gap-1">
                  <button
                    className={`inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground ${focusRing}`}
                    onClick={() => onCopy(p.colours.map((c) => c.hex).join(', '), 'All hex codes copied')}
                  >
                    <Icon name="copy" size={14} /> Copy all
                  </button>
                  <button className={`${btn} h-8 text-xs`} onClick={() => onUse(p)}>
                    {on ? <><Icon name="check" size={14} /> In use</> : 'Use in Studio'}
                  </button>
                </div>
              </div>
              <div className="flex h-28 overflow-hidden rounded-xl">
                {p.colours.map((c) => {
                  const light = wantsLightText(c.hex);
                  return (
                    <button
                      key={c.hex}
                      className={`flex flex-1 items-end p-1.5 ${focusRing} focus-visible:-outline-offset-4`}
                      style={{ background: c.hex }}
                      onClick={() => copy(c.hex)}
                      aria-label={`Copy ${c.name} ${c.hex}`}
                    >
                      {/* Words sit on a frosted chip so they read on any colour. */}
                      <span className={`flex min-w-0 flex-col rounded-md px-1.5 py-1 text-left text-[11px] leading-tight backdrop-blur ${light ? 'bg-black/45 text-white' : 'bg-white/70 text-neutral-950'}`}>
                        <span className="truncate font-medium">{c.name}</span>
                        <span className="font-mono">{copied === c.hex ? 'Copied' : c.hex}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Page>
  );
}

/* ---------- Saved ---------- */

export function SavedView({ items, onOpen, onDelete, onBack }: { items: SavedItem[]; onOpen: (item: SavedItem) => void; onDelete: (id: string) => void; onBack: () => void }) {
  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-sm flex-col items-center gap-3 px-4 py-20 text-center">
        <span className="text-muted-foreground"><Icon name="bookmark" size={40} /></span>
        <h2 className="text-xl font-semibold">Nothing saved yet</h2>
        <p className="text-sm text-muted-foreground">Press Save in the Studio and your gradients will wait for you here.</p>
        <button className={`${btnPrimary} mt-2`} onClick={onBack}>Back to Studio</button>
      </div>
    );
  }
  return (
    <Page title="Saved" lead="Gradients you saved on this device.">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5">
        {items.map((it) => (
          <div className="flex flex-col gap-2" key={it.id}>
            <button className={`block aspect-[8/5] overflow-hidden rounded-2xl bg-muted shadow-[0_0_0_1px_var(--border)] ${focusRing}`} onClick={() => onOpen(it)} aria-label={`Open ${it.name}`}>
              {it.thumb && <img src={it.thumb} alt="" className="block size-full object-cover" />}
            </button>
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex min-w-0 flex-col">
                <strong className="truncate text-sm font-semibold">{it.name}</strong>
                <span className="text-xs text-muted-foreground">{styleById(it.design.style).name} · {new Date(it.savedAt).toLocaleDateString()}</span>
              </div>
              <button className={iconBtn} onClick={() => onDelete(it.id)} aria-label={`Delete ${it.name}`}>
                <Icon name="trash" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );
}

/* ---------- What's new ---------- */

const TAG = {
  new: { label: 'New', cls: 'bg-primary text-primary-foreground' },
  improved: { label: 'Improved', cls: 'bg-muted text-foreground' },
  removed: { label: 'Removed', cls: 'border border-border text-foreground' },
} as const;

export function NewsView() {
  return (
    <Page title="What's new" lead="Changes to Gradient Studio, newest first.">
      <div className="flex max-w-2xl flex-col gap-5">
        {CHANGELOG.map((r) => (
          <article className="rounded-2xl border border-border bg-card p-5" key={r.version}>
            <header className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full bg-muted px-2 py-0.5 font-semibold text-foreground">{r.version}</span>
              <time dateTime={r.date}>{new Date(`${r.date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
            </header>
            <h3 className="mt-2 text-base font-semibold">{r.title}</h3>
            <ul className="mt-3 flex flex-col gap-2">
              {r.items.map((it, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm">
                  <span className={`mt-px flex-none rounded-full px-2 py-0.5 text-[11px] font-semibold ${TAG[it.tag].cls}`}>{TAG[it.tag].label}</span>
                  <span>{it.text}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Page>
  );
}
