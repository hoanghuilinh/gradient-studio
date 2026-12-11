import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { colourName } from '../data/palettes';
import { styleById } from '../data/styles';
import { Renderer } from '../engine/renderer';
import type { Colour, Design } from '../state/design';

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
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const Stage = forwardRef<StageHandle, Props>(function Stage({ design, onColours }, ref) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const timeRef = useRef(0);
  const designRef = useRef(design);
  const [error, setError] = useState<string | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [drag, setDrag] = useState<number | null>(null);

  designRef.current = design;
  const style = styleById(design.style);

  useImperativeHandle(ref, () => ({
    time: () => timeRef.current,
    aspect: () => (size.h ? size.w / size.h : 16 / 10),
    element: () => wrapRef.current,
  }), [size]);

  // Create the renderer once.
  useEffect(() => {
    try {
      rendererRef.current = new Renderer(canvasRef.current!);
    } catch (e) {
      setError((e as Error).message);
    }
    return () => rendererRef.current?.dispose();
  }, []);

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
    if (!r || !size.w) return;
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

  const ringsFor = style.placement === 'spots' ? design.colours.map((_, i) => i) : style.placement === 'center' ? [0] : [];

  const moveRing = (i: number, e: RPointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const x = clamp01((e.clientX - rect.left) / rect.width);
    const y = clamp01((e.clientY - rect.top) / rect.height);
    onColours(design.colours.map((c, k) => (k === i ? { ...c, x, y } : c)));
  };

  return (
    <div className="stage-wrap">
      <div className="stage" ref={wrapRef}>
        <canvas ref={canvasRef} aria-label={`${style.name} gradient preview`} />
        {error && <div className="stage-error">Your browser could not start WebGL: {error}</div>}
        {ringsFor.map((i) => {
          const c = design.colours[i];
          return (
            <button
              key={i}
              className={`ring ${drag === i ? 'is-drag' : ''}`}
              style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%`, ['--c' as string]: c.hex }}
              aria-label={`Move ${colourName(c.hex) ?? c.hex}`}
              onPointerDown={(e) => {
                (e.target as HTMLElement).setPointerCapture(e.pointerId);
                setDrag(i);
              }}
              onPointerMove={(e) => drag === i && moveRing(i, e)}
              onPointerUp={() => setDrag(null)}
              onKeyDown={(e) => {
                const step = e.shiftKey ? 0.05 : 0.01;
                const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
                if (!d) return;
                e.preventDefault();
                onColours(design.colours.map((cc, k) => (k === i ? { ...cc, x: clamp01(cc.x + d[0]), y: clamp01(cc.y + d[1]) } : cc)));
              }}
            >
              <span className="ring-label">
                {colourName(c.hex) ?? 'Custom'} <em>{c.hex}</em>
              </span>
            </button>
          );
        })}
      </div>
      {style.placement !== 'spots' && <RampBar colours={design.colours} onColours={onColours} />}
      <p className="stage-hint">
        {style.placement === 'spots' && 'Drag the rings to place each colour. Arrow keys nudge a focused ring.'}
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
