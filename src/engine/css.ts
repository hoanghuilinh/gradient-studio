import { styleById } from '../data/styles';
import { centerOf, paramsOf, type Design } from '../state/design';
import { lightness } from './color';

const pct = (v: number) => `${+(v * 100).toFixed(1)}%`;

export interface CssResult {
  css: string;
  /** True when the CSS draws exactly what the canvas shows. */
  exact: boolean;
}

/** CSS `background` for a design. `aspect` is width / height of the target element. */
export function toCss(d: Design, aspect: number): CssResult {
  const p = paramsOf(d);
  const sorted = [...d.colours].sort((a, b) => a.stop - b.stop);
  const stops = (scale = 1) => sorted.map((c) => `${c.hex} ${pct(c.stop * scale)}`).join(', ');
  const centre = centerOf(d);
  const wrap = (body: string, fallback: string) =>
    `background: ${fallback};\nbackground: ${body};`;

  switch (d.style) {
    case 'linear': {
      const a = Math.round(p[0] * 360);
      return { exact: true, css: wrap(`linear-gradient(in oklab ${a}deg, ${stops()})`, `linear-gradient(${a}deg, ${stops()})`) };
    }
    case 'conic': {
      const a = Math.round(p[0] * 360);
      const at = `at ${pct(centre.x)} ${pct(centre.y)}`;
      return { exact: true, css: wrap(`conic-gradient(in oklab from ${a}deg ${at}, ${stops()})`, `conic-gradient(from ${a}deg ${at}, ${stops()})`) };
    }
    case 'radial': {
      // The shader measures radius in units of the element height. CSS measures
      // stops along the farthest-corner ray, so rescale for this aspect ratio.
      const radius = 0.25 + p[0] * (1.4 - 0.25);
      const cx = centre.x * aspect, cy = centre.y;
      const far = Math.max(...[[0, 0], [aspect, 0], [0, 1], [aspect, 1]].map(([x, y]) => Math.hypot(x - cx, y - cy)));
      const k = radius / far;
      const at = `circle at ${pct(centre.x)} ${pct(centre.y)}`;
      return { exact: true, css: wrap(`radial-gradient(in oklab ${at}, ${stops(k)})`, `radial-gradient(${at}, ${stops(k)})`) };
    }
    default: {
      const style = styleById(d.style);
      if (style.placement === 'spots') {
        const base = [...d.colours].sort((a, b) => lightness(a.hex) - lightness(b.hex))[0];
        const layers = d.colours.map((c) => `radial-gradient(at ${pct(c.x)} ${pct(c.y)}, ${c.hex} 0px, transparent 55%)`);
        return { exact: false, css: `background-color: ${base.hex};\nbackground-image:\n  ${layers.join(',\n  ')};` };
      }
      return { exact: false, css: wrap(`linear-gradient(in oklab 180deg, ${stops()})`, `linear-gradient(180deg, ${stops()})`) };
    }
  }
}
