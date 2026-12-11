// One fragment shader draws every style. u_style picks the branch; u_p holds
// up to four style sliders (0..1). Colours arrive in OKLab and are converted
// back to sRGB at the very end.

export const VERT = `attribute vec2 a_pos; void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }`;

export const FRAG = `
precision highp float;

uniform vec2 u_res;
uniform float u_time;
uniform int u_style;
uniform int u_n;
uniform vec3 u_lab[6];   // colours in the user's order (for rings)
uniform vec2 u_pos[6];   // ring positions, 0..1, y down
uniform vec3 u_rlab[6];  // colours sorted by stop (for the ramp)
uniform float u_stop[6];
uniform vec3 u_dark;     // darkest colour, used as a backdrop
uniform vec4 u_p;
uniform float u_grain;
uniform float u_seed;

const float PI = 3.14159265;

vec3 lab2rgb(vec3 c){
  float l_ = c.x + 0.3963377774*c.y + 0.2158037573*c.z;
  float m_ = c.x - 0.1055613458*c.y - 0.0638541728*c.z;
  float s_ = c.x - 0.0894841775*c.y - 1.2914855480*c.z;
  float l = l_*l_*l_, m = m_*m_*m_, s = s_*s_*s_;
  vec3 lin = vec3( 4.0767416621*l - 3.3077115913*m + 0.2309699292*s,
                  -1.2684380046*l + 2.6097574011*m - 0.3413193965*s,
                  -0.0041960863*l - 0.7034186147*m + 1.7076147010*s);
  lin = clamp(lin, 0.0, 1.0);
  vec3 lo = lin * 12.92;
  vec3 hi = 1.055 * pow(lin, vec3(1.0/2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), lin));
}

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.0 - 2.0*f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.03 + 17.1; a *= 0.5; }
  return v;
}

// Smooth ramp through the sorted stops.
vec3 ramp(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = u_rlab[0];
  for (int i = 1; i < 6; i++){
    if (i >= u_n) break;
    float a = u_stop[i-1];
    float b = max(u_stop[i], a + 1e-4);
    c = mix(c, u_rlab[i], smoothstep(a, b, t));
  }
  return c;
}

// Straight-line ramp, same maths as CSS gradients (used where we export exact CSS).
vec3 rampLin(float t){
  t = clamp(t, 0.0, 1.0);
  vec3 c = u_rlab[0];
  for (int i = 1; i < 6; i++){
    if (i >= u_n) break;
    float a = u_stop[i-1];
    float b = max(u_stop[i], a + 1e-4);
    c = mix(c, u_rlab[i], clamp((t - a) / (b - a), 0.0, 1.0));
  }
  return c;
}

// Inverse-distance blend of the rings. Lower power = softer.
vec3 spots(vec2 uv, float power, float asp){
  vec3 acc = vec3(0.0); float ws = 0.0;
  vec2 q = uv * vec2(asp, 1.0);
  for (int i = 0; i < 6; i++){
    if (i >= u_n) break;
    vec2 s = u_pos[i] * vec2(asp, 1.0);
    float d = length(q - s);
    float w = 1.0 / pow(d*d + 0.0025, power);
    acc += u_lab[i] * w; ws += w;
  }
  return acc / ws;
}

vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }

// Position along a direction, normalised so the corners land on 0 and 1 (like CSS).
float linearT(vec2 uv, float ang, float asp){
  vec2 dir = vec2(sin(ang), -cos(ang));
  vec2 d = (uv - 0.5) * vec2(asp, 1.0);
  float half_ = 0.5 * (abs(dir.x) * asp + abs(dir.y));
  return dot(d, dir) / (2.0 * half_) + 0.5;
}

float fbm3(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++){ v += a*noise(p); p = p*1.9 + 11.7; a *= 0.45; }
  return v / 0.8;
}

// Two rounds of smooth domain warping, then the ring blend: reads like drifting smoke.
vec3 flowField(vec2 uv, float asp, float t){
  float warp = u_p.x, sc = mix(0.6, 3.0, u_p.y);
  vec2 q = uv * vec2(asp, 1.0) * sc + u_seed * 10.0;
  vec2 a = vec2(fbm3(q + vec2(t*0.05, 0.0)), fbm3(q + vec2(5.2, 1.3) - vec2(0.0, t*0.04))) - 0.5;
  vec2 b = vec2(fbm3(q + a*1.6 + vec2(1.7, 9.2)), fbm3(q + a*1.6 + vec2(8.3, 2.8) + t*0.03)) - 0.5;
  return spots(uv + b * warp * 0.8, mix(2.4, 0.7, u_p.z), asp);
}

void main(){
  vec2 uv = vec2(gl_FragCoord.x / u_res.x, 1.0 - gl_FragCoord.y / u_res.y);
  float asp = u_res.x / u_res.y;
  float t = u_time;
  vec3 c;

  if (u_style == 0) {                       // Flow
    c = flowField(uv, asp, t);
  } else if (u_style == 1) {                // Mesh
    vec2 drift = vec2(sin(t*0.3 + uv.y*3.0), cos(t*0.25 + uv.x*3.0)) * 0.015;
    c = spots(uv + drift, mix(2.6, 0.6, u_p.x), asp);
  } else if (u_style == 2) {                // Aurora
    float x = uv.x + u_p.y * 0.18 * sin(uv.y*2.5 + fbm3(uv*1.5 + u_seed*7.0 + t*0.06)*5.0);
    float edge = mix(0.78, 0.42, u_p.x) + 0.1 * sin(x*3.5 + t*0.2 + u_seed*6.0) + 0.05 * sin(x*9.0 - t*0.3);
    float above = edge - uv.y;                       // > 0 above the lower edge
    float fade = above > 0.0 ? exp(-above * mix(5.0, 2.2, u_p.x)) : exp(above * 40.0);
    float rays = 0.45 + 0.55 * pow(noise(vec2(x*18.0, t*0.15 + u_seed*5.0)), 1.6) + 0.35 * fbm3(vec2(x*5.0, t*0.05));
    float m = clamp(fade * rays, 0.0, 1.0);
    vec3 sky = u_dark; sky.x *= mix(0.45, 0.7, uv.y);
    vec3 curtain = ramp(clamp(0.95 - above * 1.5, 0.0, 1.0));
    c = mix(sky, curtain, m);
    c.x += m * mix(0.05, 0.3, u_p.z) * (0.6 + 0.4 * m);
  } else if (u_style == 3) {                // Sky
    float h = (fbm(vec2(uv.x*2.0, uv.y*3.0) + u_seed*9.0 + t*0.03) - 0.5) * u_p.y * 0.35;
    c = ramp(pow(clamp(uv.y + h, 0.0, 1.0), mix(0.45, 2.2, u_p.x)));
  } else if (u_style == 4) {                // Silk
    float f = mix(2.0, 9.0, u_p.x);
    vec2 q = rot((uv - 0.5) * vec2(asp, 1.0), u_p.y * 2.0 * PI);
    float fold = sin(q.y*f + 1.6*sin(q.x*f*0.55 + t*0.25 + u_seed*6.0) + 0.6*sin(q.x*f*1.3 - t*0.18));
    c = ramp(0.5 + q.y*0.8 + fold*0.12);
    c.x += u_p.z * 0.14 * fold * smoothstep(-0.2, 1.0, fold);
  } else if (u_style == 5) {                // Haze
    float n = fbm3(uv * vec2(asp, 1.0) * mix(1.0, 6.0, u_p.x) + u_seed*11.0 + vec2(t*0.03, -t*0.02));
    c = ramp(clamp((n - 0.5) * mix(1.5, 4.5, u_p.y) + 0.5, 0.0, 1.0));
  } else if (u_style == 6) {                // Linear
    c = rampLin(linearT(uv, u_p.x * 2.0 * PI, asp));
  } else if (u_style == 7) {                // Stripes
    float count = floor(2.0 + u_p.y * 22.0);
    float s = linearT(uv, u_p.x * 2.0 * PI, asp) * count + t*0.15;
    float idx = floor(s), f = fract(s);
    float soft = max(u_p.z * 0.5, 0.002);
    float k = smoothstep(1.0 - soft, 1.0, f);
    c = mix(ramp(fract((idx + 0.5) / count)), ramp(fract((idx + 1.5) / count)), k);
  } else if (u_style == 8) {                // Waves
    float layers = floor(3.0 + u_p.z * 13.0);
    float freq = mix(10.0, 2.0, u_p.y);
    float off = u_p.x * 0.9 * sin(uv.x*freq*asp + uv.y*layers*1.7 + t*0.4 + u_seed*6.0);
    float yy = uv.y * layers + off;
    float li = floor(yy);
    float f = fract(yy);
    float k = smoothstep(0.78, 1.0, f);
    c = mix(ramp(clamp(li / (layers - 1.0), 0.0, 1.0)), ramp(clamp((li + 1.0) / (layers - 1.0), 0.0, 1.0)), k);
    c.x -= 0.05 * (1.0 - f);
  } else if (u_style == 9) {                // Bars
    float n = floor(4.0 + u_p.x * 36.0);
    float x = uv.x * n + sin(t*0.3) * 0.0;
    float idx = floor(x), f = fract(x);
    float cx = (idx + 0.5) / n;
    float lift = 0.5 + 0.5 * sin(idx*2.4 + u_seed*20.0 + t*0.5);
    c = mix(ramp(cx), ramp(1.0 - cx), clamp(uv.y * u_p.y + lift * u_p.y * 0.3, 0.0, 1.0));
    float g = u_p.z * 0.45;
    float edge = smoothstep(0.0, 0.04, f - g*0.5) * smoothstep(0.0, 0.04, 1.0 - g*0.5 - f);
    c = mix(u_dark, c, mix(1.0, edge, step(0.001, g)));
  } else if (u_style == 10) {               // Radial
    vec2 d = (uv - u_pos[0]) * vec2(asp, 1.0);
    c = rampLin(length(d) / mix(0.25, 1.4, u_p.x));
  } else if (u_style == 11) {               // Conic
    vec2 d = (uv - u_pos[0]) * vec2(asp, 1.0);
    float a = atan(d.x, -d.y) / (2.0 * PI);
    c = rampLin(fract(a - u_p.x + t*0.02));
  } else if (u_style == 12) {               // Glow
    c = u_dark;
    vec2 q = uv * vec2(asp, 1.0);
    float r = mix(0.12, 0.6, u_p.x);
    for (int i = 0; i < 6; i++){
      if (i >= u_n) break;
      float fi = float(i);
      vec2 s = (u_pos[i] + 0.03 * vec2(sin(t*0.5 + fi*2.1), cos(t*0.4 + fi*1.3))) * vec2(asp, 1.0);
      float g = exp(-dot(q - s, q - s) / (r*r));
      c = mix(c, u_lab[i], g * mix(0.5, 1.0, u_p.y));
      c.x += g * g * 0.12 * u_p.y;
    }
  } else {                                  // Pixel
    float cell = mix(10.0, 90.0, u_p.x) * (u_res.y / 800.0);
    vec2 px = gl_FragCoord.xy;
    vec2 cid = floor(px / cell);
    vec2 centre = (cid + 0.5) * cell;
    vec2 cuv = vec2(centre.x / u_res.x, 1.0 - centre.y / u_res.y);
    vec3 cell_c = flowField(cuv, asp, t);
    vec2 f = (px - centre) / cell;            // -0.5..0.5
    float gap = u_p.y * 0.35;
    float rr = u_p.z * (0.5 - gap*0.5);
    vec2 b = vec2(0.5 - gap*0.5 - rr);
    float sd = length(max(abs(f) - b, 0.0)) - rr;
    float inside = 1.0 - smoothstep(-0.02, 0.02, sd);
    c = mix(mix(u_dark, cell_c, 0.25), cell_c, gap < 0.001 ? 1.0 : inside);
  }

  vec3 rgb = lab2rgb(c);
  float g = hash(gl_FragCoord.xy + u_seed * 311.0 + fract(t) * 17.0) - 0.5;
  rgb += g * u_grain * 0.14;
  gl_FragColor = vec4(rgb, 1.0);
}
`;
