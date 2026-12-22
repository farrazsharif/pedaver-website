// 3D field for the Crop Yield Calculator, ported from the author's approved prototype (field3d.js in
// crop-calculator-handoff.zip, 2026-12-21). three.js is pinned at 0.128.0: the colours and lighting were tuned on it.
// Part 1: a 3D plant for each crop, and the two views that use it.
// Part 2: the engine that draws a view, moves the camera and handles the drag handles.
// A view's build() returns {box, lines, tags, note}. Each line carries a drag handle that writes straight into the
// calculator box of the same id (through api.set, in base units). Plain DOM is used for the labels and handles so
// they stay sharp, touchable and keyboard friendly; React only owns the elements passed in.
/* eslint-disable @typescript-eslint/no-explicit-any -- the scene kit is ported as is from the prototype */

import type * as THREE from "three";
import { bedsAcross, bedsText, type CropPreset, type FieldId } from "@/lib/content/yieldCalculator";

type T3 = typeof THREE;
type V3 = [number, number, number];

export type EngineApi = {
  /** Last valid value of every box, in base units (feet, inches, acres, grams...). */
  good: Record<string, number>;
  crop: CropPreset;
  acres: boolean;
  /** The count box is empty: the close-up shows an example. */
  blank: boolean;
  /** Plan by plant spacing: plants stand in rows at this distance (inches). */
  plan?: { rows: number; gap: number; plants: number };
  /** A base value in the unit chosen beside its box, short form. */
  show: (id: FieldId, n: number) => string;
  /** One drag or arrow-key step, in base units, for the unit chosen (0 = use the line's own). */
  step: (id: FieldId) => number;
  /** A handle moved: write this base value into the box. */
  set: (id: FieldId, n: number) => void;
  /** Caption under the picture. */
  note: (t: string) => void;
};

export type ViewId = "field" | "bed";
export type Engine = {
  show: (v: ViewId | null) => void;
  changed: () => void;
  cropChanged: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  dispose: () => void;
};

const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const fmt = (n: number) => (+(+n).toFixed(2)).toLocaleString("en-US");

