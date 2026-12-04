/*! sceny.js 2026-12-03: sceny pikselowe tuKamil na silniku iso (Pixel Plays, MIT, (c) 2026 Amir Mushich). */
(() => {
"use strict";
const __m = {};
__m["lib/iso/silnik.js"] = (() => {
const __e = {};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const bayerAt = (ix, iy) => BAYER[(iy & 3) * 4 + (ix & 3)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y) {
const ix = Math.floor(x), iy = Math.floor(y), fx = ease(x - ix), fy = ease(y - iy);
return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), fx), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy);
}
const rgb = (r, g, b) => (255 << 24 | Math.min(255, Math.max(0, b) | 0) << 16 | Math.min(255, Math.max(0, g) | 0) << 8 | Math.min(255, Math.max(0, r) | 0)) >>> 0;
const rozloz = (c) => [c & 255, (c >> 8) & 255, (c >> 16) & 255];
const COOL = [46, 38, 84];
const WARM = [255, 232, 180];
const SHOE = [226, 222, 212];
const BARK = [92, 74, 60];
const GRASS = [[34, 62, 50], [52, 88, 52], [82, 118, 54], [124, 146, 62], [168, 172, 76]];
const SIN = 0.5;
const COS = Math.sqrt(3) / 2;
const R2 = Math.SQRT2;
const KIND_NONE = 0;
const KIND_GRASS = 3;
const ramps = new Map();
function rampOf(c) {
const klucz = `${c[0] | 0},${c[1] | 0},${c[2] | 0}`;
let ramp = ramps.get(klucz);
if (ramp) return ramp;
const mix = (m, t, k) => rgb(lerp(c[0] * m, t[0], k), lerp(c[1] * m, t[1], k), lerp(c[2] * m, t[2], k));
ramp = [mix(0.4, COOL, 0.34), mix(0.62, COOL, 0.18), mix(0.84, COOL, 0.05), mix(1, WARM, 0), mix(1.1, WARM, 0.22)];
ramps.set(klucz, ramp);
return ramp;
}
const CROWN = [[0.1, 0, 3.7, 1.6], [-1.4, -0.7, 3.3, 1.2], [1.6, 0.7, 3.4, 1.25], [-0.6, 1.1, 3.9, 1.1], [0.9, -1.1, 4, 1.1], [0.2, 0.1, 4.9, 1.05]];
const LEAF_DEEP = [58, 84, 62];
const LEAF_MID = [100, 126, 78];
const LEAF_SILVER = [146, 162, 112];
const ARROW = ['....ooooo....', '....oXXXo....', '....oXXXo....', '....oXXXo....', 'oooooXXXooooo', 'oXXXXXXXXXXXo', '.oXXXXXXXXXo.', '..oXXXXXXXo..', '...oXXXXXo...', '....oXXXo....', '.....oXo.....', '......o......'];
function scena(canvas, { w = 360, h = 280, skala = 10, originX = 0, originY = 0, shadowX = 1.3, shadowY = -0.12, tlo = [246, 240, 228] } = {}) {
const W = w, H = h, S = skala;
const OX = W / 2 + originX, OY = H / 2 + originY;
if (canvas) { canvas.width = W; canvas.height = H; }
const ctx = canvas ? canvas.getContext('2d') : null;
const image = ctx ? ctx.createImageData(W, H) : { data: new Uint8ClampedArray(W * H * 4) };
const pix = new Uint32Array(image.data.buffer);
const zb = new Float32Array(W * H), bakedPix = new Uint32Array(W * H), bakedZ = new Float32Array(W * H);
const ground = new Uint8Array(W * H), shadowMask = new Uint8Array(W * H), groundZ = new Float32Array(W * H).fill(-2e9);
const kinds = new Uint8Array(W * H), staticShadow = new Uint8Array(W * H);
const GRADIENT_Y = COS / (S * SIN), EDGE = 0.28;
const STILL = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const tufts = [], leaves = [], pendingShadows = [];
const tuftLit = GRASS.map((c) => rgb(...c)), tuftDark = GRASS.map((c) => rgb(c[0] * 0.54, c[1] * 0.52, c[2] * 0.72));
let tloKolor = rgb(...tlo);
let capture = null; // gdy ustawione, sphere() zapisuje piksele zamiast rysować (liście na wietrze)
function tint(i, r, g, b) { const c = pix[i]; pix[i] = rgb((c & 255) * r, ((c >> 8) & 255) * g, ((c >> 16) & 255) * b); }
function project(x, y, z) {
const u = (x - y) / R2, v = (x + y) / R2;
return { sx: OX + u * S, sy: OY + (v * SIN - z * COS) * S, d: v * COS + z * SIN };
}
function unproject(sx, sy) {
const u = (sx - OX) / S, v = (sy - OY) / (S * SIN);
return { x: (u + v) / R2, y: (v - u) / R2 };
}
const glebia = (x, y, z = 0) => ((x + y) / R2) * COS + z * SIN;
function unprojectZ(sx, sy, hgt) { return unproject(sx, sy + hgt * COS * S); }
function plane(x0, y0, x1, y1, hgt, kolorOf, kind = 0) {
const rogi = [project(x0, y0, hgt), project(x1, y0, hgt), project(x0, y1, hgt), project(x1, y1, hgt)];
const sx0 = Math.max(0, Math.floor(Math.min(...rogi.map((r) => r.sx)))), sx1 = Math.min(W - 1, Math.ceil(Math.max(...rogi.map((r) => r.sx))));
const sy0 = Math.max(0, Math.floor(Math.min(...rogi.map((r) => r.sy)))), sy1 = Math.min(H - 1, Math.ceil(Math.max(...rogi.map((r) => r.sy))));
for (let iy = sy0; iy <= sy1; iy++) for (let ix = sx0; ix <= sx1; ix++) {
const g = unprojectZ(ix + 0.5, iy + 0.5, hgt);
if (g.x < x0 || g.x >= x1 || g.y < y0 || g.y >= y1) continue;
const i = iy * W + ix, d = glebia(g.x, g.y, hgt);
if (d <= zb[i]) continue;
const c = kolorOf(g.x, g.y, ix, iy, i);
if (!c) continue;
zb[i] = d; pix[i] = c; kinds[i] = kind;
}
}
function sphere(x, y, z, r, c, mode) {
const ramp = rampOf(c);
const p = project(x, y, z), rp = Math.max(r * S, 0.75);
const y0 = Math.max(0, Math.floor(p.sy - rp)), y1 = Math.min(H - 1, Math.ceil(p.sy + rp));
const x0 = Math.max(0, Math.floor(p.sx - rp)), x1 = Math.min(W - 1, Math.ceil(p.sx + rp));
for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
const dx = (ix + 0.5 - p.sx) / rp, dy = (iy + 0.5 - p.sy) / rp, nn = dx * dx + dy * dy;
if (nn > 1) continue;
const nz = Math.sqrt(1 - nn), d = p.d + r * nz, i = iy * W + ix;
if (d <= zb[i]) continue;
let l = clamp(-0.55 * dx - 0.6 * dy + 0.58 * nz, 0, 1);
if (mode === 'rough') l += (hash(ix, iy) - 0.5) * 0.55;
if (dy > 0.35) l = Math.max(l, 0.12 + dy * 0.24); // ciepłe światło odbite od ziemi
if (capture) { capture.push(ix, iy, d, ramp[clamp(Math.floor(l * 4.4 + 0.2 + (bayerAt(ix, iy) - 0.5) * 0.7), 0, 4)]); continue; }
zb[i] = d;
if (mode === 'gloss' && l > 0.9) { pix[i] = rgb(255, 250, 232); continue; }
if (mode === 'solid') { pix[i] = ramp[clamp(Math.floor(l * 4.4 + 0.2), 1, 4)]; continue; }
pix[i] = ramp[clamp(Math.floor(l * 4.4 + 0.2 + (bayerAt(ix, iy) - 0.5) * 0.7), 0, 4)];
}
}
function capsule(a, b, r0, r1, colorOf, mode) {
const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
const n = Math.max(1, Math.ceil(len / (Math.min(r0, r1) * 0.45)));
for (let k = 0; k <= n; k++) {
const t = k / n, z = lerp(a[2], b[2], t);
sphere(lerp(a[0], b[0], t), lerp(a[1], b[1], t), z, lerp(r0, r1, t), colorOf(z), mode);
}
}
function box(x0, y0, z0, x1, y1, z1, c, seed = 0, gora = true) {
const ramp = rampOf(c);
const paint = (x, y, z, base, grain) => {
const p = project(x, y, z), ix = p.sx | 0, iy = p.sy | 0;
if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
const i = iy * W + ix;
if (p.d <= zb[i]) return;
zb[i] = p.d;
pix[i] = ramp[clamp(Math.floor(base + (grain - 0.5) * 1.3 + (bayerAt(ix, iy) - 0.5) * 0.5), 0, 4)];
};
const step = 0.45 / S, longX = x1 - x0 >= y1 - y0;
if (gora) for (let a = x0; a <= x1; a += step) for (let b = y0; b <= y1; b += step) paint(a, b, z1, 3.4, longX ? noise(a * 0.8 + seed, b * 9) : noise(a * 9, b * 0.8 + seed));
for (let a = x0; a <= x1; a += step) for (let b = z0; b <= z1; b += step) paint(a, y1, b, 2.3, noise(a * 0.8 + seed, b * 9));
for (let a = y0; a <= y1; a += step) for (let b = z0; b <= z1; b += step) paint(x1, a, b, 1.2, noise(a * 0.8 + seed, b * 9));
}
function castShadow(x, y, z, r, strength = 1, dither = 0.4, z0 = 0) {
const hgt = z - z0, p = project(x + shadowX * hgt, y + shadowY * hgt, z0);
const rx = r * S * 1.05, ry = rx * SIN + 1;
const y0 = Math.max(0, Math.floor(p.sy - ry)), y1 = Math.min(H - 1, Math.ceil(p.sy + ry));
const x0 = Math.max(0, Math.floor(p.sx - rx)), x1 = Math.min(W - 1, Math.ceil(p.sx + rx));
for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
const dx = (ix + 0.5 - p.sx) / rx, dy = (iy + 0.5 - p.sy) / ry;
if (dx * dx + dy * dy + (bayerAt(ix, iy) - 0.5) * dither > 1) continue;
const i = iy * W + ix;
if (shadowMask[i] < strength) shadowMask[i] = strength;
}
}
function applyShadows(refZ) {
for (let i = 0; i < pix.length; i++) {
const s = shadowMask[i];
if (!s) continue;
shadowMask[i] = 0;
if (!ground[i] || zb[i] !== refZ[i]) continue;
if (s === 1) tint(i, 0.54, 0.52, 0.72); else tint(i, 0.36, 0.34, 0.56);
}
}
function shadeEdges() {
for (let iy = 1; iy < H - 1; iy++) for (let ix = 1; ix < W - 1; ix++) {
const i = iy * W + ix, d = zb[i];
if (d < -1e8 || d === groundZ[i]) continue;
const a = i - W, b = i + W, c = i - 1, e = i + 1;
if (zb[a] === groundZ[a] || zb[b] === groundZ[b] || zb[c] === groundZ[c] || zb[e] === groundZ[e]) tint(i, 0.68, 0.66, 0.76);
else if (d - zb[a] - GRADIENT_Y > EDGE || d - zb[c] > EDGE) {
const q = pix[i];
pix[i] = rgb(lerp(q & 255, WARM[0], 0.3), lerp((q >> 8) & 255, WARM[1], 0.3), lerp((q >> 16) & 255, WARM[2], 0.22));
} else if (zb[e] - d > EDGE || zb[b] - GRADIENT_Y - d > EDGE) tint(i, 0.74, 0.72, 0.82);
}
}
function growGrass(gestosc = 0.17) {
for (let iy = 3; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
const i = iy * W + ix;
if (kinds[i] !== KIND_GRASS || hash(ix * 3, iy * 5) > gestosc) continue;
tufts.push({
ix, iy, i, height: 1 + ((hash(ix, iy * 2) * 3) | 0), base: Math.round(noise(ix * 0.09, iy * 0.18) * 2.2),
phase: ix * 0.11 + iy * 0.19 + hash(ix, iy) * 0.9,
bloom: hash(ix * 7, iy) < 0.022 ? rgb(...(hash(ix, iy) > 0.5 ? [250, 246, 226] : [240, 200, 84])) : 0,
});
}
}
function drawTufts(t) {
for (const tuft of tufts) {
const gust = Math.sin(t * 0.8 + tuft.phase) + 0.5 * Math.sin(t * 2.1 + tuft.phase * 2.3);
const colors = staticShadow[tuft.i] ? tuftDark : tuftLit;
for (let k = 1; k <= tuft.height; k++) {
const jx = tuft.ix + Math.round((gust * 0.95 * k) / 3), jy = tuft.iy - k;
if (jx < 0 || jx >= W || jy < 0) continue;
const j = jy * W + jx;
if ((kinds[j] !== KIND_GRASS && kinds[j] !== KIND_NONE) || zb[j] !== groundZ[j]) continue;
pix[j] = tuft.bloom && k === tuft.height ? tuft.bloom : colors[clamp(tuft.base + k + (gust > 1 ? 1 : 0), 1, 4)];
}
}
}
function drawLeaves(t) {
for (const leaf of leaves) {
const reach = clamp((leaf.z - leaf.z0 - 2.5 * leaf.s) / (3 * leaf.s), 0.3, 1);
const swayX = (Math.sin(t * 0.9 + leaf.x * 0.5 + leaf.z * 0.7) + 0.55 * Math.sin(t * 2.3 + leaf.k * 1.7)) * reach;
const dx = Math.round(swayX * 0.9), dy = Math.round(Math.sin(t * 1.3 + leaf.y + leaf.k) * reach * 0.45);
const px = leaf.pixels;
for (let n = 0; n < px.length; n += 4) {
const ix = px[n] + dx, iy = px[n + 1] + dy;
if (ix < 0 || iy < 0 || ix >= W || iy >= H) continue;
const i = iy * W + ix;
if (px[n + 2] <= zb[i]) continue;
zb[i] = px[n + 2]; pix[i] = px[n + 3];
}
if (leaf.k % 2 === 0) castShadow(leaf.x + swayX * 0.12, leaf.y, leaf.z, leaf.r, 1, 0.4, leaf.z0);
}
}
function bakeOcclusion() {
const offsets = [];
for (const r of [2, 4]) for (let k = 0; k < 8; k++) offsets.push([Math.round(Math.cos((k * Math.PI) / 4) * r), Math.round(Math.sin((k * Math.PI) / 4) * r * 0.7)]);
for (let iy = 4; iy < H - 4; iy++) for (let ix = 4; ix < W - 4; ix++) {
const i = iy * W + ix;
if (!ground[i] || zb[i] !== groundZ[i]) continue;
let hits = 0;
for (const [ox, oy] of offsets) { const j = (iy + oy) * W + ix + ox; if (zb[j] !== groundZ[j] && zb[j] > zb[i]) hits++; }
if (!hits) continue;
if (hits >= 8) tint(i, 0.56, 0.54, 0.72); else if (hits / 8 > bayerAt(ix, iy)) tint(i, 0.74, 0.72, 0.84);
}
}
function plot(x, y, z, color) {
const p = project(x, y, z), ix = p.sx | 0, iy = p.sy | 0;
if (ix < 0 || iy < 0 || ix >= W || iy >= H) return;
const i = iy * W + ix;
if (p.d <= zb[i]) return;
zb[i] = p.d; pix[i] = color;
}
function growTree(x, y, scale = 1, count = 420, seed = 0, z0 = 0, liscie = null) {
const bark = () => BARK;
const L = liscie || [LEAF_DEEP, LEAF_MID, LEAF_SILVER];
capsule([x, y, z0], [x + 0.3 * scale, y + 0.1 * scale, z0 + 2.2 * scale], 0.36 * scale, 0.22 * scale, bark, 'rough');
capsule([x + 0.3 * scale, y + 0.1 * scale, z0 + 2.2 * scale], [x - 0.8 * scale, y - 0.4 * scale, z0 + 3.3 * scale], 0.2 * scale, 0.13 * scale, bark, 'rough');
capsule([x + 0.3 * scale, y + 0.1 * scale, z0 + 2.2 * scale], [x + 1.2 * scale, y + 0.4 * scale, z0 + 3.4 * scale], 0.2 * scale, 0.13 * scale, bark, 'rough');
for (let n = 0; n < count; n++) {
const k = n + seed, [cx, cy, cz, spread] = CROWN[n % CROWN.length];
const a = hash(k, 7) * 6.283, tilt = hash(k, 8) * 2 - 1, d = Math.cbrt(hash(k, 9)) * spread, flat = Math.sqrt(1 - tilt * tilt);
const rx = cx + Math.cos(a) * flat * d, ry = cy + Math.sin(a) * flat * d, rz = cz + tilt * d * 0.8;
const tone = hash(k, 10) + (rz - 4.2) * 0.22 + (d / spread - 0.5) * 0.3;
const leaf = tone > 0.72 ? L[2] : tone > 0.3 ? L[1] : L[0];
capture = [];
sphere(x + rx * scale, y + ry * scale, z0 + rz * scale, (0.2 + hash(k, 11) * 0.22) * scale, leaf, 'rough');
leaves.push({ x: x + rx * scale, y: y + ry * scale, z: z0 + rz * scale, z0, s: scale, k, r: 0.42 * scale, pixels: capture });
capture = null;
}
}
function figure(px, py, yaw, pose, palette, addBone = dynamicAdd) {
const fx = Math.cos(yaw), fy = Math.sin(yaw), sx = -fy, sy = fx, base = pose.z || 0, k = pose.scale || 1;
const P = (a, b, c) => [px + (fx * a + sx * b) * k, py + (fy * a + sy * b) * k, c * k + base];
const add = (a, b, r0, r1, f) => addBone(a, b, r0 * k, r1 * k, f);
const t = palette;
const shirt = (z) => (Math.floor((z - base) / k * 3.2) % 2 ? t.shirt : t.stripe);
const legs = () => t.legs, skin = () => t.skin;
const crouch = pose.crouch || 0, lean = pose.lean || 0;
const hipZ = 1.28 - crouch * 0.4, hipA = -crouch * 0.15;
const shA = hipA + Math.sin(lean) * 0.95, shZ = hipZ + Math.cos(lean) * 0.95;
const neck = P(shA, 0, shZ + 0.08), head = P(shA + Math.sin(lean) * 0.32, 0, shZ + 0.36);
const stance = pose.stance == null ? 0.2 : pose.stance;
const footB = P(-stance * 1.2, 0.2, 0.12), footF = P(stance * 2, -0.2, 0.12);
const kneeB = P(-stance * 0.4 + crouch * 0.12, 0.22, 0.68 - crouch * 0.1);
const kneeF = P(stance * 1.2 + crouch * 0.34, -0.22, 0.72 - crouch * 0.08);
const hipB = P(hipA, 0.15, hipZ), hipF = P(hipA, -0.15, hipZ);
add(hipB, kneeB, 0.17, 0.13, legs); add(kneeB, footB, 0.13, 0.1, legs);
add(hipF, kneeF, 0.17, 0.13, legs); add(kneeF, footF, 0.13, 0.1, legs);
add(footB, P(-stance * 1.2 + 0.16, 0.2, 0.08), 0.1, 0.09, () => t.shoe || SHOE);
add(footF, P(stance * 2 + 0.16, -0.2, 0.08), 0.1, 0.09, () => t.shoe || SHOE);
add(P(hipA, 0, hipZ), neck, 0.3, 0.32, shirt);
add(neck, head, 0.11, 0.12, skin);
add(head, head, 0.24, 0.24, () => t.skin);
const hh = [head[0] - fx * 0.06 * k, head[1] - fy * 0.06 * k, head[2] + 0.08 * k];
add(hh, hh, 0.205, 0.205, () => t.hair);
const shR = P(shA, 0.36, shZ - 0.03), shL = P(shA, -0.36, shZ - 0.03);
const armR = pose.armR == null ? 0 : pose.armR, armL = pose.armL == null ? 0.08 : pose.armL;
const elbowR = P(shA + Math.sin(armR) * 0.46, 0.4, shZ - 0.03 - Math.cos(armR) * 0.46);
const handR = P(shA + Math.sin(armR + 0.18) * 0.95, 0.42, shZ - 0.03 - Math.cos(armR + 0.18) * 0.95);
const elbowL = P(shA + Math.sin(armL) * 0.46, -0.42, shZ - 0.03 - Math.cos(armL) * 0.46);
const handL = P(shA + Math.sin(armL + 0.2) * 0.9, -0.43, shZ - 0.03 - Math.cos(armL + 0.2) * 0.9);
add(shR, elbowR, 0.12, 0.1, shirt); add(elbowR, handR, 0.09, 0.08, skin);
add(shL, elbowL, 0.12, 0.1, shirt); add(elbowL, handL, 0.09, 0.08, skin);
return { handR, handL, head };
}
let cienZ0 = 0;
function dynamicAdd(a, b, r0, r1, f) { capsule(a, b, r0, r1, f, 'solid'); pendingShadows.push(a, r0, b, r1, cienZ0); }
function ustawZiemieCienia(z0) { cienZ0 = z0; }
function flushShadows() {
for (let i = 0; i < pendingShadows.length; i += 5) {
const a = pendingShadows[i], ra = pendingShadows[i + 1], c = pendingShadows[i + 2], z0 = pendingShadows[i + 4];
const n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) / 0.25));
for (let k = 0; k <= n; k++) { const t = k / n; castShadow(lerp(a[0], c[0], t), lerp(a[1], c[1], t), lerp(a[2], c[2], t), ra * 0.9, 1, 0, z0); }
if (a[2] - z0 < 0.25) castShadow(a[0], a[1], z0, 0.2, 2, 0, z0); // cień kontaktowy pod stopami
}
pendingShadows.length = 0;
}
function drawDots(points, color) {
for (const [sx, sy] of points) { const ix = sx | 0, iy = sy | 0; if (ix >= 0 && iy >= 0 && ix < W && iy < H) pix[iy * W + ix] = color; }
}
const INK = rgb(28, 27, 25), SIGNAL = rgb(255, 214, 10), PAPER = rgb(255, 255, 255);
function haloDots(points) {
const halo = [];
for (const [x, y] of points) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) halo.push([x + dx, y + dy]);
drawDots(halo, PAPER);
}
function drawArrow(sx, sy, time, kolor = SIGNAL) {
const bob = STILL ? 0 : (Math.floor(time * 3) % 2) * 2;
const left = Math.round(sx) - 6, top = Math.round(sy) - ARROW.length - bob, ink = [], fill = [];
ARROW.forEach((row, y) => [...row].forEach((cell, x) => { if (cell === 'o') ink.push([left + x, top + y]); if (cell === 'X') fill.push([left + x, top + y]); }));
haloDots(ink); drawDots(ink, INK); drawDots(fill, kolor);
}
function wyczysc(kolor) {
if (kolor) tloKolor = rgb(...kolor);
zb.fill(-1e9); pix.fill(tloKolor); ground.fill(0); kinds.fill(0); groundZ.fill(-2e9);
shadowMask.fill(0); staticShadow.fill(0); tufts.length = 0; leaves.length = 0; pendingShadows.length = 0;
}
function utrwalZiemie() {
for (let i = 0; i < pix.length; i++) if (zb[i] > -1e8) ground[i] = 1;
groundZ.set(zb);
}
function zapiszTlo({ ao = true } = {}) {
if (ao) bakeOcclusion();
staticShadow.set(shadowMask);
applyShadows(groundZ);
bakedPix.set(pix); bakedZ.set(zb);
}
function przywroc() { pix.set(bakedPix); zb.set(bakedZ); }
function pokaz() { if (ctx) ctx.putImageData(image, 0, 0); }
function swiatlo(sx, sy, r, kolor = [255, 214, 140], sila = 0.5) {
const y0 = Math.max(0, Math.floor(sy - r)), y1 = Math.min(H - 1, Math.ceil(sy + r)), x0 = Math.max(0, Math.floor(sx - r)), x1 = Math.min(W - 1, Math.ceil(sx + r));
for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
const dx = (ix + 0.5 - sx) / r, dy = (iy + 0.5 - sy) / (r * 0.75), dd = dx * dx + dy * dy;
if (dd >= 1 || zb[iy * W + ix] < -1e8) continue;
const poziom = Math.floor((1 - Math.sqrt(dd)) * 3 + bayerAt(ix, iy) - 0.5) / 3;
if (poziom <= 0) continue;
const i = iy * W + ix, c = pix[i], k = poziom * sila;
pix[i] = rgb((c & 255) + (kolor[0] - (c & 255) * 0.3) * k, ((c >> 8) & 255) + (kolor[1] - ((c >> 8) & 255) * 0.3) * k, ((c >> 16) & 255) + (kolor[2] - ((c >> 16) & 255) * 0.3) * k);
}
}
function ciemnosc(zrodla, noc = 0.3) {
for (let iy = 0; iy < H; iy++) for (let ix = 0; ix < W; ix++) {
if (zb[iy * W + ix] < -1e8) continue; // tło zostaje w kolorze strony
let jas = 0;
for (const z of zrodla) { const dx = (ix - z.sx) / z.r, dy = (iy - z.sy) / (z.r * 0.8); jas = Math.max(jas, 1 - Math.sqrt(dx * dx + dy * dy)); }
const p = clamp(Math.floor(clamp(jas * 1.6, 0, 1) * 4 + bayerAt(ix, iy) - 0.5), 0, 4) / 4;
if (p >= 1) continue;
const i = iy * W + ix, c = pix[i], m = noc + (1 - noc) * p, k = (1 - p) * 0.25;
pix[i] = rgb(lerp((c & 255) * m, COOL[0] * 0.5, k), lerp(((c >> 8) & 255) * m, COOL[1] * 0.5, k), lerp(((c >> 16) & 255) * m, COOL[2] * 0.6, k));
}
}
function mgla(kolor, od, doG, sila = 0.7) {
const [r, g, b] = kolor;
for (let i = 0; i < pix.length; i++) {
const d = zb[i];
if (d < -1e8) continue;
const t = clamp((od - d) / (od - doG), 0, 1);
if (!t) continue;
const ix = i % W, iy = (i / W) | 0, q = (Math.floor(t * 3 + bayerAt(ix, iy) - 0.5) / 3) * sila;
if (q <= 0) continue;
const c = pix[i];
pix[i] = rgb(lerp(c & 255, r, q), lerp((c >> 8) & 255, g, q), lerp((c >> 16) & 255, b, q));
}
}
return {
W, H, S, canvas, ctx, pix, zb, bakedPix, bakedZ, ground, groundZ, kinds, shadowMask, staticShadow, tufts, leaves, pendingShadows,
STILL, WIND_FPS: 8, rgb, rampOf, tint, project, unproject, unprojectZ, plane, glebia, sphere, capsule, box, castShadow, applyShadows, shadeEdges,
growGrass, drawTufts, drawLeaves, bakeOcclusion, plot, growTree, figure, dynamicAdd, ustawZiemieCienia, flushShadows,
drawDots, haloDots, drawArrow, wyczysc, utrwalZiemie, zapiszTlo, przywroc, pokaz, swiatlo, ciemnosc, mgla,
get tlo() { return tloKolor; },
};
}
return Object.assign(__e, { "bayerAt": bayerAt, "clamp": clamp, "lerp": lerp, "ease": ease, "hash": hash, "noise": noise, "rgb": rgb, "rozloz": rozloz, "COOL": COOL, "WARM": WARM, "SHOE": SHOE, "BARK": BARK, "GRASS": GRASS, "SIN": SIN, "COS": COS, "R2": R2, "KIND_NONE": KIND_NONE, "KIND_GRASS": KIND_GRASS, "rampOf": rampOf, "LEAF_DEEP": LEAF_DEEP, "LEAF_MID": LEAF_MID, "LEAF_SILVER": LEAF_SILVER, "scena": scena });
})();
__m["lib/sceny/czcionka.js"] = (() => {
const __e = {};
const WZORY = {
A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.',
E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##', H: '#.#|#.#|###|#.#|#.#',
I: '###|.#.|.#.|.#.|###', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###',
M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#', O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..',
Q: '.#.|#.#|#.#|##.|.##', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.',
U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|.#.|.#.', W: '#...#|#...#|#.#.#|##.##|#...#', X: '#.#|#.#|.#.|#.#|#.#',
Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###', Ł: '#..|#.#|##.|#..|###',
0: '###|#.#|#.#|#.#|###', 1: '.#.|##.|.#.|.#.|###', 2: '##.|..#|.#.|#..|###', 3: '##.|..#|.#.|..#|##.',
4: '#.#|#.#|###|..#|..#', 5: '###|#..|##.|..#|##.', 6: '.##|#..|###|#.#|###', 7: '###|..#|.#.|.#.|.#.',
8: '###|#.#|###|#.#|###', 9: '###|#.#|###|..#|##.',
' ': '...|...|...|...|...', '.': '...|...|...|...|.#.', ',': '...|...|...|.#.|#..', ':': '...|.#.|...|.#.|...',
'%': '#.#|..#|.#.|#..|#.#', '-': '...|...|###|...|...', '+': '...|.#.|###|.#.|...', '/': '..#|..#|.#.|#..|#..',
'(': '.#.|#..|#..|#..|.#.', ')': '.#.|..#|..#|..#|.#.', '?': '##.|..#|.#.|...|.#.', '!': '.#.|.#.|.#.|...|.#.',
"'": '.#.|.#.|...|...|...', '·': '...|...|.#.|...|...', '>': '#..|.#.|..#|.#.|#..', '<': '..#|.#.|#..|.#.|..#',
'=': '...|###|...|###|...', '*': '...|#.#|.#.|#.#|...', '„': '...|...|...|...|#.#', '”': '#.#|#.#|...|...|...',
'"': '#.#|#.#|...|...|...', '#': '#.#|###|#.#|###|#.#', _: '...|...|...|...|###',
};
const DIAKRYTYKI = { Ą: ['A', 'og'], Ć: ['C', 'kr'], Ę: ['E', 'og'], Ń: ['N', 'kr'], Ó: ['O', 'kr'], Ś: ['S', 'kr'], Ź: ['Z', 'kr'], Ż: ['Z', 'kropka'] };
function glif(ch) {
let wzor = WZORY[ch], znak = null;
if (!wzor && DIAKRYTYKI[ch]) { wzor = WZORY[DIAKRYTYKI[ch][0]]; znak = DIAKRYTYKI[ch][1]; }
if (!wzor) wzor = WZORY['?'];
const wiersze = wzor.split('|');
return { wiersze, znak, w: wiersze[0].length };
}
function szerokosc(tekst, skala = 1) {
const znaki = [...String(tekst).toUpperCase()];
return Math.max(0, znaki.reduce((a, ch) => a + glif(ch).w + 1, 0) - 1) * skala;
}
const WIERSZ = 8;
function punktyNapisu(tekst, x = 0, y = 0, skala = 1) {
const punkty = [];
let x0 = x;
for (const ch of String(tekst).toUpperCase()) {
const { wiersze, znak, w } = glif(ch);
wiersze.forEach((wiersz, r) => [...wiersz].forEach((p, c) => { if (p === '#') punkty.push([x0 + c * skala, y + r * skala]); }));
if (znak === 'kr') punkty.push([x0 + (w - 1) * skala, y - 2 * skala], [x0 + (w - 2) * skala, y - skala]);
if (znak === 'kropka') punkty.push([x0 + Math.floor(w / 2) * skala, y - 2 * skala]);
if (znak === 'og') punkty.push([x0 + (w - 1) * skala, y + 5 * skala]);
x0 += (w + 1) * skala;
}
return punkty;
}
function napis(s, tekst, x, y, kolor, { skala = 1, srodek = false, tlo = 0 } = {}) {
const x0 = Math.round(srodek ? x - szerokosc(tekst, skala) / 2 : x), y0 = Math.round(y);
const punkty = punktyNapisu(tekst, x0, y0, skala), { pix, W, H } = s;
if (tlo && s.nocTekst) { const l = 0.3 * (kolor & 255) + 0.59 * ((kolor >> 8) & 255) + 0.11 * ((kolor >> 16) & 255); if (l < 70) kolor = s.nocTekst[0]; else if (l < 150) kolor = s.nocTekst[1]; }
if (globalThis.__slad) globalThis.__slad.push({ r: 'n', tekst, x0, x1: x0 + szerokosc(tekst, skala) - 1, y0, y1: y0 + 5 * skala - 1 });
const stawiaj = (px, py, c) => {
for (let dy = 0; dy < skala; dy++) for (let dx = 0; dx < skala; dx++) {
const ix = px + dx, iy = py + dy;
if (ix >= 0 && iy >= 0 && ix < W && iy < H) pix[iy * W + ix] = c;
}
};
if (tlo) for (const [px, py] of punkty) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) stawiaj(px + dx * skala, py + dy * skala, tlo);
for (const [px, py] of punkty) stawiaj(px, py, kolor);
return x0 + szerokosc(tekst, skala);
}
return Object.assign(__e, { "szerokosc": szerokosc, "WIERSZ": WIERSZ, "punktyNapisu": punktyNapisu, "napis": napis });
})();
__m["generative/rng.js"] = (() => {
const __e = {};
function hashNapisu(str, seed = 0) {
let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
for (let i = 0; i < str.length; i++) {
const ch = str.charCodeAt(i);
h1 = Math.imul(h1 ^ ch, 2654435761);
h2 = Math.imul(h2 ^ ch, 1597334677);
}
h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
function seedZ(wartosc) {
if (typeof wartosc === 'number' && Number.isFinite(wartosc)) return wartosc >>> 0;
return hashNapisu(String(wartosc)) >>> 0;
}
function mulberry32(seed) {
let a = seed >>> 0;
return function () {
a = (a + 0x6d2b79f5) >>> 0;
let t = a;
t = Math.imul(t ^ (t >>> 15), t | 1);
t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
}
function splitmix32(seed) {
let s = seed >>> 0;
return () => {
s = (s + 0x9e3779b9) >>> 0;
let z = s;
z = Math.imul(z ^ (z >>> 16), 0x85ebca6b);
z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35);
return (z ^ (z >>> 16)) >>> 0;
};
}
function xoshiro128(seed) {
const sm = splitmix32(seed);
let a = sm(), b = sm(), c = sm(), d = sm();
return function () {
const r = Math.imul(rotl(Math.imul(b, 5), 7), 9) >>> 0;
const t = b << 9;
c ^= a; d ^= b; b ^= c; a ^= d; c ^= t;
d = rotl(d, 11);
return r / 4294967296;
};
}
function rotl(x, k) { return (x << k) | (x >>> (32 - k)); }
class Rng {
constructor(seed = 1, algorytm = 'mulberry32') {
this.seed = seedZ(seed);
this.next = algorytm === 'xoshiro' ? xoshiro128(this.seed) : mulberry32(this.seed);
}
float(min = 0, max = 1) { return min + (max - min) * this.next(); }
int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
bool(p = 0.5) { return this.next() < p; }
pick(lista) { return lista[Math.floor(this.next() * lista.length)]; }
weighted(pary) {
const suma = pary.reduce((s, [, w]) => s + w, 0);
let r = this.next() * suma;
for (const [v, w] of pary) { r -= w; if (r < 0) return v; }
return pary[pary.length - 1][0];
}
shuffle(lista) {
for (let i = lista.length - 1; i > 0; i--) {
const j = Math.floor(this.next() * (i + 1));
[lista[i], lista[j]] = [lista[j], lista[i]];
}
return lista;
}
normal(mu = 0, sigma = 1) {
const u = 1 - this.next(), v = this.next();
return mu + sigma * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
wKole(r = 1) {
const a = this.next() * 2 * Math.PI, d = Math.sqrt(this.next()) * r;
return [Math.cos(a) * d, Math.sin(a) * d];
}
fork(etykieta) { return new Rng(hashNapisu(String(etykieta), this.seed)); }
}
return Object.assign(__e, { "hashNapisu": hashNapisu, "seedZ": seedZ, "mulberry32": mulberry32, "xoshiro128": xoshiro128, "Rng": Rng });
})();
__m["lib/iso/chrupek.js"] = (() => {
const __e = {};
const CHRUPEK = { belka: [255, 61, 154], pasy: [[255, 79, 139], [255, 155, 61], [255, 225, 74], [51, 214, 230], [58, 108, 240]], blik: [255, 255, 255], zausznik: [58, 63, 85], dioda: [79, 209, 95], dioda2: [47, 158, 63] };
function okularyChrupka(s, G, { r = 1, t = null, antena = true } = {}) {
const kula = (p, rr, c, tryb = 'solid') => s.sphere(p[0], p[1], p[2], rr * r, c, tryb);
for (let b = -0.228; b <= 0.229; b += 0.038) {
const a = 0.31 - b * b * 1.6;
kula(G(a, b, 0.14), 0.036, CHRUPEK.belka);
CHRUPEK.pasy.forEach((c, n) => { if (n < 4 || Math.abs(b) < 0.2) kula(G(a + 0.005, b, 0.105 - n * 0.03), 0.034, c, 'gloss'); });
}
kula(G(0.34, 0.1, 0.1), 0.026, CHRUPEK.blik); kula(G(0.34, 0.065, 0.07), 0.018, CHRUPEK.blik); // blik na lewym szkle
for (const b of [0.27, -0.27]) { kula(G(0.14, b, 0.1), 0.045, CHRUPEK.zausznik); kula(G(0.08, b * 1.06, 0.1), 0.035, CHRUPEK.belka); }
if (!antena) return;
for (let c = 0.14; c <= 0.5; c += 0.04) kula(G(0.12, -0.27 - (c - 0.14) * 0.1, c), 0.022, CHRUPEK.zausznik);
const swieci = t == null || s.STILL || Math.sin(t * 3) > -0.3;
kula(G(0.12, -0.31, 0.56), 0.06, swieci ? CHRUPEK.dioda : CHRUPEK.dioda2, 'gloss');
}
return Object.assign(__e, { "CHRUPEK": CHRUPEK, "okularyChrupka": okularyChrupka });
})();
__m["lib/sceny/pomoce.js"] = (() => {
const __e = {};
const { clamp, ease, hash, rgb } = __m["lib/iso/silnik.js"];
const { Rng } = __m["generative/rng.js"];
const { okularyChrupka } = __m["lib/iso/chrupek.js"];
function kolor(v, zapas = [0, 0, 0]) {
if (Array.isArray(v)) return v.slice(0, 3);
if (typeof v !== 'string') return zapas;
const t = v.trim();
let m = t.match(/^#([0-9a-f]{3})$/i);
if (m) return [...m[1]].map((c) => parseInt(c + c, 16));
m = t.match(/^#([0-9a-f]{6})/i);
if (m) return [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
m = t.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i);
if (m) return [+m[1], +m[2], +m[3]];
return zapas;
}
const PALETA = {
tlo: [246, 240, 228], papier: [255, 253, 248], tusz: [43, 36, 32], szary: [111, 101, 91], linia: [217, 203, 178],
akcent: [196, 72, 58], akcent2: [36, 84, 160], ok: [47, 125, 90], zle: [176, 44, 44], skora: [222, 176, 140], drewno: [176, 132, 92],
};
const KLUCZE = Object.keys(PALETA);
function paleta(p = {}) {
const wynik = {};
for (const k of KLUCZE) wynik[k] = kolor(p[k], PALETA[k]);
return wynik;
}
const faza = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const miedzy = (t, a, b) => t >= a && t < b;
const mieszaj = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const jasniej = (c, k) => (k >= 0 ? c.map((v) => v + (255 - v) * k) : c.map((v) => v * (1 + k)));
function losy(seed) { const r = new Rng(seed); return () => r.next(); }
function podloga(s, x0, y0, x1, y1, c, { krata = 1, kontrast = 0.06 } = {}) {
const a = rgb(...c), b = rgb(...jasniej(c, -kontrast));
s.plane(x0, y0, x1, y1, 0, (gx, gy) => ((Math.floor(gx / krata) + Math.floor(gy / krata)) & 1 ? b : a), 2);
}
function cienBloku(s, x0, y0, x1, y1, z, z0 = 0) {
for (let x = x0 + 0.2; x <= x1 - 0.1; x += 0.4) for (let y = y0 + 0.2; y <= y1 - 0.1; y += 0.4) s.castShadow(x, y, z, 0.32, 1, 0.4, z0);
}
function blok(s, x0, y0, z0, x1, y1, z1, c, { cien = true, seed = 0, gora = true } = {}) {
s.box(x0, y0, z0, x1, y1, z1, c, seed, gora);
if (cien) cienBloku(s, x0, y0, x1, y1, z1, z0);
}
function postac(s, x, y, yaw, p, kolorKoszulki, { ruch = -1, poza = {}, skala = 0.82, wlosy = null } = {}) {
const krok = ruch < 0 ? 0 : Math.sin(ruch * Math.PI * 2);
const paletaPostaci = { shirt: kolorKoszulki, stripe: jasniej(kolorKoszulki, 0.35), legs: p.tusz, skin: p.skora, hair: wlosy || jasniej(p.tusz, 0.1) };
return s.figure(x, y, yaw, { scale: skala, stance: ruch < 0 ? 0.12 : 0.05 + krok * 0.2, armR: ruch < 0 ? 0.1 : -krok * 0.45, armL: ruch < 0 ? 0.1 : krok * 0.45, ...poza }, paletaPostaci);
}
function piesek(s, x, y, yaw, t, k = 0.7) {
const fx = Math.cos(yaw), fy = Math.sin(yaw), bx = -fy, by = fx;
const P = (a, b, c) => [x + (fx * a + bx * b) * k, y + (fy * a + by * b) * k, c * k];
const kula = (q, r, c) => s.sphere(q[0], q[1], q[2], r * k, c, 'rough');
const bialy = [250, 247, 240], glowa = [92, 92, 102], uszy = [62, 62, 72], nos = [30, 26, 28], broda = [168, 168, 176];
const skok = s.STILL ? 0 : Math.abs(Math.sin(t * 7)) * 0.05;
for (const [a, b] of [[0.2, 0.12], [0.2, -0.12], [-0.2, 0.12], [-0.2, -0.12]]) kula(P(a, b, 0.1), 0.1, bialy);
kula(P(0, 0, 0.32 + skok), 0.3, bialy); kula(P(-0.18, 0, 0.34 + skok), 0.27, bialy);
kula(P(0.32, 0, 0.6 + skok), 0.22, glowa);
kula(P(0.3, 0.19, 0.52 + skok), 0.12, uszy); kula(P(0.3, -0.19, 0.52 + skok), 0.12, uszy);
kula(P(0.48, 0, 0.56 + skok), 0.1, bialy); kula(P(0.47, 0, 0.47 + skok), 0.07, broda); // pysk i krótka broda
kula(P(0.57, 0, 0.53 + skok), 0.04, nos); // nos nisko, pod okularami
const q = 0.22 / 0.27; // głowa ma promień 0,22, okulary liczone dla 0,27
okularyChrupka(s, (a, b, c) => P(0.32 + a * q, b * q, 0.6 + skok + (c + 0.03) * q), { r: q * k, t });
const merda = s.STILL ? 0 : Math.sin(t * 9) * 0.12;
kula(P(-0.42, merda, 0.62 + skok), 0.14, bialy);
s.castShadow(x, y, 0.5, 0.38 * k / 0.7, 1, 0.4, 0);
}
function prost(s, x, y, w, h, c) {
const { pix, W, H } = s;
for (let iy = Math.max(0, y | 0); iy < Math.min(H, (y + h) | 0); iy++) for (let ix = Math.max(0, x | 0); ix < Math.min(W, (x + w) | 0); ix++) pix[iy * W + ix] = c;
}
function karta(s, x, y, w, h, { tlo, ramka, cien = ramka }) {
x = Math.round(x); y = Math.round(y);
if (globalThis.__slad) globalThis.__slad.push({ r: 'k', x0: x, x1: x + w - 1, y0: y, y1: y + h - 1 });
if (cien) { prost(s, x + 2, y + 2, w, h, cien); }
prost(s, x, y, w, h, ramka);
prost(s, x + 1, y + 1, w - 2, h - 2, tlo);
}
function pasek(s, x, y, w, h, frac, c, tlo) {
prost(s, x, y, w, h, tlo);
prost(s, x, y, Math.round(w * clamp(frac, 0, 1)), h, c);
}
function linijki(s, x, y, w, ile, c, seed = 1, odstep = 3) {
const r = losy(seed);
for (let i = 0; i < ile; i++) prost(s, x, y + i * odstep, Math.round(w * (0.55 + r() * 0.45)), 1, c);
}
function ptaszek(s, x, y, c) {
for (const [dx, dy] of [[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]]) prost(s, x + dx, y + dy, 1, 1, c);
}
function ziarno(s, takt, gestosc = 0.018) {
const { pix, W, H } = s;
for (let i = 0; i < W * H; i++) {
if (hash((i % W) + takt * 31.7, ((i / W) | 0) + takt * 17.3) >= gestosc) continue;
const c = pix[i];
pix[i] = rgb((c & 255) * 0.93, ((c >> 8) & 255) * 0.93, ((c >> 16) & 255) * 0.95);
}
}
function iskry(s, px, py, t, c, ile = 6) {
for (let k = 0; k < ile; k++) {
const a = hash(k, 3) * 6.283 + t * (0.8 + hash(k, 5)), r = 3 + hash(k, 7) * 7 + (s.STILL ? 0 : Math.sin(t * 3 + k) * 1.5);
const x = Math.round(px + Math.cos(a) * r), y = Math.round(py + Math.sin(a) * r * 0.8);
if (hash(k, Math.floor(t * 6)) < 0.25) continue;
prost(s, x, y, 1, 1, c);
if (hash(k, 9) > 0.7) { prost(s, x - 1, y, 1, 1, c); prost(s, x + 1, y, 1, 1, c); prost(s, x, y - 1, 1, 1, c); prost(s, x, y + 1, 1, 1, c); }
}
}
return Object.assign(__e, { "kolor": kolor, "PALETA": PALETA, "KLUCZE": KLUCZE, "paleta": paleta, "faza": faza, "miedzy": miedzy, "mieszaj": mieszaj, "jasniej": jasniej, "losy": losy, "podloga": podloga, "cienBloku": cienBloku, "blok": blok, "postac": postac, "piesek": piesek, "prost": prost, "karta": karta, "pasek": pasek, "linijki": linijki, "ptaszek": ptaszek, "ziarno": ziarno, "iskry": iskry });
})();
__m["lib/sceny/produkty.js"] = (() => {
const __e = {};
const { clamp, lerp } = __m["lib/iso/silnik.js"];
const { napis, szerokosc } = __m["lib/sceny/czcionka.js"];
const { faza, miedzy, jasniej, mieszaj, podloga, blok, postac, piesek, prost, karta, linijki, ptaszek } = __m["lib/sceny/pomoce.js"];
const N = (s, tekst, x, y, c, o) => napis(s, tekst, x, y, c, o);
const zdanie = (t) => String(t).toLowerCase().replace(/\bfv\b/g, 'FV').replace(/ksef/g, 'KSeF').replace(/\bvat\b/g, 'VAT');
const przytnij = (t, max) => { let w = String(t); while (w.length > 1 && szerokosc(w) > max) w = w.slice(0, -1); return w; };
function kolorStanu(k, nazwa) {
if (nazwa === 'szary') return [k.szary, k.linia];
return [k[nazwa] || k.tusz, k[nazwa + 'J'] || k.linia];
}
function koperta(s, x, y, k, kolor = k.tusz) {
x = Math.round(x); y = Math.round(y);
prost(s, x, y, 11, 7, kolor); prost(s, x + 1, y + 1, 9, 5, k.papier);
for (let i = 0; i < 5; i++) { prost(s, x + 1 + i, y + 1 + i, 1, 1, kolor); prost(s, x + 9 - i, y + 1 + i, 1, 1, kolor); }
}
function wiersze(tekst, max) {
const wynik = []; let w = '';
for (const slowo of String(tekst).split(' ')) { const pr = w ? w + ' ' + slowo : slowo; if (szerokosc(pr) <= max || !w) w = pr; else { wynik.push(w); w = slowo; } }
if (w) wynik.push(w);
return wynik.map((x) => przytnij(x, max));
}
function wysokoscMaila(w, temat, linie) { return 13 + wiersze(temat, w - 8).length * 8 + linie.length * 8 + 2; }
function kartaMaila(s, x, y, w, k, { od = 'E-MAIL', temat, linie = [], f = 1, kolor = k.akcent } = {}) {
const tw = wiersze(temat, w - 8), h = wysokoscMaila(w, temat, linie), yy = Math.round(lerp(124, y, f));
karta(s, x, yy, w, h, { tlo: k.papier, ramka: k.tusz });
prost(s, x + 1, yy + 1, w - 2, 8, k.linia);
koperta(s, x + 3, yy + 1, k);
N(s, przytnij(od, w - 20), x + 17, yy + 2, k.tusz);
tw.forEach((l, i) => N(s, l, x + 4, yy + 12 + i * 8, kolor));
linie.forEach((l, i) => N(s, przytnij(l, w - 8), x + 4, yy + 12 + tw.length * 8 + i * 8, k.szary));
return yy + h;
}
function telefonDuzy(s, x, y, k, t, { dzwoni = false, ekran = null } = {}) {
const drg = dzwoni && !s.STILL ? (Math.floor(t * 16) % 2 ? 1 : -1) : 0;
x = Math.round(x) + drg; y = Math.round(y);
prost(s, x, y, 8, 13, k.tusz); prost(s, x + 1, y + 1, 6, 9, ekran || k.papier); prost(s, x + 3, y + 11, 2, 1, k.szary);
if (dzwoni) for (let i = 0; i < 3; i++) { const d = 3 + i * 3; prost(s, x - d, y + 2 + i, 1, 4 - i, k.akcent); prost(s, x + 7 + d, y + 2 + i, 1, 4 - i, k.akcent); }
}
function fala(s, x, y, w, k, t, kolor) {
for (let i = 0; i < w; i += 2) {
const h = s.STILL ? 2 + (i % 5) : 1 + Math.round(Math.abs(Math.sin(t * 9 + i * 0.7) * Math.sin(t * 3.1 + i * 0.23)) * 6);
prost(s, x + i, y + 4 - (h >> 1), 1, Math.max(1, h), kolor);
}
}
function kartka(s, a, b, u, kolor, h = 1.6) {
const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), z = lerp(a[2], b[2], u) + Math.sin(u * Math.PI) * h;
s.box(x - 0.3, y - 0.22, z, x + 0.3, y + 0.22, z + 0.06, kolor, 3);
return [x, y, z];
}
function budynek(s, x, y, p, kolor, { bank = false, wys = 1.4 } = {}) {
blok(s, x - 0.8, y - 0.8, 0, x + 0.8, y + 0.8, wys, p.papier, { seed: 11 });
blok(s, x - 0.95, y - 0.95, wys, x + 0.95, y + 0.95, wys + 0.25, kolor, { seed: 12, cien: false });
if (bank) for (const dy of [-0.5, 0, 0.5]) s.box(x + 0.8, y + dy - 0.08, 0, x + 0.92, y + dy + 0.08, wys, jasniej(kolor, 0.55), 2, false);
else s.box(x + 0.8, y - 0.25, 0, x + 0.84, y + 0.25, 0.7, p.drewno, 1, false);
}
const P = { zr: [-2.24, 6.48], bk: [-3.77, -0.94], biurko: [-2.71, 3.18], klient: [-3.77, -0.94] };
const KX = 96, KW = 92;
const UKLAD = { okres: 10, skala: 12, originY: 10 };
function ziemia(s, p, c = p.linia) { podloga(s, -6.5, -2.2, 1.4, 8, c, { krata: 1.5, kontrast: 0.05 }); s.utrwalZiemie(); }
const wjazd = (f) => Math.round(lerp(196, KX, f));
const WARIANTY_DI = {
oplacona: {
zrodlo: 'KSEF', cel: 'BANK', rodzaj: 'PRZYCHÓD', przelew: true,
faktura: ['FV 12/11/2026', 'FIRMA PRZYKŁAD', '3 690,00 ZŁ BRUTTO'],
przed: ['NIEOPŁACONA', 'akcent'], po: ['OPŁACONA', 'ok'],
mail: { od: 'DOGINVOICE', temat: 'ZAPŁACILI CI ZA FAKTURĘ', linie: ['FIRMA PRZYKŁAD', '3 690,00 ZŁ, FV 12/11'] },
podpis: 'KSEF + BANK = PEŁNY OBIEG (PRZYKŁAD)',
},
koszt: {
zrodlo: 'KSEF', cel: 'BANK', rodzaj: 'KOSZT', przelew: false,
faktura: ['FV 88/11/2026', 'HURTOWNIA PRZYKŁAD', '1 230,00 ZŁ BRUTTO'],
przed: ['NOWA W KSEF', 'akcent2'], po: ['DO ZAPŁATY 19.11', 'akcent'],
mail: { od: 'DOGINVOICE', temat: 'NOWA FAKTURA KOSZTOWA Z KSEF', linie: ['HURTOWNIA PRZYKŁAD', 'TERMIN 19.11'] },
podpis: 'KSEF SAM NIE WYSYŁA POWIADOMIEŃ (PRZYKŁAD)',
},
poTerminie: {
zrodlo: 'KSEF', cel: 'KLIENT', rodzaj: 'PRZYCHÓD', przelew: false, doKlienta: true,
faktura: ['FV 9/11/2026', 'KLIENT PRZYKŁAD', '2 460,00 ZŁ BRUTTO'],
przed: ['NIEOPŁACONA', 'akcent'], po: ['3 DNI PO TERMINIE', 'zle'],
mail: { od: 'DO KLIENTA', temat: 'PRZYPOMNIENIE O PŁATNOŚCI', linie: ['FV 9/11, 2 460,00 ZŁ', 'ETAPY 3/7/14/30 DNI'] },
podpis: 'PRZYPOMINA ZA CIEBIE (PRZYKŁAD)',
},
przyjeta: {
zrodlo: 'E-MAIL', cel: 'BANK', rodzaj: 'KOSZT', przelew: false, zdjecie: true,
faktura: ['FV 41/11/2026', 'STACJA PRZYKŁAD', '246,00 ZŁ BRUTTO'],
przed: ['WGRANA', 'szary'], po: ['PRZYJĘTA', 'ok'],
mail: { od: 'DOGINVOICE', temat: 'POTWIERDZENIE PRZYJĘCIA DOKUMENTU', linie: ['246,00 ZŁ', 'DODANA DO KOSZTÓW'] },
podpis: 'ZDJĘCIE ALBO MAIL, RESZTA SAMA (PRZYKŁAD)',
},
};
const kolorMaila = (k, nazwa) => (nazwa === 'zle' ? k.zle : nazwa === 'ok' ? k.ok : nazwa === 'akcent2' ? k.akcent2 : k.akcent);
const dogInvoice = {
...UKLAD,
etykieta: (d) => `DogInvoice: faktura ${zdanie(d.faktura[0].replace(/^FV /, ''))}, ${zdanie(d.faktura[1])}, ${zdanie(d.faktura[2])}, zmienia stan z „${zdanie(d.przed[0])}” na „${zdanie(d.po[0])}”, a na końcu przychodzi mail „${zdanie(d.mail.temat)}” (przykład).`,
dane: WARIANTY_DI.oplacona,
warianty: WARIANTY_DI,
tlo(s, p, d) {
ziemia(s, p);
budynek(s, P.zr[0], P.zr[1], p, p.akcent2, { wys: 1.2 });
if (d.doKlienta) budynek(s, P.klient[0], P.klient[1], p, p.drewno, { wys: 1.1 });
else budynek(s, P.bk[0], P.bk[1], p, p.ok, { bank: true, wys: 1.5 });
blok(s, P.biurko[0] - 0.7, P.biurko[1] - 0.45, 0, P.biurko[0] + 0.7, P.biurko[1] + 0.45, 0.7, p.drewno, { seed: 4 });
},
iso(s, t, p, d, stan) {
const [x0, y0] = P.zr, [bx, by] = P.biurko;
const lot = faza(t, 0.4, 1.8), zmiana = faza(t, d.przelew ? 3.9 : 3.0, d.przelew ? 4.4 : 3.6);
const kolorPo = { ok: p.ok, zle: p.zle, akcent: p.akcent, akcent2: p.akcent2, szary: p.szary }[d.po[1]] || p.ok;
const kol = mieszaj(p.papier, jasniej(kolorPo, 0.35), zmiana);
if (lot < 1) kartka(s, [x0 + 0.4, y0 - 1.0, 1.4], [bx, by, 0.72], lot, p.papier);
else s.box(bx - 0.32, by - 0.24, 0.72, bx + 0.32, by + 0.24, 0.78, kol, 3);
stan.biurko = [bx, by, 0.8];
if (d.przelew) {
const u = faza(t, 2.0, 3.8), [qx, qy] = P.bk, x = lerp(qx + 0.2, bx - 0.2, u), y = lerp(qy + 1.3, by - 0.8, u);
piesek(s, x, y, Math.atan2(by - qy, bx - qx), t, 0.9);
if (t < 4.1) s.sphere(x, y, 0.95, 0.18, p.ok, 'solid');
} else if (d.doKlienta) {
const u = faza(t, 5.0, 6.8), x = lerp(bx + 0.8, P.klient[0] - 1.1, u), y = lerp(by + 0.2, P.klient[1] - 0.1, u);
piesek(s, x, y, u > 0 && u < 1 ? Math.atan2(P.klient[1] - by, P.klient[0] - bx) : 0.3, t, 0.9);
} else piesek(s, bx + 1.1, by - 0.2, Math.PI * 0.9, t, 0.9);
},
nakladka(s, t, p, d, k, stan) {
const qz = s.project(P.zr[0], P.zr[1], 1.6);
N(s, d.zrodlo, qz.sx, qz.sy - 10, k.akcent2, { srodek: true, tlo: k.tlo });
if (d.zdjecie) telefonDuzy(s, qz.sx + 16, qz.sy - 30, k, t, { ekran: t > 0.2 && t < 1.4 ? k.akcent2J : null });
const cel = d.doKlienta ? P.klient : P.bk, qc = s.project(cel[0], cel[1], 1.8);
N(s, d.cel, qc.sx, qc.sy - 10, d.doKlienta ? k.tusz : k.ok, { srodek: true, tlo: k.tlo });
if (d.przelew && miedzy(t, 2.0, 4.2)) N(s, 'PRZELEW Z BANKU', 4, 4, k.ok, { tlo: k.tlo });
const f = faza(t, 1.4, 2.0);
if (f) {
const x = wjazd(f);
karta(s, x, 5, KW, 47, { tlo: k.papier, ramka: k.tusz });
N(s, d.rodzaj, x + 4, 9, k.akcent2);
d.faktura.forEach((w, i) => N(s, przytnij(w, KW - 8), x + 4, 18 + i * 8, i === 2 ? k.tusz : k.szary));
const po = t > (d.przelew ? 4.2 : 3.4), [c, cj] = kolorStanu(k, (po ? d.po : d.przed)[1]);
const tekst = (po ? d.po : d.przed)[0];
prost(s, x + 3, 41, Math.min(KW - 6, szerokosc(tekst) + 5), 8, cj); N(s, tekst, x + 5, 42, c);
if (po && d.po[1] === 'ok') ptaszek(s, x + KW - 10, 43, k.ok);
}
N(s, d.podpis, 4, 112, k.szary, { tlo: k.tlo });
const g = faza(t, 4.8, 5.6), a = s.project(...stan.biurko);
const doc = d.doKlienta ? s.project(P.klient[0], P.klient[1], 1.6) : { sx: KX + 20, sy: 62 };
if (g > 0 && g < 1) koperta(s, lerp(a.sx, doc.sx, g) - 5, lerp(a.sy, doc.sy, g) - 4 - Math.sin(g * Math.PI) * 16, k, k.akcent);
const m = faza(t, 5.6, 6.3);
if (m) {
const kolor = kolorMaila(k, d.po[1]);
kartaMaila(s, KX, 56, KW, k, { ...d.mail, f: m, kolor });
if (d.doKlienta && t > 6.8) {
const ile = 1 + Math.floor(clamp((t - 6.8) / 0.5, 0, 3));
for (let i = 0; i < 4; i++) prost(s, KX + KW - 26 + i * 6, Math.round(lerp(124, 58, m)), 4, 4, i < ile ? k.zle : k.papier);
}
}
},
};
const paczkaPrzelewow = {
...UKLAD,
etykieta: (d) => `DogInvoice: mail przypomina o terminie płatności, zaznaczasz ${d.koszty.length} faktury kosztowe, rachunki są sprawdzone na białej liście VAT, a z całości powstaje jeden plik z przelewami do banku, razem ${zdanie(d.razem)} (przykład).`,
dane: {
mail: { od: 'DOGINVOICE', temat: 'TERMIN PŁATNOŚCI: JUTRO', linie: ['3 FAKTURY DO ZAPŁATY'] },
koszty: [['HURTOWNIA PRZYKŁAD', '1 230,00 ZŁ'], ['TRANSPORT PRZYKŁAD', '2 214,00 ZŁ'], ['BIURO PRZYKŁAD', '738,00 ZŁ']],
razem: '4 182,00 ZŁ', przycisk: 'GENERUJ PLIK', gotowe: '1 PLIK DO BANKU', podpis: 'PŁACISZ WSZYSTKIM NARAZ (PRZYKŁAD)',
},
tlo(s, p) {
ziemia(s, p);
budynek(s, P.bk[0], P.bk[1], p, p.ok, { bank: true, wys: 1.5 });
blok(s, P.biurko[0] - 0.9, P.biurko[1] - 0.5, 0, P.biurko[0] + 0.9, P.biurko[1] + 0.5, 0.7, p.drewno, { seed: 4 });
},
iso(s, t, p, d) {
const [bx, by] = P.biurko, zbior = faza(t, 5.2, 5.8);
d.koszty.forEach((_, i) => {
const x = lerp(bx - 0.55 + i * 0.55, bx, zbior), z = 0.72 + (zbior > 0.99 ? i * 0.06 : 0);
s.box(x - 0.24, by - 0.2, z, x + 0.24, by + 0.2, z + 0.05, t > 3.2 + i * 0.4 ? jasniej(p.ok, 0.6) : p.papier, i);
});
const u = faza(t, 6.0, 8.0), [qx, qy] = P.bk;
const x = lerp(bx - 0.2, qx + 0.2, u), y = lerp(by - 0.8, qy + 1.3, u);
piesek(s, x, y, u > 0 && u < 1 ? Math.atan2(qy - by, qx - bx) : 0.5, t, 0.9);
if (t > 5.9 && t < 8.1) s.box(x - 0.2, y - 0.16, 0.85, x + 0.2, y + 0.16, 0.98, p.akcent2, 5);
},
nakladka(s, t, p, d, k) {
const qc = s.project(P.bk[0], P.bk[1], 1.8);
N(s, 'BANK', qc.sx, qc.sy - 10, k.ok, { srodek: true, tlo: k.tlo });
if (t > 8.0) ptaszek(s, qc.sx + 12, qc.sy - 9, k.ok);
const f = faza(t, 1.6, 2.2);
if (f) {
const x = wjazd(f);
karta(s, x, 5, KW, 70, { tlo: k.papier, ramka: k.tusz });
N(s, 'KOSZTY DO ZAPŁATY', x + 4, 9, k.tusz);
d.koszty.forEach(([a, b], i) => {
const y = 19 + i * 12, zazn = t > 2.4 + i * 0.35, bl = t > 3.2 + i * 0.4;
prost(s, x + 4, y, 5, 5, k.tusz); prost(s, x + 5, y + 1, 3, 3, zazn ? k.akcent2 : k.papier);
N(s, przytnij(a, KW - 16), x + 12, y, k.szary); N(s, b, x + 12, y + 6, k.tusz);
if (bl) ptaszek(s, x + KW - 9, y + 6, k.ok);
});
if (t > 3.2) N(s, 'BIAŁA LISTA VAT', x + 4, 56, k.ok);
const gotowe = t > 5.0, n = miedzy(t, 4.6, 5.0) ? 1 : 0;
if (t > 4.2) {
const kol = gotowe ? k.ok : k.akcent2;
karta(s, x + 4 + n, 63 + n, KW - 10, 9, { tlo: gotowe ? k.okJ : k.akcent2J, ramka: kol, cien: n ? 0 : kol });
N(s, gotowe ? d.gotowe : d.przycisk, x + 4 + (KW - 10) / 2 + n, 65 + n, kol, { srodek: true });
}
}
if (t > 5.0) N(s, `RAZEM ${d.razem}`, KX + 4, 80, k.tusz, { tlo: k.tlo });
N(s, d.podpis, 4, 112, k.szary, { tlo: k.tlo });
const m = faza(t, 0.3, 0.9), znika = faza(t, 1.4, 1.8);
if (m && znika < 1) kartaMaila(s, 4, Math.round(lerp(4, -40, znika)), KW, k, { ...d.mail, f: m, kolor: k.akcent });
},
};
const zamknijMiesiac = {
...UKLAD,
etykieta: (d) => `DogInvoice: faktury za ${zdanie(d.miesiac)} lądują w folderach na Dysku Google, a „Zamknij miesiąc” wysyła księgowej jeden mail z linkiem do dokumentów (przykład).`,
dane: {
miesiac: 'LISTOPAD', foldery: ['2026/11', 'KOSZTY', 'PRZYCHODY'],
mail: { od: 'DO KSIĘGOWEJ', temat: 'DOKUMENTY ZA LISTOPAD', linie: ['LINK DO DYSKU GOOGLE', '+ 2 WYCIĄGI BANKOWE'] },
podpis: 'MIESIĄC ZAMKNIĘTY JEDNYM MAILEM (PRZYKŁAD)',
},
miejsca: [[-5.8, 2.4], [-4.6, 1.0], [-3.4, -0.4]],
ksiegowa: [-0.6, 4.6],
tlo(s, p) {
ziemia(s, p);
const kol = [p.akcent2, p.akcent, p.ok];
this.miejsca.forEach(([x, y], i) => {
blok(s, x - 0.5, y - 0.45, 0, x + 0.5, y + 0.45, 0.9, kol[i], { seed: 20 + i });
s.box(x - 0.5, y - 0.45, 0.9, x - 0.05, y + 0.45, 1.05, jasniej(kol[i], 0.4), 3, true);
});
},
iso(s, t, p) {
for (let i = 0; i < 6; i++) {
const u = faza(t, 0.4 + i * 0.4, 1.1 + i * 0.4), [x, y] = this.miejsca[1 + (i % 2)];
if (u > 0 && u < 1) kartka(s, [-3.4, 4.8, 0.5], [x, y, 1.1], u, p.papier, 1.4);
}
postac(s, this.ksiegowa[0], this.ksiegowa[1], -Math.PI * 0.75, p, p.akcent2, { poza: { armR: t > 7.4 ? -2.2 : -0.1, armL: 0.1 } });
},
nakladka(s, t, p, d, k) {
const kol = [k.akcent2, k.akcent, k.ok];
this.miejsca.forEach(([x, y], i) => { const q = s.project(x, y, 1.2); N(s, d.foldery[i], q.sx, q.sy - (i % 2 ? 16 : 8), kol[i], { srodek: true, tlo: k.tlo }); });
N(s, 'DYSK GOOGLE', 4, 4, k.tusz, { tlo: k.tlo });
const f = faza(t, 3.4, 4.0);
if (f) {
const x = wjazd(f);
karta(s, x, 5, KW, 42, { tlo: k.papier, ramka: k.tusz });
N(s, 'ZAMKNIJ MIESIĄC', x + 4, 9, k.tusz);
N(s, d.miesiac + ' 2026', x + 4, 18, k.szary);
const wysl = t > 6.0, n = miedzy(t, 5.6, 6.0) ? 1 : 0, kl = wysl ? k.ok : k.akcent;
karta(s, x + 4 + n, 31 + n, KW - 10, 10, { tlo: wysl ? k.okJ : k.akcentJ, ramka: kl, cien: n ? 0 : kl });
N(s, wysl ? 'WYSŁANE' : 'WYŚLIJ', x + 4 + (KW - 10) / 2 + n, 34 + n, kl, { srodek: true });
if (wysl) ptaszek(s, x + 8, 34, k.ok);
}
N(s, d.podpis, 4, 112, k.szary, { tlo: k.tlo });
const m = faza(t, 4.4, 5.0);
if (m) kartaMaila(s, KX, 52, KW, k, { ...d.mail, f: m, kolor: k.akcent2 });
const a = s.project(this.ksiegowa[0], this.ksiegowa[1], 2.2), g = faza(t, 6.2, 7.2);
if (g > 0 && g < 1) koperta(s, lerp(KX + 20, a.sx, g) - 5, lerp(60, a.sy - 6, g) - Math.sin(g * Math.PI) * 12, k, k.akcent);
if (t > 7.4) ptaszek(s, a.sx - 2, a.sy - 12, k.ok);
},
};
const WARIANTY_DA = {
budowa: {
miejsce: 'budowa', godzina: '11:20', zajety: 'NA BUDOWIE',
rozmowa: [['KLIENT', 'WYCENA ŁAZIENKI?'], ['ASYSTENT', 'JAKI METRAŻ?'], ['KLIENT', '6 M2, LUBLIN']],
kalendarz: null, kanal: 'SMS', podsumowanie: ['DZWONIŁ PAN ADAM', 'WYCENA ŁAZIENKI', 'TEL. 600 100 201'],
podpis: 'ODBIERA, GDY TY NIE MOŻESZ (PRZYKŁAD)',
},
auto: {
miejsce: 'auto', godzina: '14:05', zajety: 'ZA KIEROWNICĄ',
rozmowa: [['KLIENT', 'KIEDY OGLĘDZINY?'], ['ASYSTENT', 'PIĄTEK 10:00?'], ['KLIENT', 'PASUJE']],
kalendarz: ['PT 10:00', 'OGLĘDZINY'], kanal: 'E-MAIL', podsumowanie: ['DZWONIŁA PANI EWA', 'UMÓWIONE: PT 10:00', 'TEL. 600 100 202'],
podpis: 'TERMIN W KALENDARZU GOOGLE (PRZYKŁAD)',
},
cennik: {
miejsce: 'warsztat', godzina: '9:40', zajety: 'U KLIENTA',
rozmowa: [['KLIENT', 'ILE ZA PRZEGLĄD?'], ['ASYSTENT', '250 ZŁ, Z CENNIKA'], ['KLIENT', 'DZIĘKUJĘ']],
kalendarz: null, kanal: 'WHATSAPP', podsumowanie: ['DZWONIŁ PAN JAN', 'PYTAŁ O PRZEGLĄD', 'TEL. 600 100 203'],
podpis: 'ODPOWIADA Z TWOJEJ BAZY WIEDZY (PRZYKŁAD)',
},
noc: {
miejsce: 'noc', godzina: '21:40', zajety: 'PO GODZINACH',
rozmowa: [['KLIENT', 'JUTRO OTWARTE?'], ['ASYSTENT', 'TAK, OD 8:00'], ['KLIENT', 'TO PRZYJADĘ']],
kalendarz: null, kanal: 'E-MAIL', podsumowanie: ['DZWONIŁ PAN PIOTR', 'BĘDZIE JUTRO RANO', 'TEL. 600 100 204'],
podpis: 'O KAŻDEJ PORZE (PRZYKŁAD)',
},
};
const KTO = [-3.0, 3.4];
const kanalTekst = (k) => (k === 'SMS' ? 'SMS-em' : k === 'WHATSAPP' ? 'na WhatsAppie' : 'mailem');
const dogAnswer = {
...UKLAD,
etykieta: (d) => `DogAnswer: o ${d.godzina} dzwoni klient, a Ty jesteś ${zdanie(d.zajety)}. Asystent odbiera i rozmawia${d.kalendarz ? ', zapisuje termin w Kalendarzu Google' : ''}, a podsumowanie rozmowy przychodzi ${kanalTekst(d.kanal)} (przykład).`,
dane: WARIANTY_DA.budowa,
warianty: WARIANTY_DA,
tlo(s, p, d) {
ziemia(s, p, d.miejsce === 'noc' ? jasniej(p.linia, -0.22) : p.linia);
const [x, y] = KTO;
if (d.miejsce === 'budowa') {
for (let r = 0; r < 4; r++) for (let c = 0; c < (r === 3 ? 2 : 4); c++) {
const a = x - 1.0 + c * 0.62 + (r % 2) * 0.3;
blok(s, a, y - 2.4, r * 0.32, a + 0.56, y - 2.05, r * 0.32 + 0.3, r % 2 ? p.akcent : jasniej(p.akcent, 0.15), { seed: r * 5 + c, cien: r === 0 });
}
blok(s, x + 1.2, y - 0.6, 0, x + 1.8, y + 0.2, 0.5, p.drewno, { seed: 3 });
} else if (d.miejsce === 'auto') {
podloga(s, -6.5, y - 0.9, 1.4, y + 0.9, jasniej(p.tusz, 0.55), { krata: 9, kontrast: 0 });
s.utrwalZiemie();
} else if (d.miejsce === 'warsztat') {
blok(s, x - 0.4, y - 2.2, 0, x + 1.0, y - 1.5, 0.75, p.drewno, { seed: 6 });
blok(s, x - 1.9, y - 1.0, 0.25, x - 0.7, y + 0.1, 0.75, p.akcent2, { seed: 7 });
for (const [a, b] of [[-1.7, 0.15], [-0.9, 0.15], [-1.7, -1.05], [-0.9, -1.05]]) s.sphere(x + a, y + b, 0.27, 0.25, p.tusz, 'solid');
} else {
blok(s, x - 1.2, y - 2.6, 0, x + 0.8, y - 1.0, 1.4, p.papier, { seed: 8 });
blok(s, x - 1.35, y - 2.75, 1.4, x + 0.95, y - 0.85, 1.65, p.akcent, { seed: 9, cien: false });
s.box(x + 0.8, y - 2.2, 0.5, x + 0.84, y - 1.7, 1.0, p.akcent2, 2, false);
}
},
iso(s, t, p, d, stan) {
const [x, y] = KTO;
if (d.miejsce === 'budowa') {
const r = s.STILL ? 0 : Math.sin(t * 3) * 0.3;
stan.reka = postac(s, x, y, -Math.PI / 2, p, p.akcent2, { poza: { armR: -2.2 + r, armL: -2.0 - r, crouch: 0.15 }, wlosy: [232, 196, 64] }).handR;
s.box(stan.reka[0] - 0.2, stan.reka[1] - 0.12, stan.reka[2], stan.reka[0] + 0.2, stan.reka[1] + 0.12, stan.reka[2] + 0.2, p.akcent, 2);
} else if (d.miejsce === 'auto') {
const dx = s.STILL ? 0 : Math.sin(t * 1.3) * 0.05;
blok(s, x - 1.3 + dx, y - 0.55, 0.25, x + 1.3 + dx, y + 0.55, 0.75, p.akcent2, { seed: 7 });
blok(s, x - 0.5 + dx, y - 0.48, 0.75, x + 0.6 + dx, y + 0.48, 1.18, jasniej(p.akcent2, 0.55), { seed: 8, cien: false });
for (const [a, b] of [[-0.8, 0.57], [0.85, 0.57], [-0.8, -0.57], [0.85, -0.57]]) s.sphere(x + a + dx, y + b, 0.27, 0.25, p.tusz, 'solid');
if (!s.STILL) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1, a = lerp(-6, 2, u); s.box(a, y - 0.04, 0.02, a + 0.5, y + 0.04, 0.03, p.papier, 1, true); }
stan.reka = [x, y, 1.4];
} else if (d.miejsce === 'warsztat') {
stan.reka = postac(s, x + 0.2, y - 1.0, -Math.PI * 0.55, p, p.akcent, { poza: { armR: -1.4, armL: -1.2, crouch: 0.35, lean: 0.4 } }).handR;
postac(s, x + 1.6, y + 0.4, Math.PI * 0.9, p, p.ok, {});
} else {
stan.reka = [x - 0.2, y - 1.8, 2.0];
}
},
nakladka(s, t, p, d, k, stan) {
if (d.miejsce === 'noc') for (let yy = -5; yy <= 5; yy++) for (let xx = -5; xx <= 5; xx++) if (xx * xx + yy * yy <= 25 && (xx - 3) ** 2 + (yy + 2) ** 2 > 16) prost(s, 80 + xx, 30 + yy, 1, 1, k.akcent);
N(s, d.godzina, 4, 4, k.tusz, { skala: 2, tlo: k.tlo });
const q = s.project(...stan.reka);
const dzwoni = miedzy(t, 0.4, 2.2), rozm = t >= 2.2;
telefonDuzy(s, q.sx + 10, q.sy - 24, k, t, { dzwoni, ekran: rozm ? k.okJ : dzwoni ? k.akcentJ : null });
if (dzwoni) N(s, 'DRYŃ', q.sx + 14, q.sy - 32, k.akcent, { srodek: true, tlo: k.tlo });
if (miedzy(t, 0.8, 3.6)) N(s, d.zajety, 4, 16, k.szary, { tlo: k.tlo });
const f = faza(t, 2.0, 2.6);
if (f) {
const x = wjazd(f);
karta(s, x, 5, KW, 49, { tlo: k.papier, ramka: k.tusz });
prost(s, x + 1, 6, KW - 2, 8, k.akcent2J); N(s, 'DOGANSWER ODBIERA', x + 4, 7, k.akcent2);
fala(s, x + 4, 15, KW - 8, k, t, t < 5.6 ? k.akcent2 : k.linia);
d.rozmowa.forEach(([kto, co], i) => {
if (t < 2.8 + i * 0.9) return;
const y = 26 + i * 8, asys = kto === 'ASYSTENT';
prost(s, x + 4, y, 3, 5, asys ? k.akcent2 : k.szary); N(s, przytnij(co, KW - 14), x + 10, y, asys ? k.akcent2 : k.tusz);
});
}
if (d.kalendarz) {
const g = faza(t, 5.4, 6.0);
if (g) {
const y = Math.round(lerp(-30, 26, g));
karta(s, 4, y, 72, 28, { tlo: k.papier, ramka: k.tusz });
prost(s, 5, y + 1, 70, 7, k.okJ); N(s, 'KALENDARZ GOOGLE', 8, y + 2, k.ok);
N(s, d.kalendarz[0], 8, y + 11, k.tusz); N(s, przytnij(d.kalendarz[1], 64), 8, y + 19, k.szary);
if (t > 6.2) ptaszek(s, 66, y + 12, k.ok);
}
}
N(s, d.podpis, 4, 112, k.szary, { tlo: k.tlo });
const m = faza(t, 6.4, 7.0);
if (m) kartaMaila(s, KX, 60, KW, k, { od: d.kanal, temat: 'PODSUMOWANIE', linie: d.podsumowanie, f: m, kolor: k.akcent2 });
},
};
const SCENY_PRODUKTY = { dogInvoice, paczkaPrzelewow, zamknijMiesiac, dogAnswer };
return Object.assign(__e, { "WARIANTY_DI": WARIANTY_DI, "WARIANTY_DA": WARIANTY_DA, "SCENY_PRODUKTY": SCENY_PRODUKTY });
})();
__m["lib/sceny/katalog.js"] = (() => {
const __e = {};
const { rgb, clamp, lerp, hash } = __m["lib/iso/silnik.js"];
const { napis, szerokosc } = __m["lib/sceny/czcionka.js"];
const { SCENY_PRODUKTY } = __m["lib/sceny/produkty.js"];
const { faza, miedzy, jasniej, mieszaj, podloga, blok, postac, piesek, prost, karta, pasek, linijki, ptaszek, losy } = __m["lib/sceny/pomoce.js"];
const W = 192, H = 120;
const N = (s, tekst, x, y, c, o) => napis(s, tekst, x, y, c, o);
function kreska(s, x0, y0, x1, y1, c, grubosc = 1) {
x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
let e = dx + dy;
for (;;) {
prost(s, x0, y0, grubosc, grubosc, c);
if (x0 === x1 && y0 === y1) break;
const e2 = 2 * e;
if (e2 >= dy) { e += dy; x0 += sx; }
if (e2 <= dx) { e += dx; y0 += sy; }
}
}
function telefon(s, x, y, k, { stan = 0, ptak = false, swieci = 0 } = {}) {
x = Math.round(x) - 3; y = Math.round(y) - 7;
prost(s, x, y, 6, 9, k.tusz);
prost(s, x + 1, y + 1, 4, 6, swieci > 0.5 ? k.akcentJ : k.papier);
if (ptak) { prost(s, x + 1, y + 1, 4, 6, k.okJ); prost(s, x + 1, y + 4, 1, 1, k.ok); prost(s, x + 2, y + 5, 1, 1, k.ok); prost(s, x + 3, y + 3, 1, 1, k.ok); prost(s, x + 4, y + 2, 1, 1, k.ok); }
else { prost(s, x + 1, y + 2 + (stan % 3), 4, 1, k.szary); }
}
const UMOWY = {
budowa: {
tytul: 'UMOWA O ROBOTY BUDOWLANE', lewa: 'WYKONAWCA', prawa: 'INWESTOR', przedmiot: 'dom',
przed: { opis: 'KARA 0,5% DZIENNIE, LIMIT 30%', lewa: '-30 000 ZŁ', prawa: '+30 000 ZŁ', ryzyko: [3, 1] },
po: { opis: 'KARA 0,1% DZIENNIE, LIMIT 10%', lewa: '-6 000 ZŁ', prawa: '+6 000 ZŁ', ryzyko: [1, 1] },
stopka: 'PRZYKŁAD: 300 000 ZŁ, 20 DNI OPÓŹNIENIA',
},
samochod: {
tytul: 'UMOWA SPRZEDAŻY SAMOCHODU', lewa: 'SPRZEDAJĄCY', prawa: 'KUPUJĄCY', przedmiot: 'auto',
lista: ['PRZEBIEG 182 000 KM', 'WADY: RYSA, OPONY', 'POLISA OC I ZDARZENIA'],
przed: { opis: 'WADY: BEZ LISTY I ZDJĘĆ', lewa: 'SPÓR', prawa: 'RYZYKO', ryzyko: [1, 3] },
po: { opis: 'WADY: LISTA I ZDJĘCIA W UMOWIE', lewa: 'SPOKÓJ', prawa: 'WIE, CO KUPUJE', ryzyko: [1, 1] },
stopka: 'PRZYKŁAD: AUTO Z 2019 ROKU',
},
najem: {
tytul: 'UMOWA NAJMU MIESZKANIA', lewa: 'WYNAJMUJĄCY', prawa: 'NAJEMCA', przedmiot: 'drzwi',
lista: ['KLUCZE: 3 KOMPLETY', 'PROTOKÓŁ ZDAWCZO-ODBIORCZY', 'KAUCJA I JEJ ZWROT'],
przed: { opis: 'KAUCJA BEZ PROTOKOŁU', lewa: 'SPÓR', prawa: 'RYZYKO', ryzyko: [1, 3] },
po: { opis: 'PROTOKÓŁ ZE ZDJĘCIAMI', lewa: 'JASNE', prawa: 'ZWROT KAUCJI', ryzyko: [1, 1] },
stopka: 'PRZYKŁAD: MIESZKANIE 2 POKOJE',
},
};
function przedmiot(s, rodzaj, p) {
if (rodzaj === 'dom') {
blok(s, -0.9, -0.9, 0, 0.9, 0.9, 0.95, p.papier, { seed: 3 });
for (let k = 0; k < 4; k++) { const a = 1 - k * 0.24; blok(s, -a, -a, 0.95 + k * 0.22, a, a, 1.17 + k * 0.22, p.akcent, { seed: 5 + k, cien: false }); }
blok(s, 0.15, 0.91, 0, 0.55, 0.95, 0.6, p.drewno, { cien: false });
} else if (rodzaj === 'auto') {
blok(s, -1.3, -0.6, 0.28, 1.3, 0.6, 0.78, p.akcent2, { seed: 7 });
blok(s, -0.55, -0.5, 0.78, 0.65, 0.5, 1.2, jasniej(p.akcent2, 0.55), { seed: 8, cien: false });
for (const [x, y] of [[-0.8, 0.62], [0.85, 0.62], [-0.8, -0.62], [0.85, -0.62]]) s.sphere(x, y, 0.27, 0.27, p.tusz, 'solid');
} else {
blok(s, -1.1, -0.12, 0, 1.1, 0.12, 2.0, p.papier, { seed: 9 });
blok(s, -0.4, 0.12, 0, 0.4, 0.17, 1.55, p.akcent2, { seed: 10, cien: false });
s.sphere(0.25, 0.2, 0.8, 0.06, [230, 190, 80], 'gloss');
}
}
function umowaScena(domyslne) {
return {
okres: 10, skala: 10, originY: 47,
etykieta: (d) => `${d.tytul}: dwie strony na dwóch telefonach widzą skutek każdego zapisu, waga ryzyka wraca do środka, na końcu podpis albo prawnik (przykład).`,
dane: domyslne,
tlo(s, p, d) {
podloga(s, -6, -6, 6, 6, p.linia, { krata: 1.5, kontrast: 0.05 });
s.utrwalZiemie();
przedmiot(s, d.przedmiot, p);
},
iso(s, t, p, d, stan) {
const tap = miedzy(t, 2.6, 3.4) ? 0.6 : 0.25;
stan.rW = postac(s, -3.4, 1.4, Math.atan2(-4.8, 4.8), p, p.akcent, { poza: { armR: -1.25 - tap * 0.3, armL: 0.15 } });
stan.rK = postac(s, 1.4, -3.4, Math.atan2(4.8, -4.8), p, p.akcent2, { poza: { armR: -1.2, armL: 0.15 } });
},
nakladka(s, t, p, d, k, stan) {
const zmiana = faza(t, 3.2, 4.8), koniec = faza(t, 7.2, 7.8);
const r0 = d.przed.ryzyko, r1 = d.po.ryzyko;
const rW = lerp(r0[0], r1[0], zmiana), rK = lerp(r0[1], r1[1], zmiana);
let kat = (rW - rK) * 0.09 + (s.STILL ? 0 : Math.sin(t * 2.2) * 0.012 * (1 - zmiana));
if (stan.przeciagnij != null) kat = clamp(stan.przeciagnij, -0.35, 0.35);
stan.kat = kat;
const px = 96, py = 10, L = 36, cs = Math.cos(kat), sn = Math.sin(kat);
const lx = px - L * cs, ly = py + L * sn, rx = px + L * cs, ry = py - L * sn;
prost(s, px - 1, py, 2, 20, k.tusz); prost(s, px - 6, py + 20, 12, 2, k.tusz);
kreska(s, lx, ly, rx, ry, k.tusz, 2);
for (const [x, y, n, c] of [[lx, ly, rW, k.akcent], [rx, ry, rK, k.akcent2]]) {
kreska(s, x, y, x - 5, y + 7, k.szary); kreska(s, x + 1, y, x + 6, y + 7, k.szary);
prost(s, x - 6, y + 7, 14, 2, k.tusz);
for (let b = 0; b < Math.round(n); b++) prost(s, x - 3 + (b % 2) * 3, y + 4 - b * 3, 5, 3, c);
}
N(s, d.lewa, lx, ly + 11, k.akcent, { srodek: true, tlo: k.tlo });
N(s, d.prawa, rx, ry + 11, k.akcent2, { srodek: true, tlo: k.tlo });
const wiersz = zmiana < 0.5 ? d.przed : d.po;
N(s, wiersz.opis, 96, 36, k.tusz, { srodek: true, tlo: k.tlo });
N(s, wiersz.lewa, 34, 46, k.akcent, { srodek: true, tlo: k.tlo });
N(s, wiersz.prawa, 158, 46, k.akcent2, { srodek: true, tlo: k.tlo });
if (zmiana > 0.6) N(s, 'BILANS: RÓWNOWAGA', 188 - szerokosc('BILANS: RÓWNOWAGA'), 57, k.ok, { tlo: k.tlo });
const hw = s.project(...stan.rW.handR), hk = s.project(...stan.rK.handR);
const akcept = t > 5.2;
telefon(s, hw.sx, hw.sy, k, { stan: Math.floor(t * 2), swieci: miedzy(t, 2.6, 3.6) ? 1 : 0, ptak: akcept });
telefon(s, hk.sx, hk.sy, k, { stan: Math.floor(t * 2 + 1), swieci: miedzy(t, 3.4, 4.4) ? 1 : 0, ptak: t > 5.9 });
if (miedzy(t, 2.8, 5.0)) for (let q = 0; q < 3; q++) {
const u = ((t - 2.8) * 0.9 + q / 3) % 1, x = lerp(hw.sx, hk.sx, u), y = lerp(hw.sy, hk.sy, u) - Math.sin(u * Math.PI) * 18;
prost(s, x - 1, y - 1, 2, 2, q % 2 ? k.akcent2 : k.akcent);
}
if (d.lista && miedzy(t, 0.4, 7.2)) d.lista.forEach((w, i) => { if (t > 0.6 + i * 0.5) N(s, w, 4, 57 + i * 8, k.szary, { tlo: k.tlo }); });
if (koniec > 0) {
const y = Math.round(lerp(122, 96, koniec));
karta(s, 22, y, 70, 14, { tlo: k.okJ, ramka: k.ok }); N(s, 'PODPISUJECIE', 57, y + 5, k.ok, { srodek: true });
karta(s, 100, y, 70, 14, { tlo: k.akcent2J, ramka: k.akcent2 }); N(s, 'ALBO PRAWNIK', 135, y + 5, k.akcent2, { srodek: true });
} else N(s, d.stopka, 96, 112, k.szary, { srodek: true, tlo: k.tlo });
},
przeciaganie: true,
};
}
function ekranMonitora(s, x0, x1, y1, z0, z1, c) { s.box(x0, y1, z0, x1, y1 + 0.03, z1, c, 1, false); }
const cyfrowyPomocnik = {
okres: 11, skala: 10, originY: 40,
etykieta: () => 'Rano zgłoszenie klienta trafia do skrzynki, agent układa plan dnia i szkic odpowiedzi, a Ty klikasz wyślij (przykład).',
dane: { wiersze: [['PILNE', 'KLIENT PYTA O KWOTĘ'], ['OBIECANE', 'ZESTAWIENIE NA PIĄTEK'], ['BRAKUJE', 'DOKUMENTY OD 2 FIRM']], szkic: 'KWOTY DO ZAPŁATY' },
tlo(s, p) {
podloga(s, -6, -2, 3, 6, p.linia, { krata: 1.5 });
s.utrwalZiemie();
blok(s, -3.6, 1.2, 0, -0.8, 2.6, 0.8, p.drewno, { seed: 2 });
blok(s, -2.8, 2.05, 0.8, -1.3, 2.25, 1.75, p.tusz, { seed: 4 });
blok(s, -3.4, 1.35, 0.8, -2.9, 1.85, 0.95, p.papier, { seed: 6 });
},
iso(s, t, p) {
ekranMonitora(s, -2.65, -1.45, 2.25, 0.95, 1.62, t > 1.6 ? jasniej(p.akcent2, 0.7) : jasniej(p.tusz, 0.25));
postac(s, -2.1, 3.6, -Math.PI / 2, p, p.akcent, { poza: { armR: -0.9, armL: -0.9 } });
const z = 2.1 + (s.STILL ? 0 : Math.sin(t * 2.4) * 0.08);
s.box(-0.5, 1.2, z, 0.1, 1.8, z + 0.5, p.akcent2, 1); s.sphere(-0.2, 1.5, z + 0.75, 0.24, p.papier, 'solid');
s.castShadow(-0.2, 1.5, z, 0.4, 1, 0.4, 0);
const lot = faza(t, 0.2, 1.6);
if (lot < 1) { const x = lerp(-7, -3.15, lot), zz = 1.0 + Math.sin(lot * Math.PI) * 1.6; s.box(x - 0.25, 1.4, zz, x + 0.25, 1.8, zz + 0.08, p.papier, 2); }
},
nakladka(s, t, p, d, k) {
karta(s, 86, 6, 103, 66, { tlo: k.papier, ramka: k.tusz });
N(s, 'PLAN DNIA, 8:00', 94, 11, k.tusz);
d.wiersze.forEach(([a, b], i) => {
const f = faza(t, 1.8 + i * 0.7, 2.3 + i * 0.7); if (!f) return;
const y = 22 + i * 15 + Math.round((1 - f) * 4), c = [k.zle, k.akcent2, k.akcent][i];
prost(s, 94, y, 3, 5, c); N(s, a, 100, y, c); N(s, b, 100, y + 7, k.szary);
});
const f = faza(t, 5.0, 5.8);
if (f) {
const y = Math.round(lerp(122, 72, f)), wysl = t > 8.3;
karta(s, 88, y, 100, 38, { tlo: k.papier, ramka: k.tusz });
N(s, 'SZKIC ODPOWIEDZI', 94, y + 5, k.tusz); N(s, d.szkic, 94, y + 13, k.szary);
linijki(s, 94, y + 21, 40, 2, k.linia, 4);
const nacisk = miedzy(t, 8.0, 8.4) ? 1 : 0, kol = wysl ? k.ok : k.akcent;
karta(s, 130 + nacisk, y + 24 + nacisk, 52, 10, { tlo: wysl ? k.okJ : k.akcentJ, ramka: kol, cien: nacisk ? 0 : kol });
N(s, wysl ? 'WYSŁANE' : 'WYŚLIJ (TY)', 156 + nacisk, y + 27 + nacisk, kol, { srodek: true });
if (wysl) ptaszek(s, 94, y + 29, k.ok);
}
N(s, f ? '(PRZYKŁAD)' : 'AGENT PRZYGOTOWUJE, TY DECYDUJESZ', 4, 112, k.szary, { tlo: k.tlo });
},
};
const nalezySie = {
okres: 10, skala: 10, originY: 44,
etykieta: () => 'Wpisujesz NIP, aplikacja sprawdza firmę w trzech rejestrach i pokazuje wynik diagnozy: status VAT, VAT UE i zmianę od 1 stycznia, która jej dotyczy (przykład).',
dane: { nip: 'NIP 123-456-32-18', rejestry: ['BIAŁA LISTA', 'VIES', 'KRS'], tytul: 'DIAGNOZA', karta: ['FIRMA (PRZYKŁAD)', 'VAT: CZYNNY', 'VIES: AKTYWNY', 'OD 1.01.2027:', 'NUMER KSEF W MPP'], przycisk: null, podpis: 'CO CZEKA TWOJĄ FIRMĘ OD 1 STYCZNIA' },
miejsce: (i) => [-6 + i * 2.1, 3.4 - i * 2.1],
tlo(s, p) { podloga(s, -7, -6, 6, 6, p.linia, { krata: 1.5 }); s.utrwalZiemie(); },
iso(s, t, p) {
for (let i = 0; i < 3; i++) {
const f = faza(t, 1.6 + i * 0.6, 2.1 + i * 0.6), [x, y] = this.miejsce(i);
blok(s, x - 0.5, y - 0.5, 0, x + 0.5, y + 0.5, 0.6 + f * 0.9, mieszaj(p.papier, p.ok, f), { seed: i });
}
},
nakladka(s, t, p, d, k) {
const ile = Math.floor(clamp((t - 0.2) / 1.2, 0, 1) * d.nip.length);
karta(s, 6, 6, 80, 14, { tlo: k.papier, ramka: k.tusz });
N(s, d.nip.slice(0, ile) + (Math.floor(t * 3) % 2 && ile < d.nip.length ? '_' : ''), 10, 11, k.tusz);
for (let i = 0; i < 3; i++) {
const [x, y] = this.miejsce(i), q = s.project(x, y, 1.6), f = t > 2.1 + i * 0.6;
N(s, d.rejestry[i], q.sx, q.sy - 12 - (i % 2) * 8, f ? k.ok : k.szary, { srodek: true, tlo: k.tlo });
if (f) ptaszek(s, q.sx - 2, q.sy - 5, k.papier);
}
const f = faza(t, 4.2, 5.0);
if (f) {
const x = Math.round(lerp(200, 100, f));
karta(s, x, 24, 88, 60, { tlo: k.papier, ramka: k.tusz });
N(s, d.tytul, x + 5, 29, k.tusz);
d.karta.forEach((w, i) => { if (t > 5.0 + i * 0.35) N(s, w, x + 5, 38 + i * 8, i >= 3 ? k.ok : k.szary); });
if (t > 7 && d.przycisk) { const n = miedzy(t, 7.6, 8.0) ? 1 : 0, gotowe = t > 8; karta(s, x + n, 88 + n, 88, 11, { tlo: k.okJ, ramka: k.ok, cien: n ? 0 : k.ok }); N(s, d.przycisk[gotowe ? 1 : 0], x + 44 + n, 91 + n, k.ok, { srodek: true }); }
}
N(s, d.podpis, 4, 112, k.szary, { tlo: k.tlo });
},
};
const przeglad2027 = {
okres: 10, skala: 10, originY: 42,
etykieta: () => 'Plik JPK zostaje w przeglądarce, w minutę widać pozycje do wyjaśnienia z księgową i najbliższe terminy (przykład).',
dane: { pozycje: ['R1 BEZ NUMERU KSEF', 'R3 BŁĘDNY NIP', 'R4 DOWÓD DWA RAZY', 'F1 KSEF NIE PASUJE'], terminy: [['25.11.2026', 'JPK ZA PAŹDZIERNIK'], ['31.12.2026', 'OSTATNI DZIEŃ BEZ KAR']] },
tlo(s, p) {
podloga(s, -6, -6, 6, 6, p.linia, { krata: 1.5 }); s.utrwalZiemie();
blok(s, -3.4, 0.6, 0, -0.6, 2.6, 0.18, p.szary, { seed: 1 });
blok(s, -3.4, 2.4, 0.18, -0.6, 2.6, 1.9, p.tusz, { seed: 2, cien: false });
},
iso(s, t, p) {
ekranMonitora(s, -3.2, -0.8, 2.6, 0.35, 1.75, t > 1.6 ? p.papier : jasniej(p.tusz, 0.25));
const f = faza(t, 0.3, 1.6);
if (f < 1) { const x = lerp(-7.5, -2.2, f), z = 0.4 + Math.sin(f * Math.PI) * 2.2; s.box(x - 0.35, 1.2, z, x + 0.35, 1.7, z + 0.06, p.papier, 3); }
},
nakladka(s, t, p, d, k) {
const e = s.project(-2.0, 2.63, 1.05);
if (t > 1.6) N(s, 'JPK', e.sx, e.sy - 3, k.akcent2, { srodek: true });
if (t > 1.9) {
prost(s, 8, 25, 7, 5, k.ok); prost(s, 9, 22, 1, 3, k.ok); prost(s, 13, 22, 1, 3, k.ok); prost(s, 10, 21, 3, 1, k.ok);
N(s, 'PLIK ZOSTAJE', 18, 22, k.ok, { tlo: k.tlo }); N(s, 'U CIEBIE', 18, 30, k.ok, { tlo: k.tlo });
}
karta(s, 92, 6, 96, 48, { tlo: k.papier, ramka: k.tusz });
N(s, 'DO WYJAŚNIENIA', 98, 11, k.tusz);
d.pozycje.forEach((w, i) => { if (t > 2.2 + i * 0.45) { prost(s, 98, 21 + i * 8, 2, 5, k.akcent); N(s, w.slice(0, 20), 102, 21 + i * 8, k.szary); } });
const f = faza(t, 4.6, 5.4);
if (f) {
const y = Math.round(lerp(122, 58, f));
karta(s, 92, y, 96, 46, { tlo: k.papier, ramka: k.tusz });
N(s, 'TERMINY', 98, y + 5, k.tusz);
d.terminy.forEach(([a, b], i) => { prost(s, 97, y + 13 + i * 16, 42, 7, k.akcent2J); N(s, a, 98, y + 14 + i * 16, k.akcent2); N(s, b.slice(0, 21), 98, y + 22 + i * 16, k.szary); });
}
N(s, 'W MINUTĘ: CO WYJAŚNIĆ', 4, 112, k.szary, { tlo: k.tlo });
},
};
const yesno = {
okres: 9, skala: 10, originY: 40,
etykieta: () => 'Pytanie o przyszłość, szansa według rynku rośnie do 62%, Ty decydujesz tak albo nie i widzisz, co to zmienia dla firmy (przykład).',
dane: { pytanie: 'CZY BANK CENTRALNY OBNIŻY STOPY?', szansa: 62, dlaFirmy: 'RATY, LEASING I KURS ZŁOTEGO',
napisy: { tak: 'TAK', nie: 'NIE', twoja: 'TWOJA', decyzja: 'DECYZJA', dlaFirmy: 'DLA FIRMY:', przyklad: 'PRZYKŁAD, NIE DANE RYNKU' } },
tlo(s, p) { podloga(s, -6, -6, 6, 6, p.linia, { krata: 1.5 }); s.utrwalZiemie(); },
iso(s, t, p, d, stan) {
const f = faza(t, 0.4, 2.6);
const tak = d.szansa / 100 * f, nie = (1 - d.szansa / 100) * f;
blok(s, -2.9, 0.5, 0, -1.9, 1.5, 0.1 + tak * 5, p.ok, { seed: 1 });
blok(s, -0.3, -1.7, 0, 0.7, -0.7, 0.1 + nie * 5, p.zle, { seed: 2 });
stan.tak = tak; stan.nie = nie;
},
nakladka(s, t, p, d, k, stan) {
karta(s, 6, 6, 180, 14, { tlo: k.papier, ramka: k.tusz });
N(s, d.pytanie, 96, 11, k.tusz, { srodek: true });
const a = s.project(-2.4, 1.0, 0.1 + stan.tak * 5), b = s.project(0.2, -1.2, 0.1 + stan.nie * 5);
N(s, `${d.napisy.tak} ${Math.round(stan.tak * 100)}%`, a.sx, a.sy - 12, k.ok, { srodek: true, tlo: k.tlo });
N(s, `${d.napisy.nie} ${Math.round(stan.nie * 100)}%`, b.sx, b.sy - 12, k.zle, { srodek: true, tlo: k.tlo });
const f = faza(t, 3.0, 3.6), przes = stan.karta != null ? stan.karta : faza(t, 4.2, 5.2) * 10;
if (f) {
const x = Math.round(126 + przes), y = Math.round(lerp(120, 30, f));
karta(s, x, y, 54, 40, { tlo: k.papier, ramka: k.tusz });
N(s, d.napisy.twoja, x + 27, y + 8, k.szary, { srodek: true }); N(s, d.napisy.decyzja, x + 27, y + 16, k.szary, { srodek: true });
if (przes > 5) { karta(s, x + 8, y + 25, 38, 10, { tlo: k.okJ, ramka: k.ok }); N(s, d.napisy.tak, x + 27, y + 28, k.ok, { srodek: true }); }
if (przes < -5) { karta(s, x + 8, y + 25, 38, 10, { tlo: k.zleJ, ramka: k.zle }); N(s, d.napisy.nie, x + 27, y + 28, k.zle, { srodek: true }); }
}
const g = faza(t, 5.8, 6.4);
if (g) {
const y = Math.round(lerp(122, 86, g));
karta(s, 24, y, 144, 22, { tlo: k.papier, ramka: k.tusz });
N(s, d.napisy.dlaFirmy, 30, y + 5, k.tusz); N(s, d.dlaFirmy, 30, y + 13, k.akcent);
} else N(s, d.napisy.przyklad, 4, 112, k.szary, { tlo: k.tlo });
},
przeciaganie: true,
};
const claudeStart = {
okres: 10, skala: 10, originY: 40,
etykieta: () => 'O 7:30 komputer sam przygotowuje poranny przegląd: maile po jednym zdaniu, spotkania i jedną rzecz do zapamiętania (przykład).',
dane: { wiersze: [['MAILE NA DZIŚ', 'PO JEDNYM ZDANIU'], ['SPOTKANIA', 'GODZINA I MIEJSCE'], ['JEDNA RZECZ', 'DO ZAPAMIĘTANIA']] },
tlo(s, p) {
podloga(s, -6, -2, 3, 6, p.linia, { krata: 1.5 }); s.utrwalZiemie();
blok(s, -3.6, 1.2, 0, -0.8, 2.6, 0.8, p.drewno, { seed: 2 });
blok(s, -2.8, 2.05, 0.8, -1.3, 2.25, 1.75, p.tusz, { seed: 4 });
s.sphere(-1.2, 1.5, 0.95, 0.16, p.akcent, 'solid');
},
iso(s, t, p) {
ekranMonitora(s, -2.65, -1.45, 2.25, 0.95, 1.62, t > 1.3 ? jasniej(p.akcent2, 0.7) : jasniej(p.tusz, 0.25));
postac(s, -2.1, 3.6, -Math.PI / 2, p, p.akcent2, { poza: { armR: -0.9, armL: -0.9 } });
if (!s.STILL) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; s.plot(-1.2 + Math.sin(u * 9 + i) * 0.05, 1.5, 1.15 + u * 0.6, rgb(240, 240, 236)); }
},
nakladka(s, t, p, d, k) {
const godz = t < 1.2 ? '7:29' : '7:30', wsch = faza(t, 0, 2.4);
for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (x * x + y * y <= 36) prost(s, 20 + x, Math.round(26 - wsch * 10) + y, 1, 1, k.akcent);
N(s, godz, 34, 14, k.tusz, { skala: 2, tlo: k.tlo });
const f = faza(t, 1.4, 2.0);
if (f) {
const y = Math.round(lerp(122, 6, f));
karta(s, 88, y, 100, 72, { tlo: k.papier, ramka: k.tusz });
prost(s, 89, y + 1, 98, 8, k.akcent2J); N(s, 'PORANNY PRZEGLĄD', 94, y + 3, k.akcent2);
d.wiersze.forEach(([a, b], i) => { if (t > 2.4 + i * 0.8) { ptaszek(s, 94, y + 14 + i * 16, k.ok); N(s, a, 102, y + 13 + i * 16, k.tusz); N(s, b, 102, y + 20 + i * 16, k.szary); } });
if (t > 5.6) N(s, 'PLAN DNIA GOTOWY', 138, y + 63, k.ok, { srodek: true });
}
N(s, 'ZANIM ZROBISZ KAWĘ (PRZYKŁAD)', 4, 112, k.szary, { tlo: k.tlo });
},
};
const asystentFirmy = {
okres: 10, skala: 10, originY: 44,
etykieta: () => 'O 21:40 klient pyta na stronie firmy, asystent odpowiada z wpisanej wiedzy, a zapytanie czeka rano w panelu (przykład).',
dane: { pytanie: ['DOJEŻDŻACIE', 'DO ŚWIDNIKA?'], odpowiedz: ['TAK, DOJEŻDŻAMY', 'DO 30 KM', 'OD LUBLINA.'], godzina: '21:40' },
tlo(s, p) {
podloga(s, -6, -6, 6, 6, jasniej(p.linia, -0.15), { krata: 1.5 }); s.utrwalZiemie();
blok(s, -4.2, 0.6, 0, -1.6, 3.0, 1.6, p.papier, { seed: 1 });
for (let kk = 0; kk < 3; kk++) { const a = kk * 0.35; blok(s, -4.4 + a, 0.4 + a, 1.6 + kk * 0.3, -1.4 - a, 3.2 - a, 1.9 + kk * 0.3, p.akcent, { seed: 3 + kk, cien: false }); }
},
iso(s, t, p) { s.box(-3.4, 3.0, 0.5, -2.4, 3.04, 1.2, jasniej(p.akcent, 0.6), 1, false); },
nakladka(s, t, p, d, k) {
for (const [x, y] of [[14, 10], [40, 6], [70, 14], [24, 30], [80, 30]]) if (hash(x, Math.floor(t * 2)) > 0.3) prost(s, x, y, 1, 1, k.szary);
for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) if (x * x + y * y <= 25 && (x - 3) ** 2 + (y + 2) ** 2 > 16) prost(s, 58 + x, 20 + y, 1, 1, k.akcent);
N(s, d.godzina, 8, 44, k.tusz, { skala: 2, tlo: k.tlo });
karta(s, 92, 6, 96, 76, { tlo: k.papier, ramka: k.tusz });
prost(s, 93, 7, 94, 8, k.linia); N(s, 'TWOJA FIRMA', 98, 9, k.tusz);
linijki(s, 98, 20, 40, 3, k.linia, 7);
const f = faza(t, 0.6, 1.2);
if (f) {
const y = Math.round(lerp(84, 28, f));
karta(s, 104, y, 80, 50, { tlo: k.papier, ramka: k.akcent2 });
prost(s, 105, y + 1, 78, 7, k.akcent2J); N(s, 'ASYSTENT', 108, y + 2, k.akcent2);
if (t > 1.6) { prost(s, 108, y + 10, 72, 15, k.linia); d.pytanie.forEach((w, i) => N(s, w, 110, y + 11 + i * 7, k.tusz)); }
if (t > 2.8) { prost(s, 108, y + 27, 72, 21, k.akcent2J); d.odpowiedz.forEach((w, i) => N(s, w, 110, y + 28 + i * 7, k.akcent2)); }
}
const g = faza(t, 5.2, 6.0);
if (g) {
const y = Math.round(lerp(122, 86, g));
karta(s, 92, y, 96, 22, { tlo: k.okJ, ramka: k.ok });
N(s, 'RANO W PANELU:', 98, y + 5, k.ok); N(s, '1 NOWE ZAPYTANIE', 98, y + 13, k.tusz);
}
N(s, 'ODPOWIADA, GDY FIRMA ŚPI', 4, 112, k.szary, { tlo: k.tlo });
},
};
const brandAgent = {
okres: 10, skala: 10, originY: 44,
etykieta: () => 'Twoje wpisy i przepisy trafiają do jednej bazy wiedzy, a agent na stronie odpowiada z niej i podaje źródło (przykład).',
dane: { pytanie: ['MASZ COŚ NA', 'SZYBKIE ŚNIADANIE?'], odpowiedz: ['TAK: OWSIANKA', 'W 5 MINUT.'], zrodlo: 'ŹRÓDŁO: PRZEPIS',
napisy: { wpisy: 'TWOJE WPISY', baza: 'BAZA WIEDZY', podpis: 'ODPOWIADA TYLKO Z TWOJEJ WIEDZY' } },
tlo(s, p) {
podloga(s, -6, -6, 6, 6, p.linia, { krata: 1.5 }); s.utrwalZiemie();
blok(s, -1.0, -1.0, 0, 1.0, 1.0, 1.2, p.akcent2, { seed: 2 });
blok(s, -0.6, -0.6, 1.2, 0.6, 0.6, 1.5, jasniej(p.akcent2, 0.4), { seed: 3, cien: false });
for (let i = 0; i < 4; i++) blok(s, -4.9, 2.6, i * 0.1, -4.1, 3.4, i * 0.1 + 0.07, jasniej(p.papier, -0.05 * i), { cien: i === 0 });
},
iso(s, t, p) {
for (let i = 0; i < 3; i++) {
const u = ((t * 0.35 + i / 3) % 1), x = lerp(-4.5, -0.4, u), y = lerp(3.0, 0.4, u), z = 0.4 + Math.sin(u * Math.PI) * 1.8;
if (t > 0.4) s.box(x - 0.3, y - 0.22, z, x + 0.3, y + 0.22, z + 0.05, p.papier, i);
}
},
nakladka(s, t, p, d, k) {
const q = s.project(-4.5, 3.0, 0.4); N(s, d.napisy.wpisy, q.sx, q.sy - 16, k.szary, { srodek: true, tlo: k.tlo });
const c = s.project(0, 0, 0.6); N(s, d.napisy.baza, Math.max(c.sx + 40, 140), Math.max(c.sy, 86), k.akcent2, { srodek: true, tlo: k.tlo });
const f = faza(t, 2.4, 3.0);
if (f) {
const y = Math.round(lerp(122, 8, f));
karta(s, 104, y, 84, 66, { tlo: k.papier, ramka: k.tusz });
prost(s, 108, y + 5, 76, 15, k.linia); d.pytanie.forEach((w, i) => N(s, w, 110, y + 6 + i * 7, k.tusz));
if (t > 3.8) { prost(s, 108, y + 23, 76, 15, k.akcent2J); d.odpowiedz.forEach((w, i) => N(s, w, 110, y + 24 + i * 7, k.akcent2)); }
if (t > 5.0) { karta(s, 108, y + 44, 76, 11, { tlo: k.okJ, ramka: k.ok }); N(s, d.zrodlo, 146, y + 47, k.ok, { srodek: true }); }
}
N(s, d.napisy.podpis, 4, 112, k.szary, { tlo: k.tlo });
},
};
function portret(s, x, y, seed, k, p) {
const r = losy(seed), tla = [p.akcent, p.akcent2, p.ok, p.drewno, p.linia], tlo = rgb(...tla[Math.floor(r() * tla.length)]);
prost(s, x, y, 10, 12, tlo);
const skora = rgb(...mieszaj(p.skora, [140, 100, 80], r() * 0.6)), czapka = rgb(...mieszaj(p.tusz, p.akcent, r()));
prost(s, x + 3, y + 4, 4, 5, skora); prost(s, x + 2, y + 9, 6, 3, rgb(...mieszaj(p.papier, p.tusz, r())));
prost(s, x + 2, y + 2, 6, 2, czapka); if (r() > 0.5) prost(s, x + 1, y + 3, 8, 1, czapka);
prost(s, x + 4, y + 5, 1, 1, k.tusz); prost(s, x + 6, y + 5, 1, 1, k.tusz);
if (r() > 0.6) prost(s, x + 4, y + 7, 3, 1, k.zle);
}
const thePolacy = {
okres: 12, skala: 10, originY: 50,
etykieta: () => 'Muzeum kolekcji: zwiedzający przechodzi wzdłuż ściany z obrazami, kolekcja liczy 2137 obrazów na Ethereum od 24.08.2022.',
dane: { podpis: '2137 OBRAZÓW · ETHEREUM · 24.08.2022', ile: 6 },
tlo(s, p) { podloga(s, -7, -7, 7, 7, jasniej(p.linia, -0.05), { krata: 1, kontrast: 0.08 }); s.utrwalZiemie(); },
iso(s, t, p) {
const u = (t / 12), x = lerp(-5, 5, u), y = lerp(5, -5, u) + 1.2;
postac(s, x * 0.6, y * 0.6, Math.atan2(-1, 1), p, p.akcent, { ruch: t * 0.9 });
},
nakladka(s, t, p, d, k) {
prost(s, 0, 0, W, 58, k.papier); prost(s, 0, 58, W, 1, k.linia);
const kto = lerp(14, 178, t / 12);
for (let i = 0; i < d.ile; i++) {
const x = 12 + i * 29, y = 14, blisko = Math.abs(x + 9 - kto) < 16;
prost(s, x - 2, y - 2, 18, 20, blisko ? k.akcent : k.tusz); prost(s, x - 1, y - 1, 16, 18, k.papier);
portret(s, x + 2, y + 2, 101 + i * 7, k, p);
if (blisko) for (let j = 0; j < 4; j++) prost(s, x + 7 + j * 1 - 2, y + 22, 1, 1, k.akcent);
}
N(s, d.podpis, 96, 46, k.szary, { srodek: true });
N(s, '6 ORYGINAŁÓW W MUZEUM', 4, 112, k.szary, { tlo: k.tlo });
},
};
const wezmezadarmo = {
okres: 11, skala: 10, originY: 30,
etykieta: (d) => `Osoba wpisuje wiek ${d.wiek}, a na tablicy „Należy Ci się” wypełnia się lista świadczeń z kwotami z bazy wezmezadarmo: ${d.wiersze.map(([a]) => a.toLowerCase()).join(', ')} (przykład).`,
dane: {
wiek: '34', przycisk: ['SPRAWDŹ', 'SPRAWDZONE'], tytul: 'NALEŻY CI SIĘ',
wiersze: [['800+', '800 ZŁ MIESIĘCZNIE'], ['DOBRY START', '300 ZŁ NA DZIECKO'], ['ULGA PRORODZINNA', '1112-2700 ZŁ ROCZNIE'], ['MOJE ZDROWIE', 'BEZPŁATNE BADANIA']],
podpis: 'WIEK 34, DWOJE DZIECI (PRZYKŁAD)',
},
stosy: [[-1.8, 2.2], [-0.6, 2.2], [0.6, 2.2], [1.8, 2.2]],
wagi: [0.8, 1.1, 1.4, 1.7],
start: (i) => 3.0 + i * 0.8,
tlo(s, p) {
podloga(s, -7, -3, 4, 5, p.linia, { krata: 1.5 });
s.utrwalZiemie();
blok(s, -5.4, 0.6, 0, -4.2, 1.8, 0.9, p.papier, { seed: 2 });
blok(s, -5.3, 0.7, 0.9, -4.3, 1.7, 1.0, p.tusz, { seed: 3, cien: false });
},
iso(s, t, p, d) {
const wcisk = miedzy(t, 1.6, 2.0) ? -1.35 : -1.05;
blok(s, -5.25, 0.7, 1.0, -4.35, 0.74, 1.8, p.tusz, { seed: 4, cien: false });
ekranMonitora(s, -5.2, -4.4, 0.74, 1.05, 1.75, t > 2.0 ? jasniej(p.ok, 0.55) : jasniej(p.tusz, 0.25));
postac(s, -4.8, 3.0, -Math.PI / 2, p, p.akcent, { poza: { armR: wcisk, armL: -0.9 } });
const zloto = [214, 172, 66];
this.stosy.forEach(([x, y], i) => {
const f = faza(t, this.start(i), this.start(i) + 0.7);
if (!f) return;
const h = 0.12 + 0.9 * f * this.wagi[i], warstw = Math.max(1, Math.round(h / 0.12));
for (let w = 0; w < warstw; w++) {
const z0 = w * 0.12, z1 = Math.min(h, z0 + 0.1);
if (z1 <= z0) break;
blok(s, x - 0.32, y - 0.32, z0, x + 0.32, y + 0.32, z1, w % 2 ? jasniej(zloto, 0.18) : zloto, { seed: 30 + i * 7 + w, cien: w === 0 });
}
});
},
nakladka(s, t, p, d, k) {
karta(s, 6, 6, 70, 26, { tlo: k.papier, ramka: k.tusz });
N(s, 'WIEK', 11, 10, k.szary);
const ile = Math.floor(clamp((t - 0.4) / 0.8, 0, 1) * d.wiek.length);
N(s, d.wiek.slice(0, ile) + (Math.floor(t * 3) % 2 && t < 1.6 ? '_' : ''), 11, 18, k.tusz, { skala: 2 });
const nacisk = miedzy(t, 1.6, 2.0) ? 1 : 0, gotowe = t > 2.0, kol = gotowe ? k.ok : k.akcent;
karta(s, 6 + nacisk, 36 + nacisk, 70, 11, { tlo: gotowe ? k.okJ : k.akcentJ, ramka: kol, cien: nacisk ? 0 : kol });
N(s, d.przycisk[gotowe ? 1 : 0], 41 + nacisk, 39 + nacisk, kol, { srodek: true });
const f = faza(t, 2.2, 2.9);
if (f) {
const x = Math.round(lerp(200, 96, f));
karta(s, x, 6, 92, 80, { tlo: k.papier, ramka: k.tusz });
prost(s, x + 1, 7, 90, 9, k.okJ); N(s, d.tytul, x + 5, 9, k.ok);
d.wiersze.forEach(([a, b], i) => {
const g = faza(t, this.start(i), this.start(i) + 0.4);
if (!g) return;
const y = 21 + i * 16 + Math.round((1 - g) * 3);
prost(s, x + 5, y, 2, 13, k.ok);
N(s, a, x + 10, y, k.tusz); N(s, b.slice(0, 20), x + 10, y + 7, k.ok);
});
}
N(s, d.podpis, 4, 112, k.szary, { tlo: k.tlo });
},
};
const APLIKACJE = [
['DWIE STRONY', 'SKUTKI UMOWY W ZŁ, NA DWÓCH TELEFONACH'], ['CYFROWY POMOCNIK', 'RANO PLAN DNIA I SZKIC ODPOWIEDZI'],
['NALEŻY SIĘ', 'CO CZEKA FIRMĘ OD 1 STYCZNIA'], ['PRZEGLĄD 2027', 'PLIK JPK: W MINUTĘ CO WYJAŚNIĆ'],
['YESNO', 'CO ŚWIAT PRZEWIDUJE, TAK ALBO NIE'], ['ASYSTENT FIRMY', 'ODPOWIADA KLIENTOM O 21:40'],
['CLAUDE START', 'PORANNY PRZEGLĄD O 7:30'], ['THEPOLACY', '2137 OBRAZÓW W KOLEKCJI'],
['WEZMEZADARMO', 'KALKULATOR ŚWIADCZEŃ'], ['POWIAT DWUNASTU', '9 GRACZY, 30 DNI, TURA DZIENNIE'],
];
const tuKamil = {
okres: 22, skala: 12, originY: 22,
etykieta: (d) => `Miasteczko aplikacji tuKamil: ${d.aplikacje.length} budynków, przy każdym jeden konkretny efekt; shih tzu odwiedza je po kolei.`,
dane: { aplikacje: APLIKACJE },
miejsca(n) { const m = []; for (let i = 0; i < n; i++) { const kol = i % 5, rz = Math.floor(i / 5); m.push([-4 + kol * 2, -1.6 + rz * 3.2]); } return m; },
tlo(s, p, d) {
podloga(s, -6, -4, 6, 4.4, mieszaj(p.linia, p.ok, 0.25), { krata: 2, kontrast: 0.05 });
podloga(s, -6, -0.3, 6, 0.3, p.papier, { krata: 6, kontrast: 0 });
s.utrwalZiemie();
const kolory = [p.akcent, p.akcent2, p.ok, p.drewno, p.szary];
this.miejsca(d.aplikacje.length).forEach(([x, y], i) => {
blok(s, x - 0.6, y - 0.6, 0, x + 0.6, y + 0.6, 0.9, p.papier, { seed: i });
blok(s, x - 0.7, y - 0.7, 0.9, x + 0.7, y + 0.7, 1.15, kolory[i % kolory.length], { seed: i + 20, cien: false });
});
},
iso(s, t, p, d, stan) {
const n = d.aplikacje.length, krok = this.okres / n, i = Math.floor(t / krok) % n, u = (t % krok) / krok;
const m = this.miejsca(n), a = m[i], b = m[(i + 1) % n];
const idz = faza(u, 0.7, 1), x = lerp(a[0], b[0], idz);
const yaw = b[0] >= a[0] ? 0 : Math.PI;
piesek(s, x, 0, yaw, t, 1.0);
stan.aktywna = i;
},
nakladka(s, t, p, d, k, stan) {
const m = this.miejsca(d.aplikacje.length);
m.forEach(([x, y], i) => {
const q = s.project(x, y, 1.3), akt = i === stan.aktywna;
if (akt) { prost(s, q.sx - 1, q.sy - 6, 3, 3, k.akcent); prost(s, q.sx, q.sy - 9, 1, 2, k.akcent); }
});
const [nazwa, efekt] = d.aplikacje[stan.aktywna];
karta(s, 4, 4, 184, 20, { tlo: k.papier, ramka: k.tusz });
N(s, nazwa, 9, 8, k.akcent); N(s, efekt.slice(0, 44), 9, 16, k.tusz);
},
};
const SCENY = {
dwieStrony: umowaScena(UMOWY.budowa),
samochod: umowaScena(UMOWY.samochod),
trzeciaUmowa: umowaScena(UMOWY.najem),
cyfrowyPomocnik, nalezySie, przeglad2027, yesno, claudeStart, asystentFirmy, brandAgent, thePolacy, tuKamil, wezmezadarmo,
...SCENY_PRODUKTY,
};
const ROZMIAR = { w: W, h: H };
return Object.assign(__e, { "UMOWY": UMOWY, "APLIKACJE": APLIKACJE, "SCENY": SCENY, "ROZMIAR": ROZMIAR, "kreska": kreska });
})();
__m["lib/sceny/sceny.js"] = (() => {
const __e = {};
const { scena: silnik, rgb, clamp, lerp, hash, bayerAt } = __m["lib/iso/silnik.js"];
const { SCENY, UMOWY, ROZMIAR } = __m["lib/sceny/katalog.js"];
const { paleta: zrobPalete, KLUCZE, jasniej, ziarno, iskry, karta, prost, kolor: kolorZ } = __m["lib/sceny/pomoce.js"];
const { napis, szerokosc } = __m["lib/sceny/czcionka.js"];
const TYPY_UMOW = { dwieStrony: 'budowa', samochod: 'samochod', trzeciaUmowa: 'najem' };
function bezRuchu() { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; }
function paletaZElementu(el) {
let p = {};
if (el && el.dataset && el.dataset.paleta) { try { p = JSON.parse(el.dataset.paleta); } catch { p = {}; } }
if (el && typeof getComputedStyle === 'function') {
const st = getComputedStyle(el);
for (const k of [...KLUCZE, 'noc']) { const v = st.getPropertyValue(`--scena-${k}`).trim(); if (v && p[k] == null) p[k] = v; }
}
return p;
}
function koloryK(p) {
const k = {};
for (const n of KLUCZE) k[n] = rgb(...p[n]);
k.akcentJ = rgb(...jasniej(p.akcent, 0.78)); k.akcent2J = rgb(...jasniej(p.akcent2, 0.8));
k.okJ = rgb(...jasniej(p.ok, 0.8)); k.zleJ = rgb(...jasniej(p.zle, 0.8));
return k;
}
function scena(canvas, opcje = {}) {
const { typ = 'dwieStrony', dane = {}, petla = true, fps = 12, przewijanie = false, leniwie = true, interakcja = true } = opcje;
const def = SCENY[typ];
if (!def) throw new Error(`nieznana scena: ${typ}`);
const NOC = opcje.noc ? kolorZ((opcje.paleta || {}).noc, [18, 24, 56]) : null, ZANIK = !!(NOC && opcje.zanik);
const p = zrobPalete(opcje.paleta || {});
if (NOC) p.tlo = NOC;
const k = koloryK(p);
const s = silnik(canvas, { w: ROZMIAR.w, h: ROZMIAR.h, skala: def.skala, originY: def.originY, tlo: p.tlo });
const STILL = bezRuchu();
if (NOC) s.nocTekst = [rgb(236, 233, 246), rgb(169, 176, 208)];
const niebo = NOC ? new Uint8Array(s.W * s.H) : null;
const stan = {};
const swiat = new Uint32Array(s.W * s.H), warstwa = new Uint32Array(s.W * s.H);
let d = null, kluczTla = '', wskaznik = null, przes = { x: 0, y: 0 }, cel = { x: 0, y: 0 }, przewin = 0;
function daneCyklu(nr) {
let baza = { ...def.dane };
const typy = dane.typy || null;
if (typy && TYPY_UMOW[typ]) baza = { ...UMOWY[typy[nr % typy.length]] };
if (dane.wariant && def.warianty && def.warianty[dane.wariant]) baza = { ...def.warianty[dane.wariant] };
const wynik = { ...baza, ...dane };
if (baza.napisy || dane.napisy) wynik.napisy = { ...(baza.napisy || {}), ...(dane.napisy || {}) };
return wynik;
}
function zbudujTlo(dd) {
const klucz = JSON.stringify([dd.przedmiot || '', (dd.aplikacje || []).length, dd.miejsce || '', !!dd.doKlienta]);
if (klucz === kluczTla) return;
s.wyczysc(p.tlo); def.tlo.call(def, s, p, dd); s.zapiszTlo(); kluczTla = klucz;
}
function rysuj(t) {
const okres = def.okres, nr = Math.floor(t / okres), tt = ((t % okres) + okres) % okres;
d = daneCyklu(nr); zbudujTlo(d);
s.przywroc();
def.iso.call(def, s, tt, p, d, stan);
s.flushShadows(); s.applyShadows(s.bakedZ); s.shadeEdges();
if (NOC) noc(t);
ziarno(s, STILL ? 0 : Math.floor(t * 4), opcje.ziarno == null ? 0.008 : opcje.ziarno);
swiat.set(s.pix);
s.pix.fill(0);
def.nakladka.call(def, s, tt, p, d, k, stan);
if (wskaznik && !STILL) iskry(s, wskaznik.x, wskaznik.y, t, k.akcent);
if (stan.szczegol) {
const tekst = (opcje.etykieta || def.etykieta(d)).split(':')[0].slice(0, 30).toUpperCase();
const x = clamp(Math.round(stan.szczegol.x) - 30, 2, s.W - 130);
karta(s, x, clamp(Math.round(stan.szczegol.y) - 16, 2, s.H - 14), Math.min(128, szerokosc(tekst) + 9), 11, { tlo: k.papier, ramka: k.tusz });
napis(s, tekst, x + 4, clamp(Math.round(stan.szczegol.y) - 13, 5, s.H - 11), k.tusz);
}
warstwa.set(s.pix);
}
function noc(t) {
const { W, H, zb, pix } = s, takt = STILL ? 0 : Math.floor(t * 2);
for (let i = 0; i < W * H; i++) {
if (zb[i] < -1e8) continue;
const c = pix[i];
pix[i] = rgb(lerp((c & 255) * 0.6, 44, 0.16), lerp(((c >> 8) & 255) * 0.6, 50, 0.16), lerp(((c >> 16) & 255) * 0.6, 96, 0.2));
}
s.ciemnosc([{ sx: W * 0.5, sy: H * 0.6, r: W * 0.7 }], 0.72);
s.swiatlo(W * 0.5, H * 0.66, W * 0.3, [255, 214, 140], 0.3);
for (let i = 0; i < W * H; i++) {
niebo[i] = zb[i] < -1e8 ? 1 : 0;
if (!niebo[i]) continue;
const x = i % W, y = (i / W) | 0, h = hash(x * 1.7, y * 2.3);
if (h > 0.995) pix[i] = hash(x + takt, y) > 0.25 ? rgb(214, 220, 255) : rgb(120, 130, 190);
else if (h > 0.9915) pix[i] = rgb(70, 80, 140);
}
for (let n = 0; n < 5; n++) {
const a = t * (0.35 + hash(n, 1) * 0.3) + hash(n, 2) * 6.283;
const x = Math.round(W * (0.12 + 0.76 * hash(n, 3)) + Math.cos(a) * 6), y = Math.round(H * (0.4 + 0.45 * hash(n, 4)) + Math.sin(a * 1.3) * 4);
if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) continue;
const jas = STILL ? 1 : 0.55 + 0.45 * Math.sin(t * 2.1 + n * 1.7);
const rdzen = n % 2 ? [150, 255, 200] : [255, 226, 150];
for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const j = (y + dy) * W + x + dx, c = pix[j]; pix[j] = rgb(lerp(c & 255, rdzen[0], 0.35 * jas), lerp((c >> 8) & 255, rdzen[1], 0.35 * jas), lerp((c >> 16) & 255, rdzen[2], 0.35 * jas)); }
const c = pix[y * W + x]; pix[y * W + x] = rgb(lerp(c & 255, rdzen[0], jas), lerp((c >> 8) & 255, rdzen[1], jas), lerp((c >> 16) & 255, rdzen[2], jas));
}
}
function zloz() {
const W = s.W, H = s.H, pix = s.pix, tlo = k.tlo;
const ox1 = Math.round(przes.x * 0.5), oy1 = Math.round(przes.y * 0.5), ox2 = Math.round(przes.x), oy2 = Math.round(przes.y);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
const xa = x - ox2, ya = y - oy2;
const o = xa >= 0 && ya >= 0 && xa < W && ya < H ? warstwa[ya * W + xa] : 0;
if (o) { pix[y * W + x] = o; continue; }
const xb = x - ox1, yb = y - oy1;
pix[y * W + x] = xb >= 0 && yb >= 0 && xb < W && yb < H ? swiat[yb * W + xb] : tlo;
if (niebo && ZANIK) {
const sk = xb >= 0 && yb >= 0 && xb < W && yb < H ? niebo[yb * W + xb] : 1;
if (sk) {
const bx = Math.max(8, W * 0.16), by = Math.max(6, H * 0.2);
const q = Math.min(x / bx, (W - 1 - x) / bx, y / by, (H - 1 - y) / by);
if (q < 1 && bayerAt(x, y) > q * q * (3 - 2 * q)) pix[y * W + x] = 0;
}
}
}
s.pokaz();
}
function klatka(t) { rysuj(t); zloz(); return s.pix; }
let id = 0, dziala = false, widoczna = !leniwie, t0 = 0, ostatniSwiat = -1, czasStop = 0;
const teraz = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
function ramka() {
id = 0;
if (!dziala) return;
const t = teraz() - t0 + przewin * def.okres * 0.35;
const takt = Math.floor(t * fps);
if (takt !== ostatniSwiat || stan.zmiana) { rysuj(takt / fps); ostatniSwiat = takt; stan.zmiana = false; }
przes.x = lerp(przes.x, cel.x, 0.15); przes.y = lerp(przes.y, cel.y, 0.15);
zloz();
if (!petla && t > def.okres) { dziala = false; return; }
id = requestAnimationFrame(ramka);
}
function start() {
if (STILL) { klatka(def.okres * 0.86); return; }
if (dziala) return;
dziala = true; t0 = teraz() - czasStop;
if (!id && typeof requestAnimationFrame === 'function') id = requestAnimationFrame(ramka);
}
function stop() { if (dziala) czasStop = teraz() - t0; dziala = false; if (id) cancelAnimationFrame(id); id = 0; }
const sprzatanie = [];
const nasluch = (cel_, ev, fn, o) => { cel_.addEventListener(ev, fn, o); sprzatanie.push(() => cel_.removeEventListener(ev, fn, o)); };
if (canvas && typeof window !== 'undefined') {
canvas.setAttribute('role', 'img');
canvas.setAttribute('aria-label', opcje.etykieta || canvas.getAttribute('aria-label') || def.etykieta(daneCyklu(0)));
canvas.style.imageRendering = 'pixelated';
canvas.style.aspectRatio = `${s.W} / ${s.H}`;
canvas.style.maxWidth = '100%';
canvas.style.display = 'block';
const dopasuj = () => {
const rodzic = canvas.parentElement; if (!rodzic) return;
const cw = rodzic.clientWidth || s.W, dpr = window.devicePixelRatio || 1, fit = cw / s.W, kd = Math.floor(fit * dpr);
const sk = kd >= 1 && kd / dpr >= fit * 0.86 ? kd / dpr : fit;
canvas.style.width = `${Math.round(sk * s.W)}px`;
};
dopasuj();
if (typeof ResizeObserver === 'function' && canvas.parentElement) { const ro = new ResizeObserver(dopasuj); ro.observe(canvas.parentElement); sprzatanie.push(() => ro.disconnect()); }
klatka(def.okres * (STILL ? 0.86 : 0.32));
if (typeof IntersectionObserver === 'function' && leniwie) {
const io = new IntersectionObserver((wpisy) => { for (const w of wpisy) { widoczna = w.isIntersecting; if (widoczna && !document.hidden) start(); else stop(); } }, { rootMargin: '120px' });
io.observe(canvas); sprzatanie.push(() => io.disconnect());
} else start();
nasluch(document, 'visibilitychange', () => { if (document.hidden) stop(); else if (widoczna) start(); });
if (przewijanie && !STILL) nasluch(window, 'scroll', () => {
const r = canvas.getBoundingClientRect(), vh = window.innerHeight || 1;
przewin = clamp((vh - r.top) / (vh + r.height), 0, 1);
}, { passive: true });
if (interakcja) {
const doSceny = (e) => { const r = canvas.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * s.W, y: ((e.clientY - r.top) / r.height) * s.H }; };
let start0 = null, przytrzymanie = 0;
if (def.przeciaganie) canvas.style.touchAction = 'pan-y';
nasluch(canvas, 'pointermove', (e) => {
wskaznik = doSceny(e);
if (start0 && def.przeciaganie) {
const dx = wskaznik.x - start0.x;
if (Math.abs(dx) > 3) { clearTimeout(przytrzymanie); stan.szczegol = null; }
if (typ === 'yesno') stan.karta = clamp(dx, -24, 24); else stan.przeciagnij = clamp(dx / 60, -0.35, 0.35);
stan.zmiana = true;
}
if (STILL) klatka(def.okres * 0.86);
});
nasluch(canvas, 'pointerleave', () => { wskaznik = null; stan.szczegol = null; });
nasluch(canvas, 'pointerdown', (e) => {
start0 = doSceny(e);
clearTimeout(przytrzymanie);
przytrzymanie = setTimeout(() => { stan.szczegol = start0; stan.zmiana = true; if (STILL) klatka(def.okres * 0.86); }, 450);
});
const pusc = () => {
clearTimeout(przytrzymanie);
if (start0 && stan.przeciagnij != null && Math.abs(stan.przeciagnij) < 0.04 && opcje.wibracja && navigator.vibrate) navigator.vibrate(12);
start0 = null; stan.przeciagnij = null; stan.karta = null; stan.szczegol = null; stan.zmiana = true;
};
nasluch(canvas, 'pointerup', pusc); nasluch(canvas, 'pointercancel', pusc);
}
}
let ruchWlaczony = false;
function naOrientacje(e) {
if (STILL || e.gamma == null) return;
cel.x = clamp(e.gamma / 12, -3, 3); cel.y = clamp((e.beta - 40) / 14, -2, 2);
}
async function wlaczRuchTelefonu() {
if (ruchWlaczony || STILL || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return false;
try {
if (typeof DeviceOrientationEvent.requestPermission === 'function') {
const zgoda = await DeviceOrientationEvent.requestPermission();
if (zgoda !== 'granted') return false;
}
} catch { return false; }
nasluch(window, 'deviceorientation', naOrientacje);
ruchWlaczony = true;
return true;
}
if (canvas && typeof window !== 'undefined' && !STILL && 'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
if (typeof DeviceOrientationEvent.requestPermission === 'function') {
if (opcje.przyciskRuchu === true && canvas.parentElement) {
const b = document.createElement('button');
b.type = 'button'; b.className = 'scena-ruch'; b.textContent = opcje.przyciskTekst || canvas.dataset.przycisk || 'Porusz telefonem';
b.style.minHeight = '44px';
const rodzic = canvas.parentElement, sam = rodzic && rodzic.children.length === 1 && rodzic !== document.body;
(sam ? rodzic : canvas).insertAdjacentElement('afterend', b);
nasluch(b, 'click', async () => { if (await wlaczRuchTelefonu()) b.remove(); });
sprzatanie.push(() => b.remove());
}
} else wlaczRuchTelefonu();
}
function zniszcz() { stop(); sprzatanie.forEach((f) => f()); }
return { start, stop, klatka, wlaczRuchTelefonu, zniszcz, def, s, stan };
}
function uruchomWszystkie(korzen = typeof document !== 'undefined' ? document : null) {
if (!korzen) return [];
const wynik = [];
korzen.querySelectorAll('canvas[data-scena]').forEach((c) => {
if (c.__scena) return;
let dane = {};
if (c.dataset.dane) { try { dane = JSON.parse(c.dataset.dane); } catch { dane = {}; } }
c.__scena = scena(c, { typ: c.dataset.scena, paleta: paletaZElementu(c), dane, noc: c.dataset.noc === 'tak', zanik: c.dataset.zanik === 'tak', etykieta: c.getAttribute('aria-label') || undefined, przewijanie: c.dataset.przewijanie === 'tak', wibracja: c.dataset.wibracja === 'tak' });
wynik.push(c.__scena);
});
return wynik;
}
return Object.assign(__e, { "SCENY": SCENY, "UMOWY": UMOWY, "paletaZElementu": paletaZElementu, "scena": scena, "uruchomWszystkie": uruchomWszystkie });
})();
__m["lib/sceny/ikony.js"] = (() => {
const __e = {};
const IKONY = {
dokument: ['..##########....', '..#........##...', '..#........#.#..', '..#........####.', '..#...........#.', '..#.######....#.', '..#...........#.', '..#.########..#.', '..#...........#.', '..#.#######...#.', '..#...........#.', '..#.########..#.', '..#...........#.', '..#...........#.', '..############..', '................'],
telefon: ['....########....', '...#........#...', '...#.######.#...', '...#.#....#.#...', '...#.#....#.#...', '...#.#....#.#...', '...#.#....#.#...', '...#.#....#.#...', '...#.#....#.#...', '...#.#....#.#...', '...#.######.#...', '...#........#...', '...#...##...#...', '...#........#...', '....########....', '................'],
kalendarz: ['....#....#......', '.############...', '.#..#....#..#...', '.############...', '.#..........#...', '.#.##.##.##.#...', '.#..........#...', '.#.##.##.##.#...', '.#..........#...', '.#.##.##....#...', '.#..........#...', '.############...', '................', '................', '................', '................'].map((w) => w.padEnd(16, '.')),
waga: ['.......##.......', '.......##.......', '.##############.', '.#.....##.....#.', '.#.....##.....#.', '#.#....##....#.#', '#.#....##....#.#', '###....##....###', '.......##.......', '.......##.......', '.......##.......', '.......##.......', '.....######.....', '....########....', '................', '................'],
czat: ['................', '.############...', '#............#..', '#.##########.#..', '#............#..', '#.#######....#..', '#............#..', '.############...', '...##...........', '...#............', '..#.............', '................', '................', '................', '................', '................'],
wykres: ['................', '.............##.', '.............##.', '.........##..##.', '.........##..##.', '.....##..##..##.', '.....##..##..##.', '.##..##..##..##.', '.##..##..##..##.', '.##..##..##..##.', '################', '................', '................', '................', '................', '................'],
klodka: ['.....######.....', '....#......#....', '...#........#...', '...#........#...', '...#........#...', '..############..', '..#..........#..', '..#....##....#..', '..#....##....#..', '..#.....#....#..', '..#..........#..', '..############..', '................', '................', '................', '................'],
strzalka: ['................', '................', '.........#......', '.........##.....', '.........###....', '.############...', '.#############..', '.############...', '.........###....', '.........##.....', '.........#......', '................', '................', '................', '................', '................'],
gwiazdka: ['.......#........', '.......#........', '......###.......', '......###.......', '##############..', '.############...', '...########.....', '...#########....', '..#####.#####...', '..###.....###...', '.##.........##..', '................', '................', '................', '................', '................'],
klucz: ['................', '..####..........', '.#....#.........', '#......#........', '#......#########', '#......#....#.#.', '.#....#.....#.#.', '..####..........', '................', '................', '................', '................', '................', '................', '................', '................'],
auto: ['................', '................', '....#######.....', '...#.......#....', '..#.........#...', '.##############.', '#..............#', '#..............#', '################', '.###........###.', '.###........###.', '................', '................', '................', '................', '................'],
dom: ['.......##.......', '......####......', '.....##..##.....', '....##....##....', '...##......##...', '..##........##..', '.##############.', '..#..........#..', '..#.##...###.#..', '..#.##...#.#.#..', '..#......#.#.#..', '..############..', '................', '................', '................', '................'],
};
function prostokaty(wiersze, znakDoKoloru) {
const r = [];
wiersze.forEach((wiersz, y) => {
let x = 0;
while (x < wiersz.length) {
const ch = wiersz[x];
if (!znakDoKoloru(ch)) { x++; continue; }
let x1 = x; while (x1 < wiersz.length && wiersz[x1] === ch) x1++;
r.push(`<rect x="${x}" y="${y}" width="${x1 - x}" height="1"${znakDoKoloru(ch) === true ? '' : ` fill="${znakDoKoloru(ch)}"`}/>`);
x = x1;
}
});
return r.join('');
}
function ikona(nazwa, { rozmiar = 16, tytul = '' } = {}) {
const w = IKONY[nazwa];
if (!w) throw new Error(`nieznana ikona: ${nazwa}`);
const opis = tytul ? `role="img" aria-label="${tytul.replace(/"/g, '&quot;')}"` : 'aria-hidden="true" focusable="false"';
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${rozmiar}" height="${rozmiar}" shape-rendering="crispEdges" fill="currentColor" ${opis}>${prostokaty(w, (c) => c === '#')}</svg>`;
}
function znak(siatka, kolory, { rozmiar = 32, tytul = '' } = {}) {
const w = siatka[0].length, h = siatka.length;
const opis = tytul ? `role="img" aria-label="${tytul.replace(/"/g, '&quot;')}"` : 'aria-hidden="true" focusable="false"';
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(rozmiar * w / Math.max(w, h))}" height="${Math.round(rozmiar * h / Math.max(w, h))}" shape-rendering="crispEdges" ${opis}>${prostokaty(siatka, (c) => kolory[c] || false)}</svg>`;
}
return Object.assign(__e, { "IKONY": IKONY, "ikona": ikona, "znak": znak });
})();
__m["lib/sceny/wejscie.js"] = (() => {
const __e = {};
const { scena, uruchomWszystkie, paletaZElementu, SCENY, UMOWY } = __m["lib/sceny/sceny.js"];
const { ikona, znak, IKONY } = __m["lib/sceny/ikony.js"];
const WERSJA = '1.0.0';
const skrypt = typeof document !== 'undefined' ? document.currentScript : null;
if (typeof document !== 'undefined' && !(skrypt && skrypt.dataset && skrypt.dataset.auto === 'nie')) {
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => uruchomWszystkie());
else uruchomWszystkie();
}
return Object.assign(__e, { "scena": scena, "uruchomWszystkie": uruchomWszystkie, "paletaZElementu": paletaZElementu, "SCENY": SCENY, "UMOWY": UMOWY, "ikona": ikona, "znak": znak, "IKONY": IKONY, "WERSJA": WERSJA });
})();
globalThis["PikseloweSceny"] = __m["lib/sceny/wejscie.js"];
})();
