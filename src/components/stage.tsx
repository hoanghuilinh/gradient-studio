import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { colourName } from '@/data/palettes';
import { styleById } from '@/data/styles';
import { Renderer } from '@/engine/renderer';
import { centerOf, type Colour, type Design } from '@/state/design';

export interface StageHandle {
  /** Current animation time, so exports match the frame on screen. */
  time(): number;
  /** Aspect ratio (width / height) of the canvas. */
  aspect(): number;
  element(): HTMLElement | null;
}

interface Props {
  design: Design;
  onColours: (colours: Colour[]) => void;
  onCenter: (center: { x: number; y: number }) => void;
}

interface Ring {
  key: string;
  x: number;
  y: number;
  hex: string;
  label: string;
  hexLabel?: string;
  move: (x: number, y: number) => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const Stage = forwardRef<StageHandle, Props>(function Stage({ design, onColours, onCenter }, ref) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const timeRef = useRef(0);
  const designRef = useRef(design);
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [drag, setDrag] = useState<string | null>(null);

  useEffect(() => { designRef.current = design; });
  const style = styleById(design.style);

  useImperativeHandle(ref, () => ({
    time: () => timeRef.current,
    aspect: () => (size.h ? size.w / size.h : 16 / 10),
    element: () => wrapRef.current,
  }), [size]);

  // Create the canvas and renderer on mount. dispose() loses the WebGL context for good,
  // so each mount gets a fresh canvas (React's dev mode mounts twice).
  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 block size-full';
    canvasHostRef.current!.appendChild(canvas);
    canvasRef.current = canvas;
    try {
      rendererRef.current = new Renderer(canvas);
    } catch (e) {
      // WebGL can only be tried once the canvas exists; this runs once, on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError((e as Error).message);
    }
    return () => {
      rendererRef.current?.dispose();
      rendererRef.current = null;
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    canvasRef.current?.setAttribute('aria-label', `${style.name} gradient preview`);
  }, [style.name]);

  // Track the canvas size.
  useEffect(() => {
    const el = wrapRef.current!;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Draw: once per change when still, every frame when moving.
  useEffect(() => {
    const r = rendererRef.current;
    if (!r || !size.w || !size.h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(size.w * dpr), h = Math.round(size.h * dpr);
    if (!design.motion) {
      r.render(design, w, h, timeRef.current);
      return;
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const d = designRef.current;
      timeRef.current += ((now - last) / 1000) * (0.2 + d.speed * 2.3);
      last = now;
      r.render(d, w, h, timeRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [design, size]);

  const ctr = centerOf(design);
  const rings: Ring[] =
    style.placement === 'spots'
      ? design.colours.map((c, i) => ({
          key: `c${i}`, x: c.x, y: c.y, hex: c.hex, label: colourName(c.hex) ?? 'Custom', hexLabel: c.hex,
          move: (x, y) => onColours(design.colours.map((cc, k) => (k === i ? { ...cc, x, y } : cc))),
        }))
      : style.placement === 'center'
        ? [{ key: 'center', x: ctr.x, y: ctr.y, hex: '#FFFFFF', label: 'Centre', move: (x, y) => onCenter({ x, y }) }]
        : [];

  const pointTo = (r: Ring, e: RPointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    r.move(clamp01((e.clientX - rect.left) / rect.width), clamp01((e.clientY - rect.top) / rect.height));
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5">
      <div className="stage relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-muted shadow-[0_0_0_1px_var(--border)]" ref={wrapRef}>
        <div ref={canvasHostRef} className="absolute inset-0" />
        {error && <div className="absolute inset-0 grid place-items-center p-6 text-center text-muted-foreground">Your browser could not start WebGL: {error}</div>}
        {rings.map((r) => (
          <button
            key={r.key}
            className={`stage-ring ${drag === r.key ? 'is-drag' : ''} ${r.key === 'center' ? 'is-center' : ''}`}
            style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, ['--c' as string]: r.hex }}
            aria-label={`Move ${r.label}`}
            onPointerDown={(e) => {
              (e.target as HTMLElement).setPointerCapture(e.pointerId);
              setDrag(r.key);
            }}
            onPointerMove={(e) => drag === r.key && pointTo(r, e)}
            onPointerUp={() => setDrag(null)}
            onKeyDown={(e) => {
              const step = e.shiftKey ? 0.05 : 0.01;
              const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
              if (!d) return;
              e.preventDefault();
              r.move(clamp01(r.x + d[0]), clamp01(r.y + d[1]));
            }}
          >
            <span className="stage-ring-label">
              {r.label} {r.hexLabel && <em>{r.hexLabel}</em>}
            </span>
          </button>
        ))}
      </div>
      {style.placement !== 'spots' && <RampBar colours={design.colours} onColours={onColours} />}
      <p className="m-0 hidden text-xs text-muted-foreground lg:block">
        {style.placement === 'spots' && 'Drag a ring to move a colour. Arrow keys nudge a focused ring.'}
        {style.placement === 'ramp' && 'Drag the handles on the bar to set where each colour sits.'}
        {style.placement === 'center' && 'Drag the ring to move the centre, and the handles to set where each colour sits.'}
      </p>
    </div>
  );
});

function RampBar({ colours, onColours }: { colours: Colour[]; onColours: (c: Colour[]) => void }) {
  const barRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const sorted = [...colours].sort((a, b) => a.stop - b.stop);
  const bg = `linear-gradient(in oklab 90deg, ${sorted.map((c) => `${c.hex} ${c.stop * 100}%`).join(', ')})`;

  const setStop = (i: number, stop: number) => onColours(colours.map((c, k) => (k === i ? { ...c, stop: clamp01(stop) } : c)));

  return (
    <div className="ramp" ref={barRef} style={{ background: bg }}>
      {colours.map((c, i) => (
        <button
          key={i}
          className={`ramp-handle ${drag === i ? 'is-drag' : ''}`}
          style={{ left: `${c.stop * 100}%`, ['--c' as string]: c.hex }}
          aria-label={`Position of ${colourName(c.hex) ?? c.hex}: ${Math.round(c.stop * 100)}%`}
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            setDrag(i);
          }}
          onPointerMove={(e) => {
            if (drag !== i) return;
            const r = barRef.current!.getBoundingClientRect();
            setStop(i, (e.clientX - r.left) / r.width);
          }}
          onPointerUp={() => setDrag(null)}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 0.05 : 0.01;
            if (e.key === 'ArrowLeft') { e.preventDefault(); setStop(i, c.stop - step); }
            if (e.key === 'ArrowRight') { e.preventDefault(); setStop(i, c.stop + step); }
          }}
        />
      ))}
    </div>
  );
}