export function createEngine(
  T: T3,
  els: { stage: HTMLElement; dims: SVGSVGElement; over: HTMLElement },
  getApi: () => EngineApi,
): Engine | null {
  const { stage, dims, over } = els;
  // the engine owns its canvas: made here, removed on dispose, so mounting twice never leaves two pictures
  stage.querySelectorAll("canvas.yc-gl").forEach((c) => c.remove());
  const canvas = document.createElement("canvas");
  canvas.className = "yc-gl absolute inset-0 block h-full w-full";
  stage.prepend(canvas);
  const API = () => getApi();

  // ================= Part 1: the crops =================
  // A small modelling kit. Every plant is built in inches, with its colours baked in.
  const hex = (c: number) => [(c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];
  class Kit {
    p: number[] = []; c: number[] = [];
    tri(a: number[], b: number[], c: number[], k: number) { this.p.push(...a, ...b, ...c); const h = hex(k); this.c.push(...h, ...h, ...h); }
    quad(a: number[], b: number[], c: number[], d: number[], k: number) { this.tri(a, b, c, k); this.tri(a, c, d, k); }
    tube(a: number[], b: number[], r0: number, r1: number, k: number, n = 4) {
      for (let i = 0; i < n; i++) {
        const t = (i / n) * 6.283, u = ((i + 1) / n) * 6.283;
        const P = (q: number[], r: number, w: number) => [q[0] + Math.cos(w) * r, q[1], q[2] + Math.sin(w) * r];
        this.quad(P(a, r0, t), P(a, r0, u), P(b, r1, u), P(b, r1, t), k);
      }
      return this;
    }
    leaf(o: number[], ang: number, len: number, w: number, up: number, drop: number, k: number) {
      const x = Math.cos(ang), z = Math.sin(ang);
      const m = [o[0] + x * len * 0.45, o[1] + up, o[2] + z * len * 0.45], t = [o[0] + x * len, o[1] + up - drop, o[2] + z * len];
      const s = (q: number[], v: number) => [q[0] - z * v, q[1], q[2] + x * v];
      this.quad(s(o, -w * 0.3), s(o, w * 0.3), s(m, w * 0.5), s(m, -w * 0.5), k); this.tri(s(m, -w * 0.5), s(m, w * 0.5), t, k);
      return this;
    }
    ball(o: number[], q: number[], k: number, n = 6, m = 4) {
      const P = (i: number, j: number) => { const a = (i / n) * 6.283, b = (j / m) * 3.1416; return [o[0] + Math.cos(a) * Math.sin(b) * q[0], o[1] + Math.cos(b) * q[1], o[2] + Math.sin(a) * Math.sin(b) * q[2]]; };
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        if (j) this.tri(a, b, c, k);
        if (j < m - 1 || !j) this.tri(a, c, d, k);
      }
      return this;
    }
    bush(h: number, rad: number, n: number, len: number, w: number, ks: number[], low = 0.15) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, t = (i + 0.5) / n, y = h * (low + (1 - low) * t), q = rad * Math.sin(Math.PI * (0.25 + 0.65 * t)) * 0.75 * rnd(i + 3);
        this.leaf([Math.cos(a) * q, y - len * 0.25, Math.sin(a) * q], a + rnd(i) * 0.8, len * (0.75 + rnd(i + 5) * 0.5), w, len * 0.28, len * 0.3, ks[i % ks.length]);
      }
      return this;
    }
    geo() {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(this.c, 3));
      g.computeVertexNormals();
      return g;
    }
  }
  const K = () => new Kit();
  const ring = (n: number, f: (i: number, a: number) => void) => { for (let i = 0; i < n; i++) f(i, (i / n) * 6.283); };
  const cereal = (h: number, stem: number, leaf: number, n = 3) => { const k = K().tube([0, 0, 0], [0, h, 0], 0.3, 0.2, stem, 3); ring(n, (i, a) => k.leaf([0, h * (0.22 + i * 0.2), 0], a + i, 8.5, 0.85, 3.6, 2.4, leaf)); return k; };
  const branchy = (h: number, n: number, col: number, spread: number) => { const k = K().tube([0, 0, 0], [0, h * 0.95, 0], 0.5, 0.2, col, 4); ring(n, (i, a) => k.tube([0, h * (0.25 + (0.4 * i) / n), 0], [Math.cos(a) * spread, h * (0.62 + 0.36 * rnd(i + 2)), Math.sin(a) * spread], 0.28, 0.12, col, 3)); return k; };

  // h height, plant() body, unit() the thing that is counted, at: where units sit.
  // at 'top' one unit on every plant · 'side' one on the stem · 'self' the plant is the unit
  // at 'many' pp units spread over each plant, between lo and hi of its height, within radius r.
  // out: tint for plants outside the sample; field: [row colour, tuft colours] for the whole-field view.
  type PlantDef = { h: number; out: number; plant: () => Kit; unit?: () => Kit; at: "top" | "side" | "self" | "many"; y?: number; pp?: number; lo?: number; hi?: number; r?: number; shell?: boolean; face?: boolean; field: [number, number[]] };
  const OUT = 0x8f9f88, GREEN = 0x7fd9a8;
  const PLANTS: Record<string, PlantDef> = {
    wheat: { h: 32, out: GREEN, plant: () => cereal(32, 0xc9a13c, 0xc4a648), unit() { const k = K().ball([0, 2.4, 0], [0.85, 2.9, 0.85], 0xf0ca62, 5, 4); ring(6, (i, a) => k.leaf([Math.cos(a) * 0.4, 2.6, Math.sin(a) * 0.4], a, 2.2, 0.22, 6, -1.5, 0xf6dc8c)); return k; }, at: "top", field: [0x4c7a35, [0x6f9c43, 0x86ad4e, 0x9cba58, 0xb7c165, 0xcdbf66]] },
    rice: { h: 30, out: GREEN, plant: () => cereal(30, 0xb7a944, 0xb9b04c, 4), unit() { const k = K(); for (let j = 0; j < 3; j++) { const a = j * 0.5 - 0.5; for (let i = 0; i < 6; i++) { const t = i / 5; k.ball([Math.cos(a) * (t * 6), 1 + Math.sin(t * 2.2) * 3.4 - t * 3.6, Math.sin(a) * (t * 6)], [0.62, 0.8, 0.62], i % 2 ? 0xf0cf5c : 0xe2b944, 4, 3); } } return k; }, at: "top", field: [0x5a8a35, [0x7fa83f, 0x98b548, 0xb9bb52, 0xd2c25a, 0xc9b04c]] },
    barley: { h: 28, out: 0xa6d9a0, plant: () => cereal(28, 0xd6b867, 0xcdb768), unit() { const k = K().ball([0, 2, 0], [0.75, 2.5, 0.55], 0xf3dc92, 5, 4); ring(8, (i, a) => k.leaf([0, 2.6, 0], a, 2.2, 0.2, 9.5, -3.5, 0xf7e8b0)); return k; }, at: "top", field: [0x8a8f45, [0xa9ab55, 0xc4b565, 0xd8c67a, 0xe3d08a, 0xb7b35c]] },
    maize: { h: 84, out: OUT, plant() { const k = K().tube([0, 0, 0], [0, 78, 0], 0.95, 0.5, 0x7fa04a, 6); for (let i = 0; i < 10; i++) k.leaf([0, 12 + i * 6.4, 0], i * 3.14 + i * 0.22, 27 - i * 0.9, 3.4, 9, 11, [0x4f8f35, 0x5f9f3f, 0x6fae48][i % 3]); ring(7, (i, a) => k.leaf([0, 77, 0], a, 5, 0.5, 8, 1, 0xd9b86a)); return k; }, unit() { const k = K().ball([2.6, 3, 0], [1.5, 5.2, 1.5], 0xffd23e, 7, 6); ring(3, (i, a) => k.leaf([2.4, -2.4, 0], a + 0.5, 3, 2.6, 6, -1, 0x9fbf5a)); ring(4, (i, a) => k.leaf([2.6, 7.6, 0], a, 1.6, 0.4, 2, 0.6, 0x8a4a22)); return k; }, at: "side", y: 36, field: [0x3f7a2c, [0x4f8f35, 0x5f9f3f, 0x78ad4a, 0xd9b86a, 0x8fb755]] },
    sorghum: { h: 66, out: OUT, plant() { const k = K().tube([0, 0, 0], [0, 60, 0], 0.8, 0.45, 0x9aa552, 5); for (let i = 0; i < 8; i++) k.leaf([0, 8 + i * 6, 0], i * 3.14 + i * 0.25, 22, 2.8, 7, 9, [0x5b9440, 0x6ea34a][i % 2]); return k; }, unit() { const k = K().ball([0, 4, 0], [2.3, 5.4, 2.3], 0xb5532a, 7, 5); for (let i = 0; i < 14; i++) { const a = i * 2.4, t = i / 13; k.ball([Math.cos(a) * 2, t * 8, Math.sin(a) * 2], [0.8, 0.9, 0.8], i % 2 ? 0xd87a45 : 0xc6643a, 4, 3); } return k; }, at: "top", field: [0x5c7c33, [0x7a9440, 0xb5633a, 0xc97a48, 0x8fa04a, 0xa5522f]] },
    millet: { h: 70, out: OUT, plant() { const k = K().tube([0, 0, 0], [0, 64, 0], 0.65, 0.4, 0xa3ad5a, 5); for (let i = 0; i < 8; i++) k.leaf([0, 8 + i * 6.4, 0], i * 3.14 + i * 0.3, 20, 2.1, 8, 8, [0x689a45, 0x7cab50][i % 2]); return k; }, unit() { const k = K().ball([0, 6, 0], [1.35, 7.6, 1.35], 0xcfa765, 7, 7); for (let i = 0; i < 26; i++) { const a = i * 2.4; k.ball([Math.cos(a) * 1.25, i * 0.48, Math.sin(a) * 1.25], [0.42, 0.42, 0.42], 0xe3c388, 4, 3); } return k; }, at: "top", field: [0x6d8238, [0x8a9c46, 0xc3a163, 0xd6b679, 0x9dab52, 0xb4925a]] },
    mustard: { h: 46, out: 0xb4bfa2, plant() { const k = branchy(44, 7, 0x9fb04a, 9); ring(9, (i, a) => k.leaf([0, 5 + i * 2.4, 0], a * 2.3, 8, 2.2, 2, 2.4, 0x7fa347)); ring(7, (i, a) => { const x = Math.cos(a) * 9, z = Math.sin(a) * 9, y = 44 * (0.62 + 0.36 * rnd(i + 2)); k.ball([x, y + 1, z], [1.5, 1.2, 1.5], 0xffdf2e, 5, 3); }); return k; }, unit: () => K().leaf([0, 0, 0], 0, 2.4, 0.42, 1.7, -1, 0xc9c75a).leaf([0, 0.1, 0], 0.5, 2.2, 0.4, 1.6, -1, 0xb2bd52), at: "many", pp: 150, lo: 0.35, hi: 0.93, r: 9, field: [0x8a9a35, [0xb5b53c, 0xf0d43a, 0xffe14d, 0xa3ad45, 0xe3c52e]] },
    sesame: { h: 46, out: OUT, plant() { const k = K().tube([0, 0, 0], [0, 46, 0], 0.55, 0.3, 0x9ab05a, 5); for (let i = 0; i < 14; i++) k.leaf([0, 6 + i * 2.8, 0], i * 1.9, 8 - i * 0.3, 1.7, 2, 3, [0x5f9a44, 0x72aa50][i % 2]); ring(4, (i, a) => k.ball([Math.cos(a) * 1.3, 43, Math.sin(a) * 1.3], [0.9, 1.2, 0.9], 0xf6dbe8, 5, 3)); return k; }, unit: () => K().ball([0, 0.6, 0], [0.48, 1.25, 0.48], 0xd9d58a, 5, 3), at: "many", pp: 48, lo: 0.22, hi: 0.88, r: 1.3, shell: true, field: [0x5a8239, [0x7ba04a, 0x8fb058, 0xc9cf96, 0xe8dcd2, 0x6d9445]] },
    linseed: { h: 28, out: 0xb4c0ae, plant() { const k = K(); ring(5, (i, a) => { const x = Math.cos(a) * 3.4, z = Math.sin(a) * 3.4; k.tube([x * 0.2, 0, z * 0.2], [x, 26, z], 0.2, 0.1, 0x9db565, 3); for (let j = 0; j < 5; j++) k.leaf([x * (0.3 + j * 0.14), 5 + j * 4, z * (0.3 + j * 0.14)], a + j * 2, 2.8, 0.4, 1.4, 0.4, 0x7fae5a); k.ball([x, 27.2, z], [1.35, 0.7, 1.35], 0x7fa2ff, 5, 3); }); return k; }, unit: () => K().ball([0, 0, 0], [0.52, 0.58, 0.52], 0xe0b660, 5, 3), at: "many", pp: 44, lo: 0.62, hi: 0.97, r: 4.6, field: [0x6d8f4a, [0x88a85a, 0x7f9ff0, 0xa3b8f7, 0xc6b069, 0x9cb566]] },
    sunflower: { h: 62, out: OUT, plant() { const k = K().tube([0, 0, 0], [0, 58, 0], 1, 0.7, 0x86a84e, 6); for (let i = 0; i < 9; i++) k.leaf([0, 9 + i * 5, 0], i * 2.4, 14, 8, 3, 6, [0x4f8f3c, 0x5f9e46][i % 2]); return k.tube([0, 57, 0], [0, 60, 2.4], 0.7, 0.6, 0x86a84e, 5); }, unit() { const k = K(), P = (r: number, a: number, o: number) => [Math.cos(a) * r, 1.5 + Math.sin(a) * r * 0.86 - o * 0.4, 2.6 + Math.sin(a) * r * 0.4 + o]; ring(14, (i, a) => { const b = a + 0.449; k.tri([0, 1.4, 3], P(4.6, a, 0.2), P(4.6, b, 0.2), 0x5a3517); k.tri(P(4.3, a - 0.1, 0), P(4.3, b + 0.1, 0), P(8.6, (a + b) / 2, -0.2), i % 2 ? 0xffc21f : 0xffd23f); k.tri(P(4.3, a + 0.1, -0.3), P(4.3, b + 0.3, -0.3), P(8, b, -0.6), 0xf2a916); }); return k; }, at: "top", face: true, field: [0x4c7c30, [0x5f9440, 0xffc928, 0xffd84a, 0x76a54a, 0xe8a81c]] },
    moong: { h: 20, out: OUT, plant: () => branchy(17, 5, 0x86a350, 5).bush(20, 8, 26, 5.2, 4.2, [0x4c8f38, 0x5ea045, 0x6fae50]), unit: () => K().leaf([0, 0, 0], 0, 3.4, 0.5, -0.4, 1.6, 0x8a7434).leaf([0, 0.1, 0], 0.12, 3.2, 0.45, -0.3, 1.6, 0xa58c42), at: "many", pp: 24, lo: 0.45, hi: 1.02, r: 7.5, field: [0x3f7f2f, [0x4f9139, 0x63a347, 0x76b153, 0x9a8c44, 0x589a3e]] },
    chickpea: { h: 18, out: OUT, plant: () => branchy(16, 6, 0x93a864, 6).bush(18, 8, 52, 3.2, 1.7, [0x6fa050, 0x82b05e, 0x5e9246]), unit: () => K().ball([0, 0, 0], [0.75, 0.95, 0.6], 0xdbe59a, 5, 4), at: "many", pp: 46, lo: 0.3, hi: 1, r: 7.6, field: [0x5f8c42, [0x76a352, 0x8cb463, 0xa9c67c, 0x679a4a, 0xc6d392]] },
    cotton: { h: 40, out: OUT, plant: () => branchy(38, 8, 0x7a5a36, 10).bush(36, 10, 30, 6.6, 5.8, [0x4b8038, 0x5b9044, 0x6b7f3a]), unit() { const k = K(); [[0.9, 0, 0], [-0.6, 0.2, 0.8], [-0.4, -0.1, -0.8], [0, 0.9, 0]].forEach((q) => k.ball(q, [1.15, 1.05, 1.15], 0xffffff, 6, 4)); ring(4, (i, a) => k.leaf([0, -1, 0], a, 2, 1.1, 0.2, 0.3, 0x7b5630)); return k; }, at: "many", pp: 15, lo: 0.4, hi: 1.02, r: 10.5, field: [0x4a7535, [0x5b8840, 0xffffff, 0x6d9549, 0xf3f1e6, 0x4f7c39]] },
    potato: { h: 18, out: OUT, plant() { const k = branchy(15, 5, 0x7ba04c, 5).bush(18, 9, 40, 5.4, 3.6, [0x3f8a35, 0x50993f, 0x63a84c]); ring(3, (i, a) => k.ball([Math.cos(a) * 4, 18.5, Math.sin(a) * 4], [1, 0.7, 1], 0xf3ecf7, 5, 3)); return k; }, unit() { const k = K(); ring(6, (i, a) => k.ball([Math.cos(a) * (6 + (i % 2) * 2.4), 0.5 + (i % 3) * 0.5, Math.sin(a) * (6 + (i % 2) * 2.4)], [1.9, 1.35, 1.5], i % 2 ? 0xe2bd7c : 0xd2a864, 7, 5)); return k; }, at: "self", field: [0x3a7a30, [0x458a38, 0x559a44, 0x68a850, 0x3f8234, 0x7ab35c]] },
    sugarcane: { h: 100, out: OUT, plant() { const k = K(); for (let i = 0; i < 10; i++) { const c = [0xa8a044, 0xb5a94a][i % 2]; k.tube([0, i * 7.4, 0], [0, i * 7.4 + 7, 0], 1.05, 1, c, 7); k.tube([0, i * 7.4 + 7, 0], [0, i * 7.4 + 7.4, 0], 1.25, 1.25, 0x7a5b3a, 7); } for (let i = 0; i < 9; i++) k.leaf([0, 68 + i * 2.6, 0], i * 2.4, 30, 2.4, 20, 16, [0x4f9a3c, 0x64aa48, 0x79b855][i % 3]); return k; }, at: "self", field: [0x4a8a34, [0x5a9a3e, 0x72ab4a, 0x8bbb58, 0xa7ab50, 0x64a344]] },
    onion: { h: 18, out: OUT, plant() { const k = K(); ring(6, (i, a) => k.leaf([0, 2.4, 0], a, 5, 0.9, 15 - (i % 3) * 2, 1.5, [0x5a9a4a, 0x6daa58, 0x4d8c40][i % 3])); return k; }, unit: () => K().ball([0, 1.2, 0], [1.75, 1.7, 1.75], 0xc26a93, 9, 6).tube([0, 2.5, 0], [0, 4, 0], 0.7, 0.4, 0xe8cfae, 6), at: "self", field: [0x5a8f48, [0x6aa055, 0x7fb066, 0x94bf78, 0x5b9549, 0xa3b98a]] },
    "fruit-veg": { h: 27, out: OUT, plant: () => branchy(25, 6, 0x7ba04c, 7).bush(27, 9.5, 44, 5.6, 3.4, [0x3f8a35, 0x50993f, 0x63a84c]), unit() { const k = K(); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 5 + i * 2.1; k.ball([Math.cos(a) * 8.4, y, Math.sin(a) * 8.4], [1.55, 1.4, 1.55], i % 4 === 3 ? 0xf2a33a : 0xe5432d, 8, 6); } return k; }, at: "self", field: [0x3f7d33, [0x4a8c3b, 0x5c9c47, 0xe25a3c, 0x6daa52, 0x458537]] },
    "custom-grains": { h: 30, out: 0xa6d9a0, plant: () => cereal(30, 0xbfa352, 0xb7ac58), unit: () => K().ball([0, 2.4, 0], [1.1, 3, 1.1], 0xe8c574, 6, 5), at: "top", field: [0x5c8a3c, [0x78a148, 0x94b355, 0xb3bd62, 0xcdbb68, 0x86a94e]] },
    "custom-weight": { h: 18, out: OUT, plant: () => K().bush(17, 9, 34, 8, 5, [0x57a044, 0x6bb052, 0x80bf62], 0.05), at: "self", field: [0x3f7f35, [0x4f9040, 0x63a24e, 0x7ab45f, 0x8fc270, 0x589945]] },
  };
  // plant geometries, made once per crop and kept until the page is left
  const plantGeo = new Map<string, any>();
  const geoOf = (key: string, part: "plant" | "unit") => {
    const id = key + ":" + part;
    if (!plantGeo.has(id)) plantGeo.set(id, PLANTS[key][part]!().geo());
    return plantGeo.get(id);
  };

  type Line = { id: FieldId; a: V3; b: V3; axis: V3; text: string; min: number; max: number; step: number; name: string; lab?: "left" | "right"; val?: (p: number) => number };
  type Info = { box: number[]; fog: number; lines: Line[]; tags: { p: V3; text: string }[]; note: string };
  type View = { id: ViewId; az: number; el: number; low?: number; build: (k: any, v: Record<string, number>, crop: CropPreset) => Info };

  const FIELD: View = { id: "field", az: -0.42, el: 0.76,
    build(k, v, crop) {
      const api = API();
      const M = PLANTS[crop.key], hf = Math.min(3, Math.max(1.6, M.h / 12)), low = 0.9; // tall crops are drawn shorter here, or they would hide the furrows
      const L = v.len, W = v.wid, big = Math.max(L, W), bed = v.bed / 12, raw = (v.bed + v.fur) / 12;
      const real = bedsAcross(W, v.bed, v.fur), n = Math.min(real, 500), pitch = W / n, bw = (pitch * bed) / raw;
      k.box("grass", 0x6f8748, W / 2, -0.6, L / 2, big * 40, 1, big * 40, { recv: 1 });
      const near = k.inst("near", k.geo.cube, 48); let q0 = 0;
      for (let i = -3; i <= 3; i++) for (let j = -5; j <= 1; j++) {
        if ((!i && j >= 0) || (!i && j === -1)) continue; q0++;
        near.put(W / 2 + i * big * 1.28, -0.3, L / 2 + j * big * 1.22 - (j < 0 ? big * 0.25 : 0), big * 1.2, 0.8, big * 1.14, 0, [0x7f9a4e, 0x8f9f55, 0xa79a5a, 0x6b8a45, 0x93804f][Math.floor(rnd(q0 * 3) * 5)]);
      }
      near.done();
      k.box("soil", 0xa87a52, W / 2, 0, L / 2, W, 0.5, L, { recv: 1 });
      const e = Math.max(1.6, big * 0.009);
      [[W / 2, -e / 2, W + 2 * e, e], [W / 2, L + e / 2, W + 2 * e, e], [-e / 2, L / 2, e, L], [W + e / 2, L / 2, e, L]].forEach((b, i) => k.box("bund" + i, 0xa57c55, b[0], 0.35, b[1], b[2], 1.5, b[3], { recv: 1 }));
      const beds = k.inst("beds", k.geo.cube, 500), tuft = k.inst("tuft", k.geo.tuft, 14000), [row, pal] = M.field;
      for (let i = 0; i < n; i++) beds.put(pitch * (i + 0.5), low / 2 + 0.2, L / 2, bw, low, L * 0.985, 0, 0xa87a52);
      // brown bed sides with a thin green top, so one bed reads as one green strip between brown furrows
      const caps = k.inst("caps", k.geo.cube, 500);
      for (let i = 0; i < n; i++) caps.put(pitch * (i + 0.5), low + 0.24, L / 2, bw * 0.97, 0.1, L * 0.98, 0, row);
      caps.done();
      const sp = Math.max(1.5, Math.sqrt((n * bw * L) / 12500)), across = Math.max(1, Math.round(bw / sp)), along = Math.max(1, Math.floor((L * 0.98) / sp)), gx = bw / across;
      let c = 0;
      for (let i = 0; i < n; i++) for (let a = 0; a < across; a++) for (let j = 0; j < along; j++) {
        if (c >= 14000) break;
        const r = rnd(c), q = rnd(c + 0.5), z = L * 0.01 + (j + 0.5 + (r - 0.5) * 0.7) * ((L * 0.98) / along);
        tuft.put(pitch * i + (pitch - bw) / 2 + bw * 0.12 + gx * 0.76 * (a + 0.5 + (q - 0.5) * 0.3), low + 0.2, z, gx * 0.6, (hf - low) * (0.75 + r * 0.45), gx * 0.6, q * 6, pal[Math.floor(rnd(c * 1.7) * 5)]);
        c++;
      }
      beds.done(); tuft.done();
      const tr = k.inst("trunk", k.geo.trunk, 8), cr = k.inst("crown", k.geo.blob, 24);
      for (let i = 0; i < 7; i++) {
        const x = W * (-0.12 + i * 0.205) + rnd(i) * 14, z = -22 - rnd(i + 9) * 26, h = 24 + rnd(i + 3) * 16;
        tr.put(x, 0, z, 1.4, h * 0.6, 1.4, 0, 0x6b4a30);
        for (let j = 0; j < 3; j++) cr.put(x + (j - 1) * h * 0.2, h * (0.66 + (j === 1 ? 0.16 : 0)), z + rnd(i + j) * 4, h * 0.27, h * 0.25, h * 0.27, j, [0x3f6b34, 0x568243, 0x4a7639][j]);
      }
      tr.done(); cr.done();
      const o = e + big * 0.045;
      const wide = { a: [0, 1, L + o] as V3, b: [W, 1, L + o] as V3, axis: [1, 0, 0] as V3 };
      return {
        box: [-o, 0, 0, W + o * 0.3, hf + 2, L + o], fog: big,
        lines: api.acres
          ? [{ id: "acr", ...wide, text: `Area ${api.show("acr", v.acr)}${v.fur > 0 ? ` · about ${bedsText(real)}` : ""}`, min: 0.1, max: 200, step: 0.05, val: (p: number) => (p * p * 0.9) / 43560, name: "Field area, acres" }]
          : [
              { id: "len", a: [-o, 1, 0], b: [-o, 1, L], text: `Length ${api.show("len", L)}`, min: 10, max: 3000, step: 1, axis: [0, 0, 1], name: "Field length, feet" },
              { id: "wid", ...wide, text: `Width ${api.show("wid", W)}${v.fur > 0 ? ` · ${bedsText(real)}` : ""}`, min: 10, max: 3000, step: 1, name: "Field width, feet" },
            ],
        tags: [], // the bed count sits on the width or area label
        note: `${v.fur > 0 ? `${api.acres ? "About " : ""}${bedsText(real)} ${real === 1 ? "fits" : "fit"} in this field. ` : ""}Drag a round handle to resize the field, or drag anywhere else to turn it.`,
      };
    } };

  const CLOSE: View = { id: "bed", low: 4, az: -0.52, el: 0.46,
    build(k, v, crop) {
      const api = API();
      const M = PLANTS[crop.key], m = 12, b = v.bed, f = v.fur, s = v.sam, z0 = 16, L = Math.max(76, z0 + s + 20), X = 2 * m + 2 * b + f, H = 8, G = crop.mode === "grains";
      k.box("grass", 0xb09f72, X / 2, -8.5, L / 2, 6000, 1, 6000, { recv: 1 });
      k.box("soil", 0x74502f, X / 2, -4, L / 2, X, 8, L, { recv: 1 });
      const sl = Math.min(4, f / 2), x1 = m, x2 = m + b + f;
      [x1, x2].forEach((x, i) => k.prism("bed" + i, 0x9a7348, [[x - (i ? sl : 4), 0], [x, H], [x + b, H], [x + b + (i ? 4 : sl), 0]], L));
      const straw = k.inst("straw", k.geo.cube, 700);
      for (let i = 0; i < 700; i++) straw.put((i % 2 ? x2 : x1) + rnd(i) * b, H + 0.3, rnd(i + 0.3) * L, 5 + rnd(i) * 4, 0.35, 0.5, rnd(i + 0.7) * 3.1, [0xd9bd7c, 0xc7a662, 0xe6d09a][i % 3]);
      straw.done();
      // inside the white frame there is one counted unit in the picture for each one the visitor counted (up to 2,600)
      const many = M.at === "many", count = Math.max(0, Math.round(v.til)), shown = Math.min(count, 2600), pp = many ? M.pp! : 1;
      const plants = many ? Math.max(count ? 1 : 0, Math.min(400, Math.round(count / pp))) : shown, area = b * s;
      const out = [[x1, 0, b, z0], [x1, z0 + s, b, L - z0 - s], [x2, 0, b, L]];
      const sc = Math.min(1, (many ? 420 : 4400) / Math.max(1, out.reduce((t, r) => t + (plants / area) * r[2] * r[3], 0)));
      const body = k.inst("body", geoOf(crop.key, "plant"), many ? 900 : 7200), unit = M.unit && k.inst("unit", geoOf(crop.key, "unit"), 7200);
      const tr = crop.trial[1], us = Math.min(1.45, Math.max(0.6, Math.cbrt((v.gph || tr) / tr))), tight = plants / area > 0.06 ? 0.8 : 0.3;
      let c = 0;
      const sow = (x: number, z: number, w: number, h: number, N: number, inside: boolean) => {
        if (N < 1 || h <= 0) return;
        const rows = Math.max(1, Math.min(N, Math.round(Math.sqrt((N * h) / w)))), tint = inside ? 0xffffff : M.out;
        let left = inside ? shown : 0;
        for (let i = 0; i < N; i++) {
          const r = rnd(c), q = rnd(c + 0.4), row = Math.floor((i * rows) / N), first = Math.ceil((row * N) / rows), num = Math.ceil(((row + 1) * N) / rows) - first;
          const px = x + ((i - first + 0.5 + (r - 0.5) * tight) / num) * w, pz = z + ((row + 0.5 + (q - 0.5) * tight) / rows) * h, t = 0.9 + r * 0.2, a = M.face ? -0.35 + (q - 0.5) * 0.6 : q * 6.3;
          c++;
          body.put(px, H, pz, t, t, t, a, tint);
          if (!unit) continue;
          if (!many) {
            if (rnd(c + 0.9) * 100 < (G ? v.bear : 100)) unit.put(px, H + (M.at === "top" ? M.h * t - 0.5 : M.at === "side" ? M.y! * t : 0), pz, us, us, us, a, inside || M.out === OUT ? tint : 0xb9dc96);
            continue;
          }
          const mine = inside ? Math.ceil(left / (N - i)) : Math.min(pp, Math.max(6, Math.round(4200 / Math.max(1, out.reduce((p, o) => p + (plants / area) * o[2] * o[3] * sc, 0)))));
          if (inside) left -= mine;
          for (let j = 0; j < mine; j++) {
            const g = rnd(c * 31 + j), y = M.lo! + (M.hi! - M.lo!) * g, an = j * 2.399 + q * 6;
            const rr = M.r! * (M.shell ? 1 : 0.45 + 0.6 * rnd(c * 17 + j * 0.7)) * (M.shell ? 1 : Math.sin(Math.PI * (0.3 + 0.5 * y)));
            if (G && rnd(c * 7 + j * 1.3) * 100 >= v.bear) continue;
            unit.put(px + Math.cos(an) * rr * t, H + M.h * y * t, pz + Math.sin(an) * rr * t, us, us, us, -an, tint);
          }
        }
      };
      // plan by plant spacing: every plant at its place in the row, the rows spread evenly over the bed top
      const P = api.plan;
      const plant = (x: number, z: number, h: number, inside: boolean) => {
        const at: [number, number][] = [];
        const j0 = Math.ceil((z - z0) / P!.gap - 0.5 - 1e-9);
        for (let j = j0; z0 + (j + 0.5) * P!.gap < z + h - 1e-9 && at.length < 800; j++) for (let i = 0; i < P!.rows; i++) at.push([x + ((i + 0.5) / P!.rows) * b, z0 + (j + 0.5) * P!.gap]);
        const per = v.til / Math.max(0.01, P!.plants), tint = inside ? 0xffffff : M.out, clump = Math.min(2.6, P!.gap / 3, b / P!.rows / 3);
        // stems or pods drawn on each plant; fewer when the picture would grow too heavy
        const n = Math.max(per > 0 ? 1 : 0, Math.min(Math.round(per), Math.floor(6000 / Math.max(1, (P!.rows * 2 * L) / P!.gap))));
        for (const [px0, pz0] of at) {
          for (let i = 0; i < (many ? 1 : Math.max(1, n)); i++) {
            const q = rnd(c + 0.4), t = 0.9 + rnd(c) * 0.2, a = M.face ? -0.35 + (q - 0.5) * 0.6 : q * 6.3, an = i * 2.399, rr = n > 1 && !many ? clump * Math.sqrt((i + 0.5) / n) : 0;
            const px = px0 + Math.cos(an) * rr, pz = pz0 + Math.sin(an) * rr;
            c++;
            body.put(px, H, pz, t, t, t, a, tint);
            if (!unit) continue;
            if (!many) {
              if (rnd(c + 0.9) * 100 < (G ? v.bear : 100)) unit.put(px, H + (M.at === "top" ? M.h * t - 0.5 : M.at === "side" ? M.y! * t : 0), pz, us, us, us, a, inside || M.out === OUT ? tint : 0xb9dc96);
              continue;
            }
            for (let j = 0; j < n; j++) {
              const y = M.lo! + (M.hi! - M.lo!) * rnd(c * 31 + j), ab = j * 2.399 + q * 6;
              const rb = M.r! * (M.shell ? 1 : (0.45 + 0.6 * rnd(c * 17 + j * 0.7)) * Math.sin(Math.PI * (0.3 + 0.5 * y)));
              if (G && rnd(c * 7 + j * 1.3) * 100 >= v.bear) continue;
              unit.put(px + Math.cos(ab) * rb * t, H + M.h * y * t, pz + Math.sin(ab) * rb * t, us, us, us, -ab, tint);
            }
          }
        }
      };
      if (P) { plant(x1, z0, s, true); out.forEach((r) => plant(r[0], r[1], r[3], false)); }
      else {
        sow(x1, z0, b, s, plants, true);
        out.forEach((r) => sow(r[0], r[1], r[2], r[3], Math.round((plants / area) * r[2] * r[3] * sc), false));
      }
      body.done(); if (unit) unit.done();
      const top = H + M.h + (M.at === "top" ? 6 : 2), y = H + Math.min(M.h + 4, 40), fr = k.inst("frame", k.geo.cube, 8), w = 1.3;
      [[x1 + b / 2, z0, b + w, w], [x1 + b / 2, z0 + s, b + w, w], [x1, z0 + s / 2, w, s], [x1 + b, z0 + s / 2, w, s]].forEach((p) => fr.put(p[0], y, p[1], p[2], w, p[3], 0, 0xffffff));
      [[x1, z0], [x1 + b, z0], [x1, z0 + s], [x1 + b, z0 + s]].forEach((p) => fr.put(p[0], (H + y) / 2, p[1], w, y - H, w, 0, 0xffffff));
      fr.done();
      const zf = L + 7, one = count <= 2600;
      return {
        box: [-6, -6, 0, X + 6, top + (M.h > 50 ? 10 : 0), zf + 15], fog: 260,
        lines: [
          { id: "sam", lab: "left", a: [x1 - 7, y, z0], b: [x1 - 7, y, z0 + s], text: `${P ? "Length" : "Sample"} ${api.show("sam", s)}`, min: 6, max: 240, step: 1, axis: [0, 0, 1], name: P ? "Measured length of bed, inches" : "Sample length, inches" },
          { id: "bed", a: [x1, 1, zf], b: [x1 + b, 1, zf], text: `Bed ${api.show("bed", b)}`, min: 10, max: 120, step: 1, axis: [1, 0, 0], name: "Bed top width, inches" },
          { id: "fur", lab: "right", a: [x1 + b, 1, zf + 15], b: [x2, 1, zf + 15], text: `Furrow ${api.show("fur", f)}`, min: 4, max: 96, step: 1, axis: [1, 0, 0], name: "Furrow width, inches" },
        ],
        tags: [{ p: [x1 + b * 0.5, top + (M.h > 50 ? 9 : 4), z0 + s * 0.3], text: P ? `${fmt(+P.plants.toFixed(1))} plants` : api.blank ? "Your sample" : `${fmt(v.til)} ${crop.tag}` }],
        note: P
          ? `Plants stand in ${P.rows === 1 ? "1 row" : `${P.rows} rows`} on the bed, ${api.show("gap", P.gap)} apart in the row. The white frame is the measured length of bed.${api.blank ? ` The ${crop.tag} drawn are only an example until you enter how many each plant carries.` : ""}`
          : api.blank
          ? `Example picture only. Enter how many ${crop.unit.replace(/ \(.*\)/, "")} you counted and the plants will match your sample.`
          : `The ${M.out === OUT ? "brighter plants" : "gold stems"} inside the white frame are your sample${one ? `: ${fmt(v.til)} ${crop.tag}, each one drawn` : ""}. Drag the handles to change the sample, bed and furrow.`,
      };
    } };
  const VIEWS = [FIELD, CLOSE];

  // ================= Part 2: engine =================
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let R: THREE.WebGLRenderer;
  try {
    R = new T.WebGLRenderer({ canvas, antialias: true });
  } catch {
    canvas.remove();
    return null;
  }
  if (!R.getContext()) { canvas.remove(); return null; }
  R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const SKY = 0xcfe3e6, cam = new T.PerspectiveCamera(34, 1.7, 1, 20000);

  // shared shapes, all unit sized
  const tri = (pts: number[]) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return g; };
  const blades: number[] = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9, r = 0.33, cx = Math.cos(a) * r * (i ? 1 : 0), cz = Math.sin(a) * r * (i ? 1 : 0), dx = Math.sin(a) * 0.17, dz = -Math.cos(a) * 0.17;
    blades.push(cx - dx, 0, cz - dz, cx + dx, 0, cz + dz, cx * 1.5, 1 - 0.12 * (i % 3), cz * 1.5);
  }
  const geo = { cube: new T.BoxGeometry(1, 1, 1), tuft: tri(blades), blob: new T.IcosahedronGeometry(1, 1), trunk: new T.CylinderGeometry(0.6, 1, 1, 7).translate(0, 0.5, 0) };

  // a view's scene, kept between redraws
  type SceneRec = { S: THREE.Scene; k: any; sun: THREE.DirectionalLight };
  const scenes: Record<string, SceneRec> = {};
  const disposeScene = (id: string) => {
    const o = scenes[id];
    if (!o) return;
    o.S.traverse((m: any) => {
      if (m.material) m.material.dispose();
      if (m.isInstancedMesh) m.dispose();
      if (m.geometry && m.geometry.type === "ExtrudeGeometry") m.geometry.dispose();
    });
    delete scenes[id];
  };
  const sceneOf = (view: View): SceneRec => {
    if (scenes[view.id]) return scenes[view.id];
    const S = new T.Scene(); S.background = new T.Color(SKY); S.fog = new T.Fog(SKY, 1, 2);
    S.add(new T.HemisphereLight(0xffffff, 0xa59a78, 0.58));
    const sun = new T.DirectionalLight(0xfff1d6, 0.56); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; S.add(sun, sun.target);
    const face = new T.DirectionalLight(0xfff6e4, 0.36); face.position.set(-0.35, 0.5, 1); S.add(face);
    const m: Record<string, any> = {}, Mx = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Z = new T.Vector3(), C = new T.Color();
    const mat = (c: number, o: Record<string, unknown> = {}) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide, ...o });
    const k = { geo,
      box(id: string, c: number, x: number, y: number, z: number, w: number, h: number, d: number, o: { recv?: number } = {}) {
        const b = m[id] || (m[id] = new T.Mesh(geo.cube, mat(c)));
        if (!b.parent) S.add(b);
        b.receiveShadow = !!o.recv; b.position.set(x, y, z); b.scale.set(w, h, d);
      },
      prism(id: string, c: number, p: number[][], len: number) {
        const s = new T.Shape(p.map((q) => new T.Vector2(q[0], q[1])));
        const g = new T.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
        if (m[id]) { m[id].geometry.dispose(); m[id].geometry = g; }
        else { m[id] = new T.Mesh(g, mat(c)); m[id].receiveShadow = m[id].castShadow = true; S.add(m[id]); }
      },
      inst(id: string, g: THREE.BufferGeometry, max: number) {
        let b = m[id];
        if (b && b.geometry !== g) { S.remove(b); b.material.dispose(); b.dispose(); b = null; }
        if (!b) {
          b = m[id] = new T.InstancedMesh(g, mat(0xffffff, { flatShading: g !== geo.blob, vertexColors: !!g.attributes.color }), max);
          b.setColorAt(0, C.set(0xffffff)); b.frustumCulled = false; b.castShadow = true; b.receiveShadow = true; S.add(b);
        }
        let i = 0;
        return {
          put(x: number, y: number, z: number, sx: number, sy: number, sz: number, r: number, c: number) {
            if (i >= max) return;
            Mx.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, r, 0)), Z.set(sx, sy, sz));
            b.setMatrixAt(i, Mx); b.setColorAt(i, C.set(c)); i++;
          },
          done() { b.count = i; b.instanceMatrix.needsUpdate = true; if (b.instanceColor) b.instanceColor.needsUpdate = true; },
        };
      } };
    return (scenes[view.id] = { S, k, sun });
  };

  // camera
  type Cam = { x: number; y: number; z: number; az: number; el: number; d: number };
  let view: View | null = null, info: Info | null = null, sc: SceneRec | null = null, cur: Cam | null = null, goal: Cam | null = null;
  let zoom = 1, turn: Record<string, { az: number; el: number }> = {}, dirty = true, raf = 0, dead = false;
  let held: null | { id: FieldId; off: number } | { x: number; y: number; az: number; el: number } = null;
  const place = (c: Cam) => {
    cam.position.set(c.x + c.d * Math.sin(c.az) * Math.cos(c.el), c.y + c.d * Math.sin(c.el), c.z + c.d * Math.cos(c.az) * Math.cos(c.el));
    cam.lookAt(c.x, c.y, c.z); cam.near = c.d / 60; cam.far = c.d * 14; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  };
  const fit = (): Cam => {
    const v0 = view!, b = info!.box, t = turn[v0.id] || (turn[v0.id] = { az: v0.az, el: v0.el });
    const g: Cam = { x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: (b[2] + b[5]) / 2, ...t, d: 1 };
    const v = new T.Vector3(), w = stage.clientWidth, h = stage.clientHeight, mx = 1 - (2 * 34) / w, top = 1 - (2 * (w < 480 ? 66 : 40)) / h, bot = -1 + (2 * (v0.low || 34)) / h;
    const span = (d: number) => {
      place({ ...g, d });
      const o = [9, -9, 9, -9];
      for (let i = 0; i < 8; i++) {
        v.set(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]).project(cam);
        if (v.z > 1) return null;
        o[0] = Math.min(o[0], v.x); o[1] = Math.max(o[1], v.x); o[2] = Math.min(o[2], v.y); o[3] = Math.max(o[3], v.y);
      }
      return o;
    };
    for (let n = 0; n < 5; n++) {
      let lo = 1, hi = 90000;
      for (let i = 0; i < 30; i++) { const c = Math.sqrt(lo * hi), o = span(c); if (o && o[1] - o[0] < 2 * mx && o[3] - o[2] < top - bot) hi = c; else lo = c; }
      g.d = hi;
      const o = span(hi)!, tt = hi * Math.tan((cam.fov * Math.PI) / 360), ex = ((o[0] + o[1]) / 2) * tt * cam.aspect, ey = ((o[2] + o[3]) / 2 - (top + bot) / 2) * tt;
      const X = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), Y = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      g.x += X.x * ex + Y.x * ey; g.y += X.y * ex + Y.y * ey; g.z += X.z * ex + Y.z * ey;
    }
    g.d /= zoom;
    return g;
  };
  const ask = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };

  // labels and handles are HTML
  let elsMap: Record<string, HTMLElement> = {};
  const layout = () => {
    const api = API(), W = stage.clientWidth, H = stage.clientHeight, v = new T.Vector3();
    const at = (p: V3) => { v.set(...p).project(cam); return [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]; };
    const use = new Set<string>();
    const get = (id: string, make: () => HTMLElement) => { use.add(id); return elsMap[id] || (elsMap[id] = over.appendChild(make())); };
    const pill = (id: string, t: string, x: number, y: number) => {
      const e = get(id, () => { const e = document.createElement("span"); e.className = "yc-pill"; return e; });
      if (e.textContent !== t) e.textContent = t;
      const w = e.offsetWidth / 2 + 6;
      e.style.transform = `translate(${Math.min(W - w, Math.max(w, x))}px,${Math.min(H - 18, Math.max(62, y))}px) translate(-50%,-50%)`;
    };
    let svg = "";
    for (const l of info!.lines) {
      const A = at(l.a), B = at(l.b), a = Math.atan2(B[1] - A[1], B[0] - A[0]), n = [Math.sin(a) * 7, -Math.cos(a) * 7];
      svg += `<path d="M${A[0] - n[0]} ${A[1] - n[1]}L${A[0] + n[0]} ${A[1] + n[1]}M${A} L${B}"/>`;
      const e = get("k-" + l.id, () => {
        const e = document.createElement("button");
        e.type = "button"; e.className = "yc-knob"; e.setAttribute("role", "slider"); e.dataset.id = l.id; e.setAttribute("aria-label", l.name);
        e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M4 12h16"/></svg>';
        return e;
      });
      e.setAttribute("aria-valuenow", String(+(api.good[l.id] ?? 0).toFixed(2))); e.setAttribute("aria-valuetext", l.text);
      e.setAttribute("aria-valuemin", String(l.min)); e.setAttribute("aria-valuemax", String(l.max));
      e.style.transform = `translate(${B[0]}px,${B[1]}px) translate(-50%,-50%)`;
      (e.firstChild as SVGElement).style.transform = `rotate(${a}rad)`;
      // the label sits mid-line and slides clear of the handle when the line is short
      const len = Math.hypot(B[0] - A[0], B[1] - A[1]), t = 0.46, flat = Math.abs(Math.cos(a)) > 0.6, half = l.text.length * 4.1 + 40;
      if (l.lab === "right") pill("p-" + l.id, l.text, B[0] + half > W - half + 34 ? B[0] - half * 0.2 : B[0] + half, B[0] + half > W - half + 34 ? B[1] + 38 : B[1] + 4);
      else if (l.lab === "left") pill("p-" + l.id, l.text, B[0] - half, B[0] - half < half - 34 ? B[1] + 40 : B[1]);
      else if (W < 480 && flat && len < 100) pill("p-" + l.id, l.text, A[0] - 22, A[1] + 24);
      else if (W < 480 && Math.abs(Math.cos(a)) < 0.88) pill("p-" + l.id, l.text, A[0] - 4, A[1] + (B[1] - A[1]) * 0.36);
      else pill("p-" + l.id, l.text, A[0] + (B[0] - A[0]) * t - (flat ? 0 : Math.min(34, W * 0.06)), A[1] + (B[1] - A[1]) * t + (flat ? (len < 170 ? 26 : 0) : 0));
    }
    info!.tags.forEach((g, i) => { const p = at(g.p); pill("t-" + i, g.text, p[0], p[1]); });
    for (const id in elsMap) if (!use.has(id)) { elsMap[id].remove(); delete elsMap[id]; }
    dims.innerHTML = svg;
  };

  function frame() {
    raf = 0;
    if (!view || dead || !stage.clientWidth) return;
    const api = API();
    if (dirty) {
      dirty = false;
      sc = sceneOf(view);
      info = view.build(sc.k, api.good, api.crop);
      api.note(info.note);
      const b = info.box, r = Math.hypot(b[3] - b[0], b[5] - b[2]) * 0.62, c = [(b[0] + b[3]) / 2, (b[2] + b[5]) / 2], s = sc.sun;
      s.target.position.set(c[0], 0, c[1]); s.position.set(c[0] - r * 0.9, r * 1.15, c[1] + r * 0.25);
      const q = s.shadow.camera as THREE.OrthographicCamera; q.left = q.bottom = -r; q.right = q.top = r; q.near = r * 0.1; q.far = r * 3.4; q.updateProjectionMatrix();
      if (!held) goal = fit();
      if (!cur) cur = { ...goal! };
    }
    let moving = false;
    const g = goal!, cu = cur!;
    for (const p of Object.keys(g) as (keyof Cam)[]) {
      const e = g[p] - cu[p];
      if (still || Math.abs(e) < (p === "az" || p === "el" ? 0.0008 : g.d * 0.0006)) cu[p] = g[p];
      else { cu[p] += e * 0.2; moving = true; }
    }
    const fog = sc!.S.fog as THREE.Fog;
    fog.near = cu.d * 1.3 + info!.fog * 0.3; fog.far = cu.d * 2 + info!.fog * 3.2;
    place(cu); R.render(sc!.S, cam); layout();
    if (moving) ask();
  }

  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w) return;
    R.setSize(w, h, false); cam.aspect = w / h; dims.setAttribute("viewBox", `0 0 ${w} ${h}`); dirty = true; ask();
  };
  const sizer = new ResizeObserver(size);
  sizer.observe(stage);

  // dragging: nearest point on the dimension line to the pointer ray
  const ray = new T.Raycaster();
  const along = (l: Line, x: number, y: number) => {
    const r = stage.getBoundingClientRect();
    ray.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: 1 - ((y - r.top) / r.height) * 2 } as THREE.Vector2, cam);
    const o = new T.Vector3(...l.a), u = new T.Vector3(...l.axis), d = ray.ray.direction, w = o.clone().sub(ray.ray.origin), b = u.dot(d), den = 1 - b * b;
    return den < 1e-4 ? null : (b * d.dot(w) - u.dot(w)) / den;
  };
  const set = (l: Line, n: number) => {
    const api = API(), st = api.step(l.id) || l.step;
    n = Math.min(l.max, Math.max(l.min, Math.round(n / st) * st));
    if (Math.abs(n - (api.good[l.id] ?? NaN)) > 1e-4 || !Number.isFinite(api.good[l.id])) api.set(l.id, n);
  };
  const line = (id: string) => info!.lines.find((l) => l.id === id)!;
  const onDown = (e: PointerEvent) => {
    if (e.button || (e.target as Element).closest(".yc-zoom") || !view || !info) return;
    const kn = (e.target as Element).closest<HTMLElement>(".yc-knob");
    if (kn) {
      const l = line(kn.dataset.id!), p = along(l, e.clientX, e.clientY);
      held = { id: l.id, off: p === null ? 0 : l.axis.reduce((t, u, i) => t + u * (l.b[i] - l.a[i]), 0) - p };
      goal = { ...cur! }; kn.classList.add("on"); e.preventDefault(); kn.focus({ preventScroll: true });
    } else held = { x: e.clientX, y: e.clientY, az: turn[view.id].az, el: turn[view.id].el };
    stage.setPointerCapture(e.pointerId); stage.classList.add("grab");
  };
  const onMove = (e: PointerEvent) => {
    if (!held || !view) return;
    if ("id" in held) {
      const l = line(held.id), p = along(l, e.clientX, e.clientY);
      if (p !== null && p > -1e5 && p < 1e5) set(l, (l.val || ((q: number) => q))(p + held.off));
    } else {
      const t = turn[view.id];
      t.az = Math.max(view.az - 0.5, Math.min(view.az + 0.5, held.az - (e.clientX - held.x) * 0.005));
      t.el = Math.max(0.3, Math.min(1.45, held.el + (e.clientY - held.y) * 0.006));
      goal = fit(); cur = { ...cur!, az: goal.az, el: goal.el }; ask();
    }
  };
  const drop = () => {
    if (!held) return;
    held = null; stage.classList.remove("grab");
    over.querySelectorAll(".on").forEach((e) => e.classList.remove("on"));
    dirty = true; ask();
  };
  const onKey = (e: KeyboardEvent) => {
    const kn = (e.target as Element).closest<HTMLElement>(".yc-knob");
    if (!kn) return;
    const s = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 } as Record<string, number>)[e.key];
    if (!s) return;
    e.preventDefault();
    const l = line(kn.dataset.id!), api = API();
    set(l, (api.good[l.id] ?? 0) + s * (api.step(l.id) || l.step));
  };
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", drop);
  over.addEventListener("keydown", onKey);

  const clearOverlay = () => { for (const id in elsMap) elsMap[id].remove(); elsMap = {}; dims.innerHTML = ""; };

  return {
    show(id) {
      const v = VIEWS.find((x) => x.id === id) ?? null;
      if (v !== view) clearOverlay();
      view = v; zoom = 1;
      if (v) { cur = null; dirty = true; size(); }
    },
    changed() { if (view) { dirty = true; ask(); } },
    cropChanged() { disposeScene("bed"); },
    zoomIn() { zoom = Math.min(4, zoom * 1.3); dirty = true; ask(); },
    zoomOut() { zoom = Math.max(0.6, zoom / 1.3); dirty = true; ask(); },
    reset() { zoom = 1; turn = {}; dirty = true; ask(); },
    dispose() {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      sizer.disconnect();
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", drop);
      stage.removeEventListener("pointercancel", drop);
      over.removeEventListener("keydown", onKey);
      clearOverlay();
      for (const id of Object.keys(scenes)) disposeScene(id);
      plantGeo.forEach((g) => g.dispose());
      plantGeo.clear();
      Object.values(geo).forEach((g) => g.dispose());
      R.dispose();
      R.forceContextLoss();
      canvas.remove();
    },
  };
}
