import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPlan, setPlan, type Plan } from './account';
import { AdjustPanel } from './components/AdjustPanel';
import { ColourPanel } from './components/ColourPanel';
import { CssDialog, ProDialog } from './components/Dialogs';
import { ExportMenu, type ExportSize, type VideoSize } from './components/ExportMenu';
import { GalleryView } from './components/GalleryView';
import { PaletteView } from './components/PaletteView';
import { NewsView } from './components/NewsView';
import type { GalleryItem } from './data/gallery';
import { Icon } from './components/Icon';
import { SavedView } from './components/SavedView';
import { Stage, type StageHandle } from './components/Stage';
import { StylePicker } from './components/StylePicker';
import { PALETTES } from './data/palettes';
import { STYLES, defaultParams, styleById, type StyleId } from './data/styles';
import { toCss } from './engine/css';
import { renderThumb, renderToBlob, renderVideo, videoFormat } from './engine/renderer';
import {
  addColour, decodeShare, defaultDesign, encodeShare, fromPalette, loadDraft, loadSaved, paramsOf,
  removeColour, resetLayout, saveDraft, shuffle, storeSaved, type Colour, type Design, type SavedItem,
} from './state/design';

const FREE_SAVE_LIMIT = 6;

function initialDesign(): Design {
  const m = location.hash.match(/^#d=(.+)$/);
  if (m) {
    const shared = decodeShare(m[1]);
    history.replaceState(null, '', location.pathname + location.search);
    if (shared) return shared;
  }
  return loadDraft() ?? defaultDesign();
}

type Theme = 'light' | 'dark';
type View = 'studio' | 'gallery' | 'palettes' | 'saved' | 'news';
const VIEWS: View[] = ['studio', 'gallery', 'palettes', 'saved', 'news'];
const VIEW_LABEL: Record<View, string> = { studio: 'Studio', gallery: 'Gallery', palettes: 'Palettes', saved: 'Saved', news: "What's new" };
const viewFromHash = (): View => {
  const h = location.hash.replace('#', '') as View;
  return VIEWS.includes(h) ? h : 'studio';
};

export function App() {
  const [design, setDesign] = useState<Design>(initialDesign);
  const [view, setView] = useState<View>(() => viewFromHash());
  const [saved, setSaved] = useState<SavedItem[]>(loadSaved);
  const [plan, setPlanState] = useState<Plan>(getPlan);
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem('gs-theme') as Theme) || 'light');
  const [proReason, setProReason] = useState<string | null>(null);
  const [css, setCss] = useState<{ css: string; exact: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const stageRef = useRef<StageHandle>(null);

  const isPro = plan === 'pro';
  const style = styleById(design.style);
  const locked = style.pro && !isPro;

  useEffect(() => { saveDraft(design); }, [design]);
  useEffect(() => {
    const target = view === 'studio' ? location.pathname + location.search : `#${view}`;
    if ((view === 'studio' && location.hash) || (view !== 'studio' && location.hash !== `#${view}`)) history.pushState(null, '', target);
  }, [view]);
  useEffect(() => {
    const on = () => setView(viewFromHash());
    window.addEventListener('popstate', on);
    return () => window.removeEventListener('popstate', on);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('gs-theme', theme);
  }, [theme]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  /* ---------- style thumbnails, redrawn (debounced) when colours change ---------- */
  const [thumbs, setThumbs] = useState<Partial<Record<StyleId, string>>>({});
  const thumbKey = JSON.stringify([design.colours, design.seed]);
  useEffect(() => {
    const t = setTimeout(() => {
      const next: Partial<Record<StyleId, string>> = {};
      try {
        STYLES.forEach((s) => {
          next[s.id] = renderThumb({ ...design, style: s.id, params: { [s.id]: defaultParams(s.id) }, grain: 0.08 }, 192, 128);
        });
        setThumbs(next);
      } catch { /* WebGL unavailable: cards show names only */ }
    }, 120);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thumbKey]);

  /* ---------- edits ---------- */
  const update = useCallback((patch: Partial<Design>) => setDesign((d) => ({ ...d, ...patch })), []);
  const setColours = useCallback((colours: Colour[]) => setDesign((d) => ({ ...d, colours })), []);
  const setParam = (i: number, v: number) =>
    setDesign((d) => {
      const p = [...paramsOf(d)];
      p[i] = v;
      return { ...d, params: { ...d.params, [d.style]: p } };
    });
  const setColour = (i: number, hex: string) =>
    setDesign((d) => ({ ...d, paletteName: 'Custom', colours: d.colours.map((c, k) => (k === i ? { ...c, hex } : c)) }));
  const pickPreset = (id: string) => {
    const p = PALETTES.find((x) => x.id === id)!;
    setDesign((d) => ({ ...d, ...fromPalette(p) }));
  };

  const galleryDesign = useCallback((it: GalleryItem): Design => {
    const p = PALETTES.find((x) => x.id === it.palette) ?? PALETTES[0];
    const base = defaultDesign();
    return {
      ...base,
      ...fromPalette(p),
      style: it.style,
      params: it.params ? { [it.style]: it.params } : {},
      seed: it.seed ?? base.seed,
      grain: it.grain ?? base.grain,
      center: it.center ?? base.center,
    };
  }, []);

  /* ---------- Pro gate ---------- */
  const gate = (reason: string) => {
    if (!locked) return true;
    setProReason(reason);
    return false;
  };

  /* ---------- actions ---------- */
  const title = `${design.paletteName === 'Custom' ? 'Custom colours' : design.paletteName}`;

  const exportPng = async (size: ExportSize) => {
    if (!gate(`${style.name} is a Pro style. Upgrade to export it.`)) return;
    if (size.pro && !isPro) {
      setProReason('Exports larger than 2048 pixels are part of Pro.');
      return;
    }
    const stage = stageRef.current;
    let { w, h } = size;
    if (!w) {
      const el = stage?.element();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.round((el?.clientWidth ?? 1600) * dpr);
      h = Math.round((el?.clientHeight ?? 1000) * dpr);
    }
    setBusy('Rendering…');
    try {
      const blob = await renderToBlob(design, w, h, stage?.time() ?? 0);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${title.toLowerCase().replace(/\s+/g, '-')}-${design.style}-${w}x${h}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setToast('PNG downloaded');
    } catch (e) {
      setToast(`Export failed: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  };

  const download = (blob: Blob, name: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  const exportVideo = async (size: VideoSize) => {
    if (busy) return;
    if (!gate(`${style.name} is a Pro style. Upgrade to export it.`)) return;
    if (size.pro && !isPro) {
      setProReason('1080p and phone-sized videos are part of Pro.');
      return;
    }
    setBusy('Recording video… 0%');
    try {
      const { blob, ext } = await renderVideo({ ...design, motion: true }, size.w, size.h, size.seconds, stageRef.current?.time() ?? 0,
        (f) => setBusy(`Recording video… ${Math.round(f * 100)}%`));
      download(blob, `${title.toLowerCase().replace(/\s+/g, '-')}-${design.style}-${size.w}x${size.h}.${ext}`);
      setToast('Video downloaded');
    } catch (e) {
      setToast(`Video failed: ${(e as Error).message}`);
    } finally {
      setBusy(null);
    }
  };

  const showCss = () => {
    if (!gate(`${style.name} is a Pro style. Upgrade to copy its CSS.`)) return;
    setCss(toCss(design, stageRef.current?.aspect() ?? 16 / 10));
  };

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setToast(msg);
    } catch {
      setToast('Copy failed. Your browser blocked the clipboard.');
    }
  };

  const save = () => {
    if (!gate(`${style.name} is a Pro style. Upgrade to save it.`)) return;
    if (!isPro && saved.length >= FREE_SAVE_LIMIT) {
      setProReason(`The free plan keeps ${FREE_SAVE_LIMIT} saved gradients. Delete one, or upgrade for unlimited saves.`);
      return;
    }
    let thumb = '';
    try { thumb = renderThumb(design, 480, 300); } catch { /* no WebGL */ }
    const item: SavedItem = { id: crypto.randomUUID(), name: `${title} · ${style.name}`, design, thumb, savedAt: Date.now() };
    const next = [item, ...saved];
    setSaved(next);
    storeSaved(next);
    setToast('Saved');
  };

  const share = () => {
    if (!gate(`${style.name} is a Pro style. Upgrade to share it.`)) return;
    const url = `${location.origin}${location.pathname}#d=${encodeShare(design)}`;
    copy(url, 'Link copied');
  };

  const preview = () => {
    const el = stageRef.current?.element();
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => setToast('Full screen is not available here'));
  };

  const upgrade = () => {
    setPlan('pro');
    setPlanState('pro');
    setProReason(null);
    setToast('Pro unlocked');
  };

  /* ---------- page tint follows the gradient ---------- */
  const tint = useMemo(() => {
    const c = design.colours;
    return {
      ['--tint-a' as string]: c[0]?.hex,
      ['--tint-b' as string]: c[1]?.hex,
      ['--tint-c' as string]: c[2]?.hex ?? c[0]?.hex,
    };
  }, [design.colours]);

  return (
    <div className="app" style={tint}>
      <header className="top">
        <div className="brand">
          <h1>Gradient Studio</h1>
          {isPro && <span className="badge"><Icon name="crown" size={12} fill /> Pro</span>}
        </div>
        <nav className="nav" aria-label="Main">
          {VIEWS.map((v) => (
            <button key={v} className={view === v ? 'is-on' : ''} onClick={() => setView(v)} aria-current={view === v ? 'page' : undefined}>
              {VIEW_LABEL[v]}
              {v === 'saved' && saved.length ? <span className="count">{saved.length}</span> : null}
            </button>
          ))}
        </nav>
        <button
          className="icon-btn theme-btn"
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        >
          <Icon name={theme === 'light' ? 'moon' : 'sun'} />
        </button>
      </header>

      {view === 'news' ? (
        <main className="saved">
          <NewsView />
        </main>
      ) : view === 'gallery' ? (
        <main className="saved">
          <GalleryView toDesign={galleryDesign} onOpen={(it) => { setDesign(galleryDesign(it)); setView('studio'); }} />
        </main>
      ) : view === 'palettes' ? (
        <main className="saved">
          <PaletteView
            current={design.paletteName}
            onCopy={copy}
            onUse={(p) => { setDesign((d) => ({ ...d, ...fromPalette(p) })); setView('studio'); setToast(`${p.name} in use`); }}
          />
        </main>
      ) : view === 'saved' ? (
        <main className="saved">
          <SavedView
            items={saved}
            onBack={() => setView('studio')}
            onOpen={(it) => { setDesign(it.design); setView('studio'); }}
            onDelete={(id) => {
              const next = saved.filter((s) => s.id !== id);
              setSaved(next);
              storeSaved(next);
            }}
          />
        </main>
      ) : (
        <main className="studio">
          <aside className="panel">
            <section>
              <div className="section-head">
                <h3><span className="step">1</span> Style</h3>
              </div>
              <StylePicker value={design.style} thumbs={thumbs} onPick={(id) => update({ style: id })} />
            </section>

            <section>
              <div className="section-head">
                <h3><span className="step">2</span> Colours</h3>
                <div className="section-actions">
                  <button className="text-btn" onClick={() => setDesign(shuffle)} title="New ring positions and colour order">
                    <Icon name="shuffle" size={14} /> Shuffle
                  </button>
                  <button className="text-btn" onClick={() => setDesign(resetLayout)} title="Tidy rings, stops and sliders">
                    <Icon name="undo-2" size={14} /> Reset
                  </button>
                </div>
              </div>
              <ColourPanel
                design={design}
                onColour={setColour}
                onAdd={() => setDesign(addColour)}
                onRemove={(i) => setDesign((d) => removeColour(d, i))}
                onPreset={pickPreset}
              />
            </section>

            <section>
              <div className="section-head">
                <h3><span className="step">3</span> Adjust</h3>
              </div>
              <AdjustPanel design={design} onParam={setParam} onChange={update} />
            </section>
          </aside>

          <section className="work">
            <Stage ref={stageRef} design={design} onColours={setColours} onCenter={(center) => update({ center })} />
            <div className="bar">
              <div className="bar-title">
                <strong>{title}</strong>
                <span>{style.name}</span>
                {locked && <span className="pro-note"><Icon name="crown" size={12} fill /> Pro style, preview only</span>}
              </div>
              <div className="bar-actions">
                <button className="icon-btn" onClick={preview} aria-label="Full screen preview" title="Full screen preview">
                  <Icon name="expand" size={16} />
                </button>
                <button className="btn" onClick={save}><Icon name="bookmark" size={16} /> Save</button>
                <button className="btn" onClick={share}><Icon name="link" size={16} /> Share</button>
                <ExportMenu isPro={isPro} canVideo={!!videoFormat()} onPng={exportPng} onVideo={exportVideo} onCss={showCss} />
              </div>
            </div>
          </section>
        </main>
      )}

      {proReason && <ProDialog reason={proReason} onClose={() => setProReason(null)} onUpgrade={upgrade} />}
      {css && <CssDialog css={css.css} exact={css.exact} onClose={() => setCss(null)} onCopy={() => copy(css.css, 'CSS copied')} />}
      {(toast || busy) && <div className="toast" role="status">{busy ?? toast}</div>}
    </div>
  );
}
