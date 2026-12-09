"use client";

import * as React from "react";
import { Bebas_Neue } from "next/font/google";

/*
 * The intro: a field of dots seen in gentle perspective, like still water at dusk. On every beat a
 * pebble falls in and the dots lift into damped rings; after a held breath the last, heaviest drop
 * lands under the name, which rises on its first crest. A port of the "Dot Field Drops" Remotion
 * block (Built with Remotion - https://remotion.pro/license) from a CPU canvas to WebGL: every dot's
 * height, light, colour and size is worked out in the vertex shader, so a frame costs the main thread
 * almost nothing and the motion runs at the screen's own refresh rate, sharp at any size.
 */

const headlineFont = Bebas_Neue({ weight: "400", subsets: ["latin"], display: "block" });

export type Point = { x: number; y: number };

type Props = {
  /** Start the animation (the loader hands over). Until then it sits, prepared, on its first frame. */
  playing: boolean;
  /** Preparation progress, 0 to 1. */
  onProgress: (share: number) => void;
  /** Shaders compiled, font loaded, first frames drawn: it will start without a hitch. */
  onReady: () => void;
  /** Time to open the page, from this point on screen (where the last drop lands). */
  onReveal: (from?: Point) => void;
  /** The animation ended or WebGL failed: open the page if that hasn't started. */
  onEnd: (from?: Point) => void;
};

// ---- Look and timeline (frames at 30 fps, as designed) ---------------------------------------------
const HEADLINE = "HARSHVARDHAN";
const BG = "#091216";
const INK = "#e8f1f2";
const PRIMARY = "#6fe1e8";
const SECONDARY = "#14424b";
const SEED = 12;
const SPACING = 1.2;
const FPS = 30;
const END_FRAME = 180;
const REVEAL_FRAME = 128;

const TAU = Math.PI * 2;
const BEATS = [14, 32, 50, 68, 86];
const BEAT_AMP = [0.8, 0.85, 0.9, 0.95, 1];
const LAST = 108;
const LAST_AMP = 1.55;
const HEAD = 112;
const AMBIENT = 160;
const AMBIENT_EVERY = 36;
const AMBIENT_AMP = 0.55;
const FALL = 10;
const SPEED = 0.85;
const K = TAU / 6.4;
const FRONT = 2.4;
const TRAIL = 13;
const DAMP = 90;
const LH = 1.15;
const LIFT = 0.85;
const MAX_DROPS = 12;
const MAX_POOLS = 10;
const MAX_FLASHES = 4;
/** Device pixels the canvas may use: past this, more pixels cost fill without looking sharper. */
const MAX_PIXELS = 2560 * 1600;

