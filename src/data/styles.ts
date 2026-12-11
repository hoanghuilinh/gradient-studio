// One flat list of styles. Each style belongs to exactly one family, and "Pro"
// is a property of a style (a small crown), never a category of its own.

export type Family = 'soft' | 'lines' | 'shapes';

/** How colours are placed: rings on the canvas, stops on the ramp bar, or a centre ring + ramp. */
export type Placement = 'spots' | 'ramp' | 'center';

export interface Param {
  key: string;
  label: string;
  def: number; // 0..1
  /** Text shown next to the slider. */
  format?: (v: number) => string;
}

export interface StyleDef {
  id: StyleId;
  index: number; // value of u_style in the shader
  name: string;
  family: Family;
  pro: boolean;
  placement: Placement;
  hint: string;
  params: Param[]; // at most 4, mapped to u_p.xyzw
}

export type StyleId =
  | 'flow' | 'mesh' | 'aurora' | 'sky' | 'silk' | 'haze'
  | 'linear' | 'stripes' | 'waves' | 'bars'
  | 'radial' | 'conic' | 'glow' | 'pixel';

const pct = (v: number) => `${Math.round(v * 100)}%`;
const deg = (v: number) => `${Math.round(v * 360)}°`;

export const FAMILIES: { id: Family; label: string; hint: string }[] = [
  { id: 'soft', label: 'Soft', hint: 'Blurred fields of colour' },
  { id: 'lines', label: 'Lines', hint: 'Bands, stripes and bars' },
  { id: 'shapes', label: 'Shapes', hint: 'Circles, glows and pixels' },
];

export const STYLES: StyleDef[] = [
  {
    id: 'flow', index: 0, name: 'Flow', family: 'soft', pro: false, placement: 'spots',
    hint: 'Colours drift into each other like smoke.',
    params: [
      { key: 'warp', label: 'Warp', def: 0.55, format: pct },
      { key: 'scale', label: 'Scale', def: 0.35, format: pct },
      { key: 'blend', label: 'Blend', def: 0.55, format: pct },
    ],
  },
  {
    id: 'mesh', index: 1, name: 'Mesh', family: 'soft', pro: false, placement: 'spots',
    hint: 'Each ring paints a soft patch of its colour.',
    params: [{ key: 'blend', label: 'Blend', def: 0.5, format: pct }],
  },
  {
    id: 'aurora', index: 2, name: 'Aurora', family: 'soft', pro: true, placement: 'ramp',
    hint: 'Glowing curtains over the first colour.',
    params: [
      { key: 'height', label: 'Height', def: 0.5, format: pct },
      { key: 'wave', label: 'Wave', def: 0.5, format: pct },
      { key: 'glow', label: 'Glow', def: 0.6, format: pct },
    ],
  },
  {
    id: 'sky', index: 3, name: 'Sky', family: 'soft', pro: false, placement: 'ramp',
    hint: 'Top to bottom, like a horizon.',
    params: [
      { key: 'curve', label: 'Curve', def: 0.5, format: pct },
      { key: 'haze', label: 'Haze', def: 0.4, format: pct },
    ],
  },
  {
    id: 'silk', index: 4, name: 'Silk', family: 'soft', pro: true, placement: 'ramp',
    hint: 'Folded fabric with a soft sheen.',
    params: [
      { key: 'folds', label: 'Folds', def: 0.4, format: pct },
      { key: 'angle', label: 'Angle', def: 0.12, format: deg },
      { key: 'sheen', label: 'Sheen', def: 0.5, format: pct },
    ],
  },
  {
    id: 'haze', index: 5, name: 'Haze', family: 'soft', pro: false, placement: 'ramp',
    hint: 'Cloudy noise mapped to your colours.',
    params: [
      { key: 'scale', label: 'Scale', def: 0.25, format: pct },
      { key: 'contrast', label: 'Contrast', def: 0.2, format: pct },
    ],
  },
  {
    id: 'linear', index: 6, name: 'Linear', family: 'lines', pro: false, placement: 'ramp',
    hint: 'A classic straight gradient. Exports as exact CSS.',
    params: [{ key: 'angle', label: 'Angle', def: 0.375, format: deg }],
  },
  {
    id: 'stripes', index: 7, name: 'Stripes', family: 'lines', pro: false, placement: 'ramp',
    hint: 'Repeating bands of colour.',
    params: [
      { key: 'angle', label: 'Angle', def: 0.125, format: deg },
      { key: 'count', label: 'Count', def: 0.3, format: (v) => `${Math.round(2 + v * 22)}` },
      { key: 'soft', label: 'Softness', def: 0.5, format: pct },
    ],
  },
  {
    id: 'waves', index: 8, name: 'Waves', family: 'lines', pro: true, placement: 'ramp',
    hint: 'Layered waves stacked down the canvas.',
    params: [
      { key: 'amp', label: 'Height', def: 0.5, format: pct },
      { key: 'freq', label: 'Length', def: 0.35, format: pct },
      { key: 'layers', label: 'Layers', def: 0.35, format: (v) => `${Math.round(3 + v * 13)}` },
    ],
  },
  {
    id: 'bars', index: 9, name: 'Bars', family: 'lines', pro: false, placement: 'ramp',
    hint: 'Vertical bars that fade into each other.',
    params: [
      { key: 'count', label: 'Count', def: 0.3, format: (v) => `${Math.round(4 + v * 36)}` },
      { key: 'fade', label: 'Fade', def: 0.6, format: pct },
      { key: 'gap', label: 'Gap', def: 0, format: pct },
    ],
  },
  {
    id: 'radial', index: 10, name: 'Radial', family: 'shapes', pro: false, placement: 'center',
    hint: 'Circles from a centre ring. Exports as exact CSS.',
    params: [{ key: 'size', label: 'Size', def: 0.45, format: pct }],
  },
  {
    id: 'conic', index: 11, name: 'Conic', family: 'shapes', pro: false, placement: 'center',
    hint: 'Sweeps around a centre ring. Exports as exact CSS.',
    params: [{ key: 'angle', label: 'Start', def: 0, format: deg }],
  },
  {
    id: 'glow', index: 12, name: 'Glow', family: 'shapes', pro: true, placement: 'spots',
    hint: 'Orbs of light on the darkest colour.',
    params: [
      { key: 'size', label: 'Size', def: 0.45, format: pct },
      { key: 'power', label: 'Brightness', def: 0.6, format: pct },
    ],
  },
  {
    id: 'pixel', index: 13, name: 'Pixel', family: 'shapes', pro: false, placement: 'spots',
    hint: 'A soft field broken into tiles.',
    params: [
      { key: 'cell', label: 'Tile size', def: 0.35, format: pct },
      { key: 'gap', label: 'Gap', def: 0.1, format: pct },
      { key: 'round', label: 'Rounding', def: 0.3, format: pct },
    ],
  },
];

export const styleById = (id: StyleId) => STYLES.find((s) => s.id === id) ?? STYLES[0];

export const defaultParams = (id: StyleId) => styleById(id).params.map((p) => p.def);
