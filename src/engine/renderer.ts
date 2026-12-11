import { FRAG, VERT } from './shader';
import { hexToLab, lightness } from './color';
import { styleById } from '../data/styles';
import { paramsOf, type Design } from '../state/design';

type Uniforms = Record<string, WebGLUniformLocation | null>;
const NAMES = ['u_res', 'u_time', 'u_style', 'u_n', 'u_lab', 'u_pos', 'u_rlab', 'u_stop', 'u_dark', 'u_p', 'u_grain', 'u_seed'];

/** Draws a Design onto a canvas with WebGL. One instance per canvas. */
export class Renderer {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private u: Uniforms = {};

  constructor(canvas: HTMLCanvasElement, opts: { preserve?: boolean } = {}) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: !!opts.preserve,
    });
    if (!gl) throw new Error('WebGL is not available in this browser.');
    this.gl = gl;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader error');
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link error');
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    NAMES.forEach((n) => (this.u[n] = gl.getUniformLocation(prog, n)));
  }

  get maxSize(): number {
    return this.gl.getParameter(this.gl.MAX_RENDERBUFFER_SIZE) as number;
  }

  render(d: Design, width: number, height: number, time = 0) {
    const { gl, u } = this;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    gl.viewport(0, 0, width, height);

    const cols = d.colours.slice(0, 6);
    const n = cols.length;
    const lab = new Float32Array(18), pos = new Float32Array(12), rlab = new Float32Array(18), stop = new Float32Array(6);
    cols.forEach((c, i) => {
      lab.set(hexToLab(c.hex), i * 3);
      pos.set([c.x, c.y], i * 2);
    });
    [...cols].sort((a, b) => a.stop - b.stop).forEach((c, i) => {
      rlab.set(hexToLab(c.hex), i * 3);
      stop[i] = c.stop;
    });
    const dark = cols.reduce((a, b) => (lightness(b.hex) < lightness(a.hex) ? b : a));
    const p = paramsOf(d);

    gl.uniform2f(u.u_res, width, height);
    gl.uniform1f(u.u_time, time);
    gl.uniform1i(u.u_style, styleById(d.style).index);
    gl.uniform1i(u.u_n, n);
    gl.uniform3fv(u.u_lab, lab);
    gl.uniform2fv(u.u_pos, pos);
    gl.uniform3fv(u.u_rlab, rlab);
    gl.uniform1fv(u.u_stop, stop);
    gl.uniform3fv(u.u_dark, hexToLab(dark.hex));
    gl.uniform4f(u.u_p, p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0);
    gl.uniform1f(u.u_grain, d.grain);
    gl.uniform1f(u.u_seed, d.seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

/** Renders off-screen and returns a PNG blob (or data URL for thumbnails). */
export async function renderToBlob(d: Design, width: number, height: number, time = 0): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const r = new Renderer(canvas, { preserve: true });
  try {
    const max = r.maxSize;
    const k = Math.min(1, max / Math.max(width, height));
    r.render(d, Math.round(width * k), Math.round(height * k), time);
    return await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('export failed'))), 'image/png'));
  } finally {
    r.dispose();
  }
}

let thumbRenderer: Renderer | null = null;
/** Small preview image, drawn with one shared off-screen context. */
export function renderThumb(d: Design, width: number, height: number): string {
  if (!thumbRenderer) thumbRenderer = new Renderer(document.createElement('canvas'), { preserve: true });
  thumbRenderer.render(d, width, height, 0);
  return thumbRenderer.canvas.toDataURL('image/png');
}