type Drop = { t0: number; x: number; z: number; amp: number; big: boolean; seed: number };
type Field = ReturnType<typeof buildField>;
type RGB = [number, number, number];

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x: number) => {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const rgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
const mixRGB = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Mulberry32, seeded by an FNV-1a string hash: the same drops and splashes as the original. */
function rng(seed: string): () => number {
  let a = 2166136261 >>> 0;
  for (let i = 0; i < seed.length; i++) a = Math.imul(a ^ seed.charCodeAt(i), 16777619) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Damped spring 0 → 1 (mass 0.8, stiffness 120, damping 11), `sec` after it starts. */
function spring(sec: number) {
  if (sec <= 0) return 0;
  const w0 = Math.sqrt(120 / 0.8);
  const z = 11 / (2 * Math.sqrt(120 * 0.8));
  const wd = w0 * Math.sqrt(1 - z * z);
  const v = 1 - Math.exp(-z * w0 * sec) * (Math.cos(wd * sec) + ((z * w0) / wd) * Math.sin(wd * sec));
  return Math.abs(1 - v) < 1e-3 ? 1 : v;
}

// ---- Layout: the perspective dot plane, in CSS pixels ----------------------------------------------
function buildField(W: number, H: number) {
  const unit = Math.min(W, H) / 100;
  const ratio = W / H;
  const portrait = ratio < 0.83;
  const wide = ratio > 1.2;
  const cx = W / 2;
  const boxW = W * (portrait ? 0.84 : wide ? 0.72 : 0.8);
  const max = H * (portrait ? 0.068 : wide ? 0.13 : 0.11);
  const min = H * (portrait ? 0.031 : 0.02);
  // fitFontSize: largest size that fits the name in the box over at most two lines.
  const chars = HEADLINE.length;
  const byWidth = boxW / (Math.ceil(chars / 2) * 0.53 * 1.18);
  const byHeight = (H * (portrait ? 0.26 : 0.3)) / (2 * LH);
  const size = Math.max(min, Math.min(max, byWidth, byHeight));
  const lines = chars * size * 0.53 > boxW * 0.98 ? 2 : 1;
  const blockH = lines * size * LH;
  const ty = H * (portrait ? 0.37 : wide ? 0.4 : 0.39);
  const impactY = Math.min(H * 0.8, ty + blockH / 2 + unit * (portrait ? 13 : 10));

  const sN = unit * (portrait ? 2.8 : 2.6) * SPACING;
  const q = portrait ? 2.05 : wide ? 1.85 : 1.95;
  const zNear = H / (sN * (1 - 1 / q));
  const a = sN * zNear * zNear;
  const F = sN * zNear;
  const yh = H - a / zNear;
  const zTop = zNear * q;
  const z0 = Math.floor(zNear * 0.95);
  const z1 = Math.ceil(zTop * 1.04);
  const hw = (boxW * 0.62) / 2;
  const hh = Math.max(blockH * 0.75, unit * 4);
  const data: number[] = [];
  for (let zz = z0; zz <= z1; zz++) {
    const xm = Math.ceil(((W / 2 + sN * 2) * zz) / F);
    for (let xx = -xm; xx <= xm; xx++) {
      const sx = cx + (F * xx) / zz;
      const sy = yh + a / zz;
      const depth = clamp01((zz - zNear) / (zTop - zNear));
      const fog = 1 - 0.5 * depth * depth;
      const ex = (sx - cx) / hw;
      const ey = (sy - ty) / hh;
      const calm = 1 - 0.6 * Math.exp(-(ex * ex + ey * ey) * 1.4);
      // world x, world z, rest x, rest y, px per unit, brightness, wake-in delay
      data.push(xx, zz, sx, sy, F / zz, fog * calm, depth * 5 + (Math.abs(sx - cx) / W) * 3);
    }
  }
  return { W, H, unit, cx, yh, a, F, ty, blockW: boxW, blockH, size, impactX: cx, impactY, dots: new Float32Array(data) };
}

/** Seeded landing points, kept apart so their rings cross mid-frame. */
function buildDrops(fd: Field): Drop[] {
  const { W, H, cx, yh, a, F, impactX, impactY } = fd;
  const toWorld = (px: number, py: number) => {
    const zz = a / Math.max(1, py - yh);
    return { x: ((px - cx) * zz) / F, z: zz };
  };
  const r = rng(`dot-field-drops-${SEED}`);
  const last = toWorld(impactX, impactY);
  const out: Drop[] = [];
  const pts: { x: number; z: number }[] = [last];
  const pick = (minD: number) => {
    let best = toWorld(W * 0.5, H * 0.5);
    let bestD = -1;
    for (let tries = 0; tries < 40; tries++) {
      const p = toWorld(W * (0.1 + 0.8 * r()), H * (0.16 + 0.76 * r()));
      let d = Infinity;
      for (const o of pts) d = Math.min(d, Math.hypot(o.x - p.x, o.z - p.z));
      if (d > minD) return p;
      if (d > bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  };
  BEATS.forEach((t0, i) => {
    let p = pick(16);
    if ((i % 2 === 0) === p.x > last.x) p = { x: last.x - (p.x - last.x), z: p.z };
    pts.push(p);
    out.push({ t0, x: p.x, z: p.z, amp: BEAT_AMP[i]!, big: false, seed: i });
  });
  out.push({ t0: LAST, x: last.x, z: last.z, amp: LAST_AMP, big: true, seed: 99 });
  for (let t0 = AMBIENT, i = 0; t0 < END_FRAME + 30; t0 += AMBIENT_EVERY, i++) {
    const p = pick(12);
    pts.push(p);
    if (pts.length > 4) pts.splice(1, 1);
    out.push({ t0, x: p.x, z: p.z, amp: AMBIENT_AMP, big: false, seed: 200 + i });
  }
  return out;
}

/** Water height at one point (for the name to float on), the same sum the shader does per dot. */
function heightAt(x: number, z: number, f: number, active: Float32Array, count: number) {
  let h = 0.09 * Math.sin(0.31 * x + 0.9 + f * 0.045) * Math.sin(0.27 * z - f * 0.035);
  for (let i = 0; i < count; i++) {
    const dx = x - active[i * 4]!;
    const dz = z - active[i * 4 + 1]!;
    const r = Math.sqrt(dx * dx + dz * dz) + 1e-4;
    const phi = r - active[i * 4 + 2]!;
    if (phi > FRONT * 3.2 || phi < -TRAIL * 5) continue;
    const e = phi > 0 ? Math.exp(-(phi / FRONT) * (phi / FRONT)) : Math.exp(phi / TRAIL);
    h += ((active[i * 4 + 3]! * e) / Math.sqrt(1 + r / 14)) * Math.cos(K * phi);
  }
  return h;
}

// ---- Shaders -----------------------------------------------------------------------------------------
const DOT_VS = `
precision highp float;
attribute vec2 a_world;
attribute vec2 a_rest;
attribute vec3 a_info;
uniform vec2 u_res;
uniform float u_px;
uniform float u_f;
uniform vec4 u_drops[${MAX_DROPS}];
uniform int u_count;
uniform float u_glow;
uniform float u_sigma;
uniform float u_maxPoint;
uniform vec3 u_ink;
uniform vec3 u_primary;
uniform vec3 u_secondary;
varying vec4 v_color;
varying float v_r;
varying float v_soft;
varying float v_size;
const float K = ${K.toFixed(8)};
void main() {
  vec2 p = a_world;
  float p1 = 0.31 * p.x + 0.9 + u_f * 0.045;
  float p2 = 0.27 * p.y - u_f * 0.035;
  float s1 = sin(p1);
  float s2 = sin(p2);
  float h = 0.09 * s1 * s2;
  float gx = 0.09 * 0.31 * cos(p1) * s2;
  float gz = 0.09 * 0.27 * s1 * cos(p2);
  for (int i = 0; i < ${MAX_DROPS}; i++) {
    if (i >= u_count) break;
    vec4 d = u_drops[i];
    vec2 q = p - d.xy;
    float r = length(q) + 1e-4;
    float phi = r - d.z;
    if (phi > ${(FRONT * 3.2).toFixed(2)} || phi < ${(-TRAIL * 5).toFixed(2)}) continue;
    float e = phi > 0.0 ? exp(-(phi / ${FRONT.toFixed(2)}) * (phi / ${FRONT.toFixed(2)})) : exp(phi / ${TRAIL.toFixed(2)});
    float amp = d.w * e / sqrt(1.0 + r / 14.0);
    if (amp < 0.004) continue;
    float ph = K * phi;
    float g = -amp * K * sin(ph);
    h += amp * cos(ph);
    gx += g * q.x / r;
    gz += g * q.y / r;
  }
  float s = a_info.x;
  float k = clamp((u_f - a_info.z) / 10.0, 0.0, 1.0);
  float appear = 0.55 + 0.45 * (1.0 - pow(1.0 - k, 3.0));
  float light = (gx * 0.42 - gz * 0.9) * 0.7;
  float t = clamp(h * 1.25 + light * 0.55, -1.0, 1.0);
  vec2 pos = vec2(a_rest.x, a_rest.y - h * ${LIFT.toFixed(2)} * s - (1.0 - appear) * s * 1.5);
  float r = max(0.6, s * 0.16 * (1.0 + 1.1 * max(0.0, t) + 0.25 * max(0.0, -t)) * (0.4 + 0.6 * appear));
  gl_Position = vec4(pos.x / u_res.x * 2.0 - 1.0, 1.0 - pos.y / u_res.y * 2.0, 0.0, 1.0);
  if (u_glow < 0.5) {
    vec3 col;
    float al;
    if (t < 0.0) {
      col = mix(mix(u_ink, u_secondary, min(1.0, -t * 2.2)), u_ink, max(0.0, -t - 0.6) * 0.5);
      al = 0.34 + 0.66 * min(1.0, -t * 1.8);
    } else if (t < 0.72) {
      col = mix(u_ink, u_primary, min(1.0, t / 0.45));
      al = 0.34 + 0.7 * min(1.0, t * 2.0);
    } else {
      col = mix(u_primary, u_ink, (t - 0.72) / 0.28 * 0.55);
      al = 1.0;
    }
    float am = a_info.y * appear * (1.0 + 0.5 * max(0.0, t));
    float alpha = min(1.0, al) * clamp(am, 0.14, 1.0);
    v_color = vec4(col * alpha, alpha);
    v_r = r * u_px;
    v_soft = 1.0;
    gl_PointSize = min(u_maxPoint, 2.0 * v_r + 2.0);
  } else {
    // Crests (and deep troughs) as soft light, drawn small and blurred.
    float g = abs(t) - 0.2;
    if (g <= 0.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      v_color = vec4(0.0);
      v_r = 0.0;
      v_soft = 1.0;
      gl_PointSize = 1.0;
    } else {
      vec3 col = t > 0.0 ? u_primary : u_secondary;
      float alpha = min(1.0, g * 0.72 * (t > 0.0 ? 1.0 : 1.1));
      v_color = vec4(col * alpha, alpha);
      v_r = r * 2.6 * u_px;
      v_soft = 4.0 * u_sigma * u_px;
      gl_PointSize = min(u_maxPoint, 2.0 * (v_r + 0.5 * v_soft) + 2.0);
    }
  }
  v_size = gl_PointSize;
}`;

const DISC_FS = `
precision mediump float;
varying vec4 v_color;
varying float v_r;
varying float v_soft;
varying float v_size;
void main() {
  float d = length(gl_PointCoord - 0.5) * v_size;
  float a = clamp((v_r - d) / v_soft + 0.5, 0.0, 1.0);
  gl_FragColor = v_color * (a * a * (3.0 - 2.0 * a));
}`;

/** Pebbles, their tails and the splash droplets: a few dozen points placed on the CPU each frame. */
const SPRITE_VS = `
precision highp float;
attribute vec2 a_pos;
attribute float a_r;
attribute vec4 a_col;
uniform vec2 u_res;
uniform float u_px;
uniform float u_maxPoint;
varying vec4 v_color;
varying float v_r;
varying float v_soft;
varying float v_size;
void main() {
  gl_Position = vec4(a_pos.x / u_res.x * 2.0 - 1.0, 1.0 - a_pos.y / u_res.y * 2.0, 0.0, 1.0);
  v_color = vec4(a_col.rgb * a_col.a, a_col.a);
  v_r = a_r * u_px;
  v_soft = 1.0;
  gl_PointSize = min(u_maxPoint, 2.0 * v_r + 2.0);
  v_size = gl_PointSize;
}`;

const QUAD_VS = `
attribute vec2 a_xy;
void main() { gl_Position = vec4(a_xy, 0.0, 1.0); }`;

/** Background, the light pools and the blurred crest glow, added together ("lighter"). */
const BACK_FS = `
precision highp float;
uniform vec2 u_canvas;
uniform float u_dpr;
uniform vec3 u_bg;
uniform sampler2D u_glowTex;
uniform vec4 u_pools[${MAX_POOLS}];
uniform vec4 u_poolCol[${MAX_POOLS}];
uniform int u_poolCount;
void main() {
  vec2 p = vec2(gl_FragCoord.x, u_canvas.y - gl_FragCoord.y) / u_dpr;
  vec3 c = u_bg;
  for (int i = 0; i < ${MAX_POOLS}; i++) {
    if (i >= u_poolCount) break;
    vec4 P = u_pools[i];
    float u = length(vec2(p.x - P.x, (p.y - P.y) / P.w)) / P.z;
    float k = u < 0.5 ? mix(1.0, 0.4, u * 2.0) : mix(0.4, 0.0, min(1.0, (u - 0.5) * 2.0));
    c += u_poolCol[i].rgb * (u_poolCol[i].a * k);
  }
  c += texture2D(u_glowTex, gl_FragCoord.xy / u_canvas).rgb;
  gl_FragColor = vec4(c, 1.0);
}`;

/** Impact flashes and shock rings, then the vignette that melts the far field into the background. */
const FRONT_FS = `
precision highp float;
uniform vec2 u_canvas;
uniform vec2 u_res;
uniform float u_dpr;
uniform vec3 u_bg;
uniform vec3 u_ink;
uniform vec3 u_primary;
uniform vec4 u_flash[${MAX_FLASHES}];
uniform vec4 u_flashB[${MAX_FLASHES}];
uniform int u_flashCount;
uniform vec4 u_vig;
void main() {
  vec2 p = vec2(gl_FragCoord.x, u_canvas.y - gl_FragCoord.y) / u_dpr;
  vec4 acc = vec4(0.0);
  vec3 hot = mix(u_primary, u_ink, 0.5);
  for (int i = 0; i < ${MAX_FLASHES}; i++) {
    if (i >= u_flashCount) break;
    vec4 F = u_flash[i];
    vec4 B = u_flashB[i];
    vec2 d = p - F.xy;
    vec2 q = vec2(d.x, d.y / F.w);
    float e = length(q) + 1e-4;
    float rad = F.z * (2.5 + B.x * 1.2) * (B.y > 0.5 ? 1.4 : 1.0);
    float u = e / rad;
    vec4 g;
    if (u < 0.35) {
      float k = u / 0.35;
      g = vec4(mix(hot, u_primary, k), mix(0.75, 0.35, k) * B.z);
    } else {
      g = vec4(u_primary, mix(0.35, 0.0, min(1.0, (u - 0.35) / 0.65)) * B.z);
    }
    acc = vec4(g.rgb * g.a, g.a) + acc * (1.0 - g.a);
    float R = F.z * (1.0 + B.x * ${SPEED.toFixed(2)});
    vec2 grad = vec2(d.x / e, d.y / (F.w * F.w * e));
    float dist = abs(e - R) / max(length(grad), 1e-3);
    float lw = max(1.0, F.z * 0.1);
    float ra = clamp((lw * 0.5 - dist) * u_dpr + 0.5, 0.0, 1.0) * 0.6 * B.z;
    acc = vec4(u_primary * ra, ra) + acc * (1.0 - ra);
  }
  float va = 0.62 * clamp((distance(p, u_vig.xy) - u_vig.z) / (u_vig.w - u_vig.z), 0.0, 1.0);
  acc = vec4(u_bg * va, va) + acc * (1.0 - va);
  float ta = 0.55 * (1.0 - clamp(p.y / (u_res.y * 0.22), 0.0, 1.0));
  acc = vec4(u_bg * ta, ta) + acc * (1.0 - ta);
  gl_FragColor = acc;
}`;

function program(gl: WebGLRenderingContext, vs: string, fs: string) {
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
  const us = new Map<string, WebGLUniformLocation | null>();
  const as = new Map<string, number>();
  const u = (name: string) => {
    if (!us.has(name)) us.set(name, gl.getUniformLocation(p, name));
    return us.get(name)!;
  };
  const a = (name: string) => {
    if (!as.has(name)) as.set(name, gl.getAttribLocation(p, name));
    return as.get(name)!;
  };
  return { p, u, a };
}

/** Sets up WebGL for one screen size and returns a function that draws any frame (fractional is fine). */
function createRenderer(canvas: HTMLCanvasElement, W: number, H: number) {
  const ctx = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!ctx) throw new Error("no webgl");
  const gl: WebGLRenderingContext = ctx;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (W * H * dpr * dpr > MAX_PIXELS) dpr = Math.sqrt(MAX_PIXELS / (W * H));
  const cw = Math.round(W * dpr);
  const ch = Math.round(H * dpr);
  canvas.width = cw;
  canvas.height = ch;
  const gw = Math.max(2, Math.ceil(cw / 4));
  const gh = Math.max(2, Math.ceil(ch / 4));
  const maxPoint = (gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1] ?? 64;

  const fd = buildField(W, H);
  const drops = buildDrops(fd);
  const ink = rgb(INK);
  const primary = rgb(PRIMARY);
  const secondary = rgb(SECONDARY);
  const bg = rgb(BG);
  const splashHot = mixRGB(primary, ink, 0.6);
  const sigma = 4 * Math.max(1, Math.round(fd.unit * 0.45));
  const big = Math.max(W, H);

  const dot = program(gl, DOT_VS, DISC_FS);
  const sprite = program(gl, SPRITE_VS, DISC_FS);
  const back = program(gl, QUAD_VS, BACK_FS);
  const front = program(gl, QUAD_VS, FRONT_FS);

  const dotBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
  gl.bufferData(gl.ARRAY_BUFFER, fd.dots, gl.STATIC_DRAW);
  const dotCount = fd.dots.length / 7;
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const spriteBuf = gl.createBuffer();
  const sprites = new Float32Array(600 * 7);

  // Quarter-resolution target for the glow: drawn soft and small, scaled up smoothly.
  const glowTex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, glowTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gw, gh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, glowTex, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  gl.disable(gl.DEPTH_TEST);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  // Static uniforms.
  gl.useProgram(dot.p);
  gl.uniform2f(dot.u("u_res"), W, H);
  gl.uniform1f(dot.u("u_sigma"), sigma);
  gl.uniform1f(dot.u("u_maxPoint"), maxPoint);
  gl.uniform3fv(dot.u("u_ink"), ink);
  gl.uniform3fv(dot.u("u_primary"), primary);
  gl.uniform3fv(dot.u("u_secondary"), secondary);
  gl.useProgram(sprite.p);
  gl.uniform2f(sprite.u("u_res"), W, H);
  gl.uniform1f(sprite.u("u_px"), dpr);
  gl.uniform1f(sprite.u("u_maxPoint"), maxPoint);
  gl.useProgram(back.p);
  gl.uniform2f(back.u("u_canvas"), cw, ch);
  gl.uniform1f(back.u("u_dpr"), dpr);
  gl.uniform3fv(back.u("u_bg"), bg);
  gl.uniform1i(back.u("u_glowTex"), 0);
  gl.useProgram(front.p);
  gl.uniform2f(front.u("u_canvas"), cw, ch);
  gl.uniform2f(front.u("u_res"), W, H);
  gl.uniform1f(front.u("u_dpr"), dpr);
  gl.uniform3fv(front.u("u_bg"), bg);
  gl.uniform3fv(front.u("u_ink"), ink);
  gl.uniform3fv(front.u("u_primary"), primary);
  gl.uniform4f(front.u("u_vig"), fd.cx, H * 0.55, Math.min(W, H) * 0.32, Math.hypot(W, H) * 0.56);

  const bindDots = () => {
    gl.bindBuffer(gl.ARRAY_BUFFER, dotBuf);
    const S = 28;
    const aw = dot.a("a_world");
    const ar = dot.a("a_rest");
    const ai = dot.a("a_info");
    gl.enableVertexAttribArray(aw);
    gl.vertexAttribPointer(aw, 2, gl.FLOAT, false, S, 0);
    gl.enableVertexAttribArray(ar);
    gl.vertexAttribPointer(ar, 2, gl.FLOAT, false, S, 8);
    gl.enableVertexAttribArray(ai);
    gl.vertexAttribPointer(ai, 3, gl.FLOAT, false, S, 16);
  };
  const drawQuad = (prog: ReturnType<typeof program>) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    const l = prog.a("a_xy");
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const resetAttribs = () => {
    for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
  };

  const active = new Float32Array(MAX_DROPS * 4);
  const pools = new Float32Array(MAX_POOLS * 4);
  const poolCol = new Float32Array(MAX_POOLS * 4);
  const flash = new Float32Array(MAX_FLASHES * 4);
  const flashB = new Float32Array(MAX_FLASHES * 4);

  const project = (d: Drop) => {
    const s = fd.F / d.z;
    return { s, px: fd.cx + (fd.F * d.x) / d.z, py: fd.yh + fd.a / d.z, squash: fd.a / (fd.F * d.z) };
  };

  function draw(f: number) {
    // Ring sources alive this frame.
    let count = 0;
    for (const d of drops) {
      const age = f - d.t0;
      if (age < 0 || age > 190 || count >= MAX_DROPS) continue;
      const A = d.amp * Math.exp(-age / DAMP) * clamp01(age / 2 + 0.35);
      if (A < 0.02) continue;
      active.set([d.x, d.z, age * SPEED, A], count++ * 4);
    }

    // Light pools: two slow auras, and one spreading from each fresh drop.
    let np = 0;
    const pool = (x: number, y: number, rad: number, squash: number, col: RGB, al: number) => {
      if (al <= 0.002 || rad <= 0 || np >= MAX_POOLS) return;
      pools.set([x, y, rad, squash], np * 4);
      poolCol.set([col[0], col[1], col[2], al], np * 4);
      np++;
    };
    const auraIn = easeInOut(f / 40);
    const drift = Math.sin((f / 300) * TAU);
    pool(W * (0.16 + 0.04 * drift), H * 0.12, big * 0.62, 0.7, secondary, 0.2 * auraIn);
    pool(W * (0.86 - 0.04 * drift), H * 0.95, big * 0.58, 0.7, primary, 0.18 * auraIn);
    let nf = 0;
    let ns = 0;
    const put = (x: number, y: number, r: number, c: RGB, a: number) => {
      if (ns >= 600 || a <= 0.003) return;
      sprites.set([x, y, r, c[0], c[1], c[2], Math.min(1, a)], ns++ * 7);
    };
    for (const d of drops) {
      const age = f - d.t0;
      if (age < -FALL || age > 150) continue;
      const { s, px, py, squash } = project(d);
      if (age >= 0) pool(px, py, s * (8 + age * SPEED * 1.15), squash, primary, 0.22 * d.amp * Math.exp(-age / 45) * easeOut(age / 6));
      if (age > 26) continue;
      const size = s * (d.big ? 0.42 : 0.3);
      if (age < 0) {
        // The pebble falls, trailing a fading streak.
        const p = (age + FALL) / FALL;
        const top = d.big ? 22 : 15;
        const y = py - top * (1 - p * p) * s;
        const tail = Math.min(((2 * p * top * s) / FALL) * 2.2, s * 9);
        const ta = 0.55 * easeOut(p * 3);
        for (let j = 0; j < 8; j++) put(px, y - tail * (1 - j / 7), size * 0.55, primary, ta * (j / 7) * 0.5);
        put(px, y, size, primary, 1);
        put(px, y, size * 0.45, ink, 0.85);
        continue;
      }
      const fl = Math.pow(1 - clamp01(age / 18), 2);
      if (fl > 0 && nf < MAX_FLASHES) {
        flash.set([px, py, s, squash], nf * 4);
        flashB.set([age, d.big ? 1 : 0, fl, 0], nf * 4);
        nf++;
      }
      // Splash droplets on ballistic arcs (same seeded sequence as the original).
      const r = rng(`dfd-splash-${SEED}-${d.seed}`);
      const n = d.big ? 14 : 8;
      for (let k = 0; k < n; k++) {
        const th = (k / n) * TAU + r() * 0.6;
        const vr = (0.25 + r() * 0.35) * (d.big ? 1.3 : 1);
        const vy = (0.9 + r() * 0.9) * (d.big ? 1.35 : 1);
        const tl = (2 * vy) / 0.13;
        if (age > tl) continue;
        const hx = d.x + Math.cos(th) * vr * age;
        const hz = d.z + Math.sin(th) * vr * age;
        const hy = vy * age - (0.13 * age * age) / 2;
        const ss = fd.F / hz;
        put(fd.cx + (fd.F * hx) / hz, fd.yh + fd.a / hz - hy * ss * LIFT, ss * (0.12 + r() * 0.1) * (d.big ? 1.25 : 1), k % 3 === 0 ? splashHot : primary, 0.95 * (1 - Math.pow(age / tl, 3)));
      }
    }

    // 1. Glow, quarter resolution.
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, gw, gh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.useProgram(dot.p);
    gl.uniform1f(dot.u("u_f"), f);
    gl.uniform4fv(dot.u("u_drops"), active);
    gl.uniform1i(dot.u("u_count"), count);
    gl.uniform1f(dot.u("u_glow"), 1);
    gl.uniform1f(dot.u("u_px"), gw / W);
    resetAttribs();
    bindDots();
    gl.drawArrays(gl.POINTS, 0, dotCount);

    // 2. Background + pools + glow.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, cw, ch);
    gl.disable(gl.BLEND);
    gl.useProgram(back.p);
    gl.uniform4fv(back.u("u_pools"), pools);
    gl.uniform4fv(back.u("u_poolCol"), poolCol);
    gl.uniform1i(back.u("u_poolCount"), np);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, glowTex);
    resetAttribs();
    drawQuad(back);

    // 3. Dots.
    gl.enable(gl.BLEND);
    gl.useProgram(dot.p);
    gl.uniform1f(dot.u("u_glow"), 0);
    gl.uniform1f(dot.u("u_px"), dpr);
    resetAttribs();
    bindDots();
    gl.drawArrays(gl.POINTS, 0, dotCount);

    // 4. Pebbles and splashes.
    if (ns > 0) {
      gl.useProgram(sprite.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
      gl.bufferData(gl.ARRAY_BUFFER, sprites.subarray(0, ns * 7), gl.DYNAMIC_DRAW);
      resetAttribs();
      const ap = sprite.a("a_pos");
      const ar = sprite.a("a_r");
      const ac = sprite.a("a_col");
      gl.enableVertexAttribArray(ap);
      gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(ar);
      gl.vertexAttribPointer(ar, 1, gl.FLOAT, false, 28, 8);
      gl.enableVertexAttribArray(ac);
      gl.vertexAttribPointer(ac, 4, gl.FLOAT, false, 28, 12);
      gl.drawArrays(gl.POINTS, 0, ns);
    }

    // 5. Flashes, rings, vignette.
    gl.useProgram(front.p);
    gl.uniform4fv(front.u("u_flash"), flash);
    gl.uniform4fv(front.u("u_flashB"), flashB);
    gl.uniform1i(front.u("u_flashCount"), nf);
    resetAttribs();
    drawQuad(front);

    // Where the name floats this frame.
    const zz = fd.a / Math.max(1, fd.ty + fd.blockH * 0.6 - fd.yh);
    const bob = -heightAt(0, zz, f, active, count) * fd.unit * 0.55 * clamp01((f - HEAD) / 20);
    return bob;
  }

  const lose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
  return { fd, draw, lose };
}

export default function IntroRipple({ playing, onProgress, onReady, onReveal, onEnd }: Props) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const nameBoxRef = React.useRef<HTMLDivElement>(null);
  const nameRef = React.useRef<HTMLSpanElement>(null);
  const cb = React.useRef({ onProgress, onReady, onReveal, onEnd });
  React.useEffect(() => {
    cb.current = { onProgress, onReady, onReveal, onEnd };
  });
  const renderer = React.useRef<ReturnType<typeof createRenderer> | null>(null);
  const finished = React.useRef(false);

  const dropOnScreen = React.useCallback((): Point | undefined => {
    const r = renderer.current;
    const c = canvasRef.current;
    if (!r || !c) return undefined;
    const rect = c.getBoundingClientRect();
    return { x: rect.left + r.fd.impactX, y: rect.top + r.fd.impactY };
  }, []);

  /** Places and styles the name for frame `f` (bob from the water under it). */
  const placeName = React.useCallback((f: number, bob: number) => {
    const el = nameRef.current;
    const r = renderer.current;
    if (!el || !r) return;
    const unit = r.fd.unit;
    const s = spring((f - HEAD) / FPS);
    const blur = (1 - clamp01((f - HEAD) / 10)) * unit * 0.8;
    el.style.opacity = String(clamp01((f - HEAD) / 9));
    el.style.transform = `translate3d(0, ${((1 - s) * unit * 6 + bob).toFixed(2)}px, 0)`;
    el.style.filter = blur > 0.05 && f >= HEAD ? `blur(${blur.toFixed(2)}px)` : "none";
  }, []);

  // Prepare: font, layout, shaders, and a couple of frames drawn so the GPU has everything warm.
  React.useEffect(() => {
    const canvas = canvasRef.current;
    const box = nameBoxRef.current;
    const name = nameRef.current;
    if (!canvas || !box || !name) return;
    let live = true;
    const font = Promise.race([
      document.fonts.load(`600 64px ${headlineFont.style.fontFamily}`, HEADLINE).catch(() => undefined),
      new Promise((r) => window.setTimeout(r, 2500)),
    ]);
    cb.current.onProgress(0.2);
    void font.then(() => {
      if (!live) return;
      try {
        const W = canvas.clientWidth || window.innerWidth;
        const H = canvas.clientHeight || window.innerHeight;
        const r = createRenderer(canvas, W, H);
        renderer.current = r;
        const { fd } = r;
        box.style.left = `${(W - fd.blockW) / 2}px`;
        box.style.width = `${fd.blockW}px`;
        box.style.top = `${fd.ty - fd.blockH / 2}px`;
        name.style.fontSize = `${fd.size}px`;
        name.style.textShadow = `0 0 ${Math.round(fd.unit * 2.6)}px rgba(9,18,22,0.9)`;
        cb.current.onProgress(0.6);
        r.draw(LAST + 4); // exercises every pass: rings, pools, flash, splash
        placeName(0, r.draw(0));
        cb.current.onProgress(1);
        cb.current.onReady();
      } catch {
        finished.current = true;
        cb.current.onEnd();
      }
    });
    const lost = (e: Event) => {
      e.preventDefault();
      if (finished.current) return;
      finished.current = true;
      cb.current.onEnd();
    };
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      live = false;
      canvas.removeEventListener("webglcontextlost", lost);
      renderer.current?.lose();
      renderer.current = null;
    };
  }, [placeName]);

  // Play: frames follow the real clock, so it's as smooth as the screen allows. A hitch (a busy
  // main thread, a background tab) advances it by at most two frames, so nothing gets skipped.
  React.useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let f = 0;
    let last = performance.now();
    let revealed = false;
    const tick = (now: number) => {
      const r = renderer.current;
      if (!r) return;
      f += (Math.min(now - last, 66) / 1000) * FPS;
      last = now;
      placeName(f, r.draw(f));
      if (!revealed && f >= REVEAL_FRAME) {
        revealed = true;
        cb.current.onReveal(dropOnScreen());
      }
      if (f >= END_FRAME) {
        if (!finished.current) {
          finished.current = true;
          cb.current.onEnd(dropOnScreen());
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame((now) => {
      last = now;
      tick(now);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, placeName, dropOnScreen]);

  return (
    <div aria-hidden className="absolute inset-0 bg-[#091216]">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div ref={nameBoxRef} className="absolute flex justify-center">
        <span
          ref={nameRef}
          className={headlineFont.className}
          style={{
            display: "inline-block",
            opacity: 0,
            fontWeight: 600,
            lineHeight: LH,
            letterSpacing: "-0.035em",
            color: INK,
            willChange: "transform, opacity",
            textAlign: "center",
          }}
        >
          {HEADLINE}
        </span>
      </div>
    </div>
  );
}
