"use client";

import { useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import type { PlantKind } from "@/lib/content/yieldCalculator";

// Field pictures for the Crop Yield Calculator (2026-12-21, after the author's chosen design):
// the whole field in 3D (drag to turn, round handles to resize), a close-up of one bed with the counted
// sample marked, and a top view. Drawn in SVG with a simple isometric projection, no 3D library.

type View = "field" | "closeup" | "top";

export type FieldViewProps = {
  lengthFt: number;
  widthFt: number;
  /** false when the field was given as an area: the handles are hidden. */
  resizable: boolean;
  bedIn: number;
  furrowIn: number;
  sampleIn: number;
  count: number;
  unitLabel: string;
  plant: PlantKind;
  acres: number;
  onResize: (lengthFt: number, widthFt: number) => void;
  /** labels in the farmer's chosen units */
  fmtLen: (ft: number) => string;
  fmtIn: (inch: number) => string;
};

const VW = 720;
const VH = 440;
const COS30 = Math.cos(Math.PI / 6);

type Pt = [number, number];
const pts = (a: Pt[]) => a.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

/** Isometric projection of world (x, y, z) after turning by theta around (cx, cy). */
function makeProj(theta: number, cx: number, cy: number, scale: number, ox: number, oy: number) {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  return (x: number, y: number, z = 0): Pt => {
    const X = x - cx;
    const Y = y - cy;
    const xr = X * c - Y * s;
    const yr = X * s + Y * c;
    return [ox + (xr - yr) * COS30 * scale, oy + ((xr + yr) * 0.5 - z) * scale];
  };
}

// ---------- plants ----------
function Plant({ kind, x, y, h, faded }: { kind: PlantKind; x: number; y: number; h: number; faded?: boolean }) {
  const o = faded ? 0.55 : 1;
  const g = "#4f8a2e";
  const gd = "#3b6b22";
  switch (kind) {
    case "cereal":
      return (
        <g opacity={o} stroke={g} strokeWidth={Math.max(0.6, h * 0.05)} strokeLinecap="round" fill="none">
          {[-0.28, -0.1, 0.08, 0.26].map((d, i) => (
            <g key={i}>
              <path d={`M${x},${y} Q${x + d * h * 0.3},${y - h * 0.5} ${x + d * h},${y - h * (0.85 + (i % 2) * 0.1)}`} />
              <ellipse cx={x + d * h} cy={y - h * (0.92 + (i % 2) * 0.1)} rx={h * 0.045} ry={h * 0.13}
                fill="#c9a54a" stroke="none" transform={`rotate(${d * 40} ${x + d * h} ${y - h})`} />
            </g>
          ))}
        </g>
      );
    case "maize":
      return (
        <g opacity={o} strokeLinecap="round">
          <line x1={x} y1={y} x2={x} y2={y - h} stroke={gd} strokeWidth={h * 0.07} />
          <path d={`M${x},${y - h * 0.4} q${h * 0.35},${-h * 0.1} ${h * 0.45},${h * 0.12} M${x},${y - h * 0.65} q${-h * 0.35},${-h * 0.1} ${-h * 0.45},${h * 0.12} M${x},${y - h * 0.85} q${h * 0.3},${-h * 0.1} ${h * 0.35},${h * 0.1}`}
            stroke={g} strokeWidth={h * 0.05} fill="none" />
          <ellipse cx={x + h * 0.08} cy={y - h * 0.55} rx={h * 0.06} ry={h * 0.14} fill="#e0b84a" />
        </g>
      );
    case "head":
      return (
        <g opacity={o}>
          <line x1={x} y1={y} x2={x} y2={y - h * 0.85} stroke={gd} strokeWidth={h * 0.06} strokeLinecap="round" />
          <path d={`M${x},${y - h * 0.35} q${h * 0.3},${-h * 0.1} ${h * 0.38},${h * 0.08} M${x},${y - h * 0.55} q${-h * 0.3},${-h * 0.1} ${-h * 0.38},${h * 0.08}`}
            stroke={g} strokeWidth={h * 0.05} fill="none" strokeLinecap="round" />
          <ellipse cx={x} cy={y - h * 0.95} rx={h * 0.09} ry={h * 0.17} fill="#a8643a" />
        </g>
      );
    case "sunflower":
      return (
        <g opacity={o}>
          <line x1={x} y1={y} x2={x} y2={y - h * 0.8} stroke={gd} strokeWidth={h * 0.06} />
          <circle cx={x} cy={y - h * 0.9} r={h * 0.18} fill="#e9b923" />
          <circle cx={x} cy={y - h * 0.9} r={h * 0.09} fill="#5a3a1a" />
        </g>
      );
    case "pod":
      return (
        <g opacity={o}>
          <path d={`M${x},${y} l${-h * 0.25},${-h * 0.7} M${x},${y} l0,${-h * 0.85} M${x},${y} l${h * 0.25},${-h * 0.7}`} stroke={gd} strokeWidth={h * 0.05} strokeLinecap="round" />
          <circle cx={x - h * 0.2} cy={y - h * 0.65} r={h * 0.16} fill={g} />
          <circle cx={x + h * 0.2} cy={y - h * 0.65} r={h * 0.16} fill={g} />
          <circle cx={x} cy={y - h * 0.82} r={h * 0.17} fill="#5f9a38" />
          <circle cx={x - h * 0.08} cy={y - h * 0.5} r={h * 0.045} fill="#c9a54a" />
          <circle cx={x + h * 0.12} cy={y - h * 0.75} r={h * 0.045} fill="#c9a54a" />
        </g>
      );
    case "cotton":
      return (
        <g opacity={o}>
          <line x1={x} y1={y} x2={x} y2={y - h * 0.8} stroke="#6b4a2a" strokeWidth={h * 0.05} />
          <circle cx={x} cy={y - h * 0.65} r={h * 0.3} fill={g} />
          {[[-0.18, -0.75], [0.16, -0.6], [0.02, -0.9], [-0.1, -0.5]].map(([dx, dy], i) => (
            <circle key={i} cx={x + dx * h} cy={y + dy * h} r={h * 0.075} fill="#fbfaf5" stroke="#d9d4c4" strokeWidth={h * 0.01} />
          ))}
        </g>
      );
    case "potato":
      return (
        <g opacity={o}>
          <ellipse cx={x} cy={y - h * 0.28} rx={h * 0.38} ry={h * 0.28} fill={g} />
          <ellipse cx={x - h * 0.15} cy={y - h * 0.4} rx={h * 0.2} ry={h * 0.15} fill="#5f9a38" />
          <circle cx={x + h * 0.12} cy={y - h * 0.5} r={h * 0.05} fill="#f3f0f7" />
        </g>
      );
    case "cane":
      return (
        <g opacity={o} strokeLinecap="round">
          {[-0.08, 0.04, 0.12].map((d, i) => (
            <g key={i}>
              <line x1={x + d * h} y1={y} x2={x + d * h * 1.6} y2={y - h} stroke="#7a9a3a" strokeWidth={h * 0.06} />
              <path d={`M${x + d * h * 1.6},${y - h} q${h * 0.3},${h * 0.05} ${h * 0.4},${h * 0.3} M${x + d * h * 1.6},${y - h} q${-h * 0.3},${h * 0.05} ${-h * 0.4},${h * 0.3}`}
                stroke={g} strokeWidth={h * 0.03} fill="none" />
            </g>
          ))}
        </g>
      );
    case "bulb":
      return (
        <g opacity={o}>
          <path d={`M${x},${y - h * 0.15} l${-h * 0.12},${-h * 0.7} M${x},${y - h * 0.15} l0,${-h * 0.8} M${x},${y - h * 0.15} l${h * 0.12},${-h * 0.7}`} stroke={g} strokeWidth={h * 0.05} strokeLinecap="round" />
          <ellipse cx={x} cy={y - h * 0.1} rx={h * 0.13} ry={h * 0.11} fill="#e8d7c8" />
        </g>
      );
    default:
      return (
        <g opacity={o}>
          <ellipse cx={x} cy={y - h * 0.35} rx={h * 0.35} ry={h * 0.3} fill={g} />
          <ellipse cx={x + h * 0.12} cy={y - h * 0.5} rx={h * 0.2} ry={h * 0.18} fill="#5f9a38" />
          <circle cx={x - h * 0.12} cy={y - h * 0.3} r={h * 0.07} fill="#c94a3a" />
          <circle cx={x + h * 0.15} cy={y - h * 0.25} r={h * 0.06} fill="#e0a848" />
        </g>
      );
  }
}

// ---------- shared drag helpers ----------
function svgPoint(svg: SVGSVGElement | null, e: { clientX: number; clientY: number }): Pt {
  if (!svg) return [0, 0];
  const r = svg.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * VW, ((e.clientY - r.top) / r.height) * VH];
}

function Label({ x, y, children }: { x: number; y: number; children: string }) {
  const w = children.length * 9 + 22;
  return (
    <g pointerEvents="none">
      <rect x={x - w / 2} y={y - 16} width={w} height={32} rx={7} fill="#fffdf7" stroke="#e4ddcc" />
      <text x={x} y={y + 5.5} textAnchor="middle" fontSize="16" fontWeight="600" fill="#1e3722">{children}</text>
    </g>
  );
}

// ---------- whole field ----------
function WholeField(p: FieldViewProps & { theta: number; zoom: number; onTurn: (d: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const L = p.lengthFt;
  const W = p.widthFt;
  const diag = Math.hypot(L, W);
  const drag = useRef<null | { kind: "turn" | "len" | "wid"; start: Pt; L: number; W: number; v: Pt; sign: number }>(null);
  // fit the field to the picture, but keep the scale still while a handle is dragged
  const [lockedFit, setLockedFit] = useState<number | null>(null);
  const fitScale = (VW * 0.7) / (diag * COS30 * 1.15);
  const scale = (lockedFit ?? fitScale) * p.zoom;
  const P = makeProj(p.theta, W / 2, L / 2, scale, VW / 2, VH / 2 - 8);

  const pitch = (p.bedIn + p.furrowIn) / 12; // ft
  const nBeds = Math.max(1, Math.floor(W / Math.max(pitch, 0.1)));
  const drawn = Math.min(nBeds, 70);
  const group = nBeds / drawn; // beds per drawn strip
  const bedFrac = p.bedIn / (p.bedIn + p.furrowIn || 1);
  const hBed = Math.max(0.5, diag * 0.006); // raised a little more than life so the beds read at field scale

  const strips = Array.from({ length: drawn }, (_, i) => {
    const x0 = (i * W) / drawn + ((W / drawn) * (1 - bedFrac)) / 2;
    const x1 = x0 + (W / drawn) * bedFrac;
    return { x0, x1, depth: P((x0 + x1) / 2, L / 2)[1] };
  }).sort((a, b) => a.depth - b.depth);

  const off = Math.max(4, diag * 0.035);
  const ground = Math.max(L, W) * 1.6;
  const trees = Array.from({ length: 9 }, (_, i) => ({ x: (W * (i + 0.5)) / 9 + ((i * 37) % 11) - 5, y: -off * 2.2 - ((i * 53) % 7) }));
  const treeR = Math.max(8, Math.min(26, 14 * p.zoom));

  // measuring lines on the two front edges; each handle sits at the far end of its line
  const lenA = P(W + off, L);
  const lenB = P(W + off, 0);
  const widA = P(W, L + off);
  const widB = P(0, L + off);

  function down(kind: "turn" | "len" | "wid", e: RPointerEvent) {
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const o = P(0, 0);
    const v: Pt = kind === "len" ? [P(0, 1)[0] - o[0], P(0, 1)[1] - o[1]] : [P(1, 0)[0] - o[0], P(1, 0)[1] - o[1]];
    // the handles sit at y = 0 and x = 0, so dragging away from the field (against +y / +x) makes it larger
    drag.current = { kind, start: svgPoint(svgRef.current, e), L, W, v, sign: -1 };
    if (kind !== "turn") setLockedFit(fitScale);
  }
  function move(e: RPointerEvent) {
    const d = drag.current;
    if (!d) return;
    const m = svgPoint(svgRef.current, e);
    const dx = m[0] - d.start[0];
    const dy = m[1] - d.start[1];
    if (d.kind === "turn") {
      p.onTurn(dx * 0.008);
      d.start = m;
      return;
    }
    const along = (d.sign * 2 * (dx * d.v[0] + dy * d.v[1])) / (d.v[0] ** 2 + d.v[1] ** 2);
    const clamp = (n: number) => Math.round(Math.min(5000, Math.max(20, n)));
    if (d.kind === "len") p.onResize(clamp(d.L + along), d.W);
    else p.onResize(d.L, clamp(d.W + along));
  }
  const up = () => {
    drag.current = null;
    setLockedFit(null);
  };

  const corners = [P(0, 0), P(W, 0), P(W, L), P(0, L)];
  const headland = [P(-off * 0.35, -off * 0.35), P(W + off * 0.35, -off * 0.35), P(W + off * 0.35, L + off * 0.35), P(-off * 0.35, L + off * 0.35)];

  const handle = (at: Pt, kind: "len" | "wid", icon: ReactNode) => (
    <g key={kind} className="cursor-grab" onPointerDown={(e) => down(kind, e)} role="slider" aria-label={kind === "len" ? "Drag to change the field length" : "Drag to change the field width"}
      aria-valuenow={kind === "len" ? L : W}>
      <circle cx={at[0]} cy={at[1]} r={21} fill="#a1612d" stroke="#fffdf7" strokeWidth={3} />
      <g transform={`translate(${at[0]} ${at[1]})`} stroke="#fffdf7" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round">{icon}</g>
    </g>
  );

  return (
    <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="block h-auto w-full touch-none select-none"
      onPointerDown={(e) => down("turn", e)} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}
      role="img" aria-label={`The field in 3D: ${p.fmtLen(L)} long and ${p.fmtLen(W)} wide, about ${nBeds} beds`}>
      <defs>
        <linearGradient id="yc-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9d8b0" />
          <stop offset="1" stopColor="#9bb67a" />
        </linearGradient>
      </defs>
      <rect width={VW} height={VH} fill="url(#yc-sky)" />
      <polygon points={pts([P(-ground, -ground), P(W + ground, -ground), P(W + ground, L + ground), P(-ground, L + ground)])} fill="#8fae6a" />
      {trees.filter((t) => P(t.x, t.y)[1] < P(W / 2, L / 2)[1]).map((t, i) => {
        const b = P(t.x, t.y);
        return (
          <g key={`tb${i}`}>
            <line x1={b[0]} y1={b[1]} x2={b[0]} y2={b[1] - treeR * 1.2} stroke="#6b4a2a" strokeWidth={treeR * 0.22} />
            <circle cx={b[0]} cy={b[1] - treeR * 1.6} r={treeR} fill="#4b7a38" />
            <circle cx={b[0] - treeR * 0.35} cy={b[1] - treeR * 1.85} r={treeR * 0.55} fill="#5f9446" />
          </g>
        );
      })}
      <polygon points={pts(headland)} fill="#c4a578" />
      <polygon points={pts(corners)} fill="#8a6440" />
      {strips.map((s, i) => {
        const a = [P(s.x0, 0, hBed), P(s.x1, 0, hBed), P(s.x1, L, hBed), P(s.x0, L, hBed)];
        const side = (x: number) => [P(x, 0, 0), P(x, L, 0), P(x, L, hBed), P(x, 0, hBed)];
        const rows = [0.25, 0.5, 0.75].map((f) => s.x0 + (s.x1 - s.x0) * f);
        return (
          <g key={i}>
            <polygon points={pts(side(s.x0))} fill="#6e4f31" />
            <polygon points={pts(side(s.x1))} fill="#6e4f31" />
            <polygon points={pts([P(s.x0, 0, 0), P(s.x1, 0, 0), P(s.x1, 0, hBed), P(s.x0, 0, hBed)])} fill="#7a5a38" />
            <polygon points={pts([P(s.x0, L, 0), P(s.x1, L, 0), P(s.x1, L, hBed), P(s.x0, L, hBed)])} fill="#7a5a38" />
            <polygon points={pts(a)} fill="#6f9a3f" />
            {group < 3 && rows.map((x, j) => {
              const r0 = P(x, 0, hBed);
              const r1 = P(x, L, hBed);
              return <line key={j} x1={r0[0]} y1={r0[1]} x2={r1[0]} y2={r1[1]} stroke="#3f6e22" strokeWidth={Math.max(0.8, scale * 0.6)} strokeDasharray="2 2.5" />;
            })}
          </g>
        );
      })}
      {trees.filter((t) => P(t.x, t.y)[1] >= P(W / 2, L / 2)[1]).map((t, i) => {
        const b = P(t.x, t.y);
        return (
          <g key={`tf${i}`}>
            <line x1={b[0]} y1={b[1]} x2={b[0]} y2={b[1] - treeR * 1.2} stroke="#6b4a2a" strokeWidth={treeR * 0.22} />
            <circle cx={b[0]} cy={b[1] - treeR * 1.6} r={treeR} fill="#4b7a38" />
            <circle cx={b[0] - treeR * 0.35} cy={b[1] - treeR * 1.85} r={treeR * 0.55} fill="#5f9446" />
          </g>
        );
      })}
      {/* dimension lines */}
      <g stroke="#fffdf7" strokeWidth={3} strokeLinecap="round">
        <line x1={lenA[0]} y1={lenA[1]} x2={lenB[0]} y2={lenB[1]} />
        <line x1={widA[0]} y1={widA[1]} x2={widB[0]} y2={widB[1]} />
      </g>
      <Label x={(lenA[0] + lenB[0]) / 2} y={(lenA[1] + lenB[1]) / 2}>{`Length ${p.fmtLen(L)}`}</Label>
      <Label x={(widA[0] + widB[0]) / 2} y={(widA[1] + widB[1]) / 2}>{`Width ${p.fmtLen(W)}`}</Label>
      {p.resizable && (
        <>
          {handle(lenB, "len", <path d="M-5,-5 L5,5 M-5,-5 h4 M-5,-5 v4 M5,5 h-4 M5,5 v-4" />)}
          {handle(widB, "wid", <path d="M-6,-2 h12 l-3,-3 M6,2 h-12 l3,3" />)}
        </>
      )}
    </svg>
  );
}

// ---------- close-up of one bed ----------
function CloseUp(p: FieldViewProps & { theta: number; zoom: number; onTurn: (d: number) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<Pt | null>(null);
  const bed = Math.max(6, p.bedIn);
  const fur = Math.max(0, p.furrowIn);
  const sample = Math.max(4, p.sampleIn);
  const Ls = Math.max(sample * 2.4, 60); // inches of bed drawn
  const Wd = bed + 2 * fur + bed; // half a bed each side
  const h = 7; // bed height, inches
  const scale = ((VW * 0.62) / (Math.hypot(Wd, Ls) * COS30 * 1.1)) * p.zoom;
  const P = makeProj(p.theta, Wd / 2, Ls / 2, scale, VW / 2, VH / 2 + 30);
  const beds = [
    { x0: 0, x1: bed / 2 },
    { x0: bed / 2 + fur, x1: bed / 2 + fur + bed },
    { x0: bed / 2 + 2 * fur + bed, x1: Wd },
  ];
  const s0 = (Ls - sample) / 2;
  const s1 = s0 + sample;
  const cb = beds[1];

  // plants: the count spread over the sample (at most 70 drawn), a few outside it for context
  const plants = (() => {
    const out: { x: number; y: number; inS: boolean }[] = [];
    const nS = Math.min(Math.max(0, Math.round(p.count)), 70);
    const lines = Math.max(1, Math.min(6, Math.round(Math.sqrt((nS * bed) / sample))));
    const perLine = Math.ceil(nS / lines);
    let k = 0;
    for (let li = 0; li < lines; li++)
      for (let j = 0; j < perLine && k < nS; j++, k++)
        out.push({ x: cb.x0 + (bed * (li + 0.5)) / lines, y: s0 + (sample * (j + 0.5)) / perLine, inS: true });
    const outside = (y0: number, y1: number, x0: number, x1: number) => {
      for (let li = 0; li < 3; li++)
        for (let j = 0; j < 4; j++) out.push({ x: x0 + ((x1 - x0) * (li + 0.5)) / 3, y: y0 + ((y1 - y0) * (j + 0.5)) / 4, inS: false });
    };
    outside(0, s0, cb.x0, cb.x1);
    outside(s1, Ls, cb.x0, cb.x1);
    outside(0, Ls, beds[0].x0, beds[0].x1);
    outside(0, Ls, beds[2].x0, beds[2].x1);
    return out;
  })();

  const plantH = Math.max(10, Math.min(60, scale * (p.plant === "cane" || p.plant === "maize" ? 26 : p.plant === "potato" || p.plant === "bulb" ? 10 : 16)));
  const sorted = plants.map((q) => ({ ...q, s: P(q.x, q.y, h) })).sort((a, b) => a.s[1] - b.s[1]);

  const box = (x0: number, x1: number, y0: number, y1: number, z: number) => [P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z)];
  const bA = P(cb.x0, s0 - 6, h);
  const bB = P(cb.x1, s0 - 6, h);
  const sA = P(cb.x1 + 4, s0, h);
  const sB = P(cb.x1 + 4, s1, h);
  const fA = P(cb.x1, Ls, 0);
  const fB = P(cb.x1 + fur, Ls, 0);

  return (
    <svg ref={svgRef} viewBox={`0 0 ${VW} ${VH}`} className="block h-auto w-full touch-none select-none"
      onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); drag.current = svgPoint(svgRef.current, e); }}
      onPointerMove={(e) => { if (!drag.current) return; const m = svgPoint(svgRef.current, e); p.onTurn((m[0] - drag.current[0]) * 0.008); drag.current = m; }}
      onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}
      role="img" aria-label={`Close-up of one bed: ${p.fmtIn(bed)} bed top, ${p.fmtIn(fur)} furrows, the counted sample ${p.fmtIn(sample)} long with ${p.count} ${p.unitLabel}`}>
      <rect width={VW} height={VH} fill="#b9cf9a" />
      <polygon points={pts(box(-20, Wd + 20, -20, Ls + 20, 0))} fill="#8a6440" />
      {beds.map((b, i) => (
        <g key={i}>
          <polygon points={pts([P(b.x0, 0, 0), P(b.x1, 0, 0), P(b.x1, 0, h), P(b.x0, 0, h)])} fill="#6e4f31" />
          <polygon points={pts([P(b.x0, 0, 0), P(b.x0, Ls, 0), P(b.x0, Ls, h), P(b.x0, 0, h)])} fill="#5e4229" />
          <polygon points={pts([P(b.x1, 0, 0), P(b.x1, Ls, 0), P(b.x1, Ls, h), P(b.x1, 0, h)])} fill="#5e4229" />
          <polygon points={pts([P(b.x0, Ls, 0), P(b.x1, Ls, 0), P(b.x1, Ls, h), P(b.x0, Ls, h)])} fill="#7a5a38" />
          <polygon points={pts(box(b.x0, b.x1, 0, Ls, h))} fill="#c8aa6e" />
        </g>
      ))}
      {/* mulch straws */}
      {Array.from({ length: 140 }, (_, i) => {
        const b = beds[i % 3];
        const x = b.x0 + ((i * 7.31) % 1) * (b.x1 - b.x0);
        const y = ((i * 13.7) % Ls);
        const a = P(x, y, h);
        const c = P(x + 2.2, y + 1.2, h);
        return <line key={i} x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke="#a88a52" strokeWidth={1.1} />;
      })}
      <polygon points={pts(box(cb.x0, cb.x1, s0, s1, h))} fill="#f3e3a6" fillOpacity={0.35} stroke="#a1612d" strokeWidth={2.5} strokeDasharray="7 5" />
      {sorted.map((q, i) => <Plant key={i} kind={p.plant} x={q.s[0]} y={q.s[1]} h={plantH} faded={!q.inS} />)}
      <g stroke="#fffdf7" strokeWidth={2.5} strokeLinecap="round">
        <line x1={bA[0]} y1={bA[1]} x2={bB[0]} y2={bB[1]} />
        <line x1={sA[0]} y1={sA[1]} x2={sB[0]} y2={sB[1]} />
        {fur > 0 && <line x1={fA[0]} y1={fA[1]} x2={fB[0]} y2={fB[1]} />}
      </g>
      <Label x={(bA[0] + bB[0]) / 2} y={(bA[1] + bB[1]) / 2 - 16}>{`Bed top ${p.fmtIn(bed)}`}</Label>
      <Label x={(sA[0] + sB[0]) / 2 + 40} y={(sA[1] + sB[1]) / 2}>{`Sample ${p.fmtIn(sample)}`}</Label>
      {fur > 0 && <Label x={(fA[0] + fB[0]) / 2} y={(fA[1] + fB[1]) / 2 + 22}>{`Furrow ${p.fmtIn(fur)}`}</Label>}
    </svg>
  );
}

// ---------- top view ----------
function TopView(p: FieldViewProps) {
  const L = p.lengthFt;
  const W = p.widthFt;
  const area = { x: 24, y: 30, w: 340, h: 370 };
  const k = Math.min(area.w / W, area.h / L);
  const fw = W * k;
  const fh = L * k;
  const fx = area.x + (area.w - fw) / 2;
  const fy = area.y + (area.h - fh) / 2;
  const pitch = (p.bedIn + p.furrowIn) / 12;
  const nBeds = Math.max(1, Math.floor(W / Math.max(pitch, 0.1)));
  const drawn = Math.min(nBeds, 90);
  const bedFrac = p.bedIn / (p.bedIn + p.furrowIn || 1);
  // inset: the counted sample, bed width x sample length, with one dot per unit counted
  const inset = { x: 420, y: 60, w: 270, h: 300 };
  const sw = p.bedIn;
  const sl = p.sampleIn;
  const ik = Math.min(inset.w / sw, inset.h / sl);
  const iw = sw * ik;
  const ih = sl * ik;
  const ix = inset.x + (inset.w - iw) / 2;
  const iy = inset.y + (inset.h - ih) / 2;
  const n = Math.min(Math.max(0, Math.round(p.count)), 400);
  const cols = Math.max(1, Math.round(Math.sqrt((n * iw) / Math.max(ih, 1))));
  const rows = Math.ceil(n / cols);
  const r = Math.max(1.6, Math.min(6, (Math.min(iw / cols, ih / Math.max(rows, 1)) / 2) * 0.7));
  const midBed = Math.floor(drawn / 2);
  const sbx = fx + (midBed * fw) / drawn + ((fw / drawn) * (1 - bedFrac)) / 2;
  const sby = fy + fh / 2 - Math.max(3, ((sl / 12) * k) / 2);
  const sbh = Math.max(6, (sl / 12) * k);
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="block h-auto w-full" role="img"
      aria-label={`Top view: ${nBeds} beds across the field; the counted sample, ${p.fmtIn(sw)} by ${p.fmtIn(sl)}, holds ${p.count} ${p.unitLabel}`}>
      <rect width={VW} height={VH} fill="#eef0e2" />
      <rect x={fx - 6} y={fy - 6} width={fw + 12} height={fh + 12} fill="#c4a578" rx={3} />
      <rect x={fx} y={fy} width={fw} height={fh} fill="#8a6440" />
      {Array.from({ length: drawn }, (_, i) => (
        <rect key={i} x={fx + (i * fw) / drawn + ((fw / drawn) * (1 - bedFrac)) / 2} y={fy} width={Math.max(0.6, (fw / drawn) * bedFrac)} height={fh} fill="#6f9a3f" />
      ))}
      <rect x={sbx - 2} y={sby} width={Math.max(4, (fw / drawn) * bedFrac) + 4} height={sbh} fill="none" stroke="#e0a868" strokeWidth={2.5} />
      <line x1={sbx + 4} y1={sby + sbh / 2} x2={ix} y2={iy + ih / 2} stroke="#a1612d" strokeWidth={1.5} strokeDasharray="5 4" />
      <text x={fx + fw / 2} y={fy - 12} textAnchor="middle" fontSize="13" fill="#1e3722" fontWeight="600">{`${p.fmtLen(W)} wide, about ${nBeds} beds`}</text>
      <text x={fx - 12} y={fy + fh / 2} textAnchor="middle" fontSize="13" fill="#1e3722" fontWeight="600" transform={`rotate(-90 ${fx - 12} ${fy + fh / 2})`}>{`${p.fmtLen(L)} long`}</text>
      <rect x={ix - 10} y={iy - 10} width={iw + 20} height={ih + 20} fill="#fffdf7" stroke="#e4ddcc" rx={8} />
      <rect x={ix} y={iy} width={iw} height={ih} fill="#c8aa6e" />
      {Array.from({ length: n }, (_, i) => {
        const c = i % cols;
        const rr = Math.floor(i / cols);
        return <circle key={i} cx={ix + (iw * (c + 0.5)) / cols} cy={iy + (ih * (rr + 0.5)) / Math.max(rows, 1)} r={r} fill="#3f6e22" />;
      })}
      <text x={ix + iw / 2} y={iy - 18} textAnchor="middle" fontSize="13" fill="#1e3722" fontWeight="700">{`Counted sample: ${p.fmtIn(sw)} × ${p.fmtIn(sl)}`}</text>
      <text x={ix + iw / 2} y={iy + ih + 30} textAnchor="middle" fontSize="13" fill="#4b5147">{`${p.count.toLocaleString("en-US")} ${p.unitLabel}${p.count > 400 ? " (400 shown)" : ""}`}</text>
    </svg>
  );
}

// ---------- the tabs ----------
export default function FieldViews(p: FieldViewProps) {
  const [view, setView] = useState<View>("field");
  const [theta, setTheta] = useState(0.18);
  const [zoom, setZoom] = useState(1);
  const tabs: { key: View; label: string }[] = [
    { key: "field", label: "Whole field in 3D" },
    { key: "closeup", label: "Crop close-up in 3D" },
    { key: "top", label: "Top view" },
  ];
  const pitch = (p.bedIn + p.furrowIn) / 12;
  const nBeds = Math.max(1, Math.floor(p.widthFt / Math.max(pitch, 0.1)));
  const turn = (d: number) => setTheta((t) => t + d);
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Field pictures">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={view === t.key} onClick={() => { setView(t.key); setZoom(1); }}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${view === t.key ? "border-primary-dark bg-primary-dark text-cream" : "border-border bg-card text-primary-dark hover:border-primary"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="relative mt-3 overflow-hidden rounded-2xl border border-border shadow-sm">
        {view !== "top" && (
          <div className="absolute right-3 top-3 z-10 flex gap-2">
            <button type="button" onClick={() => setZoom((z) => Math.min(3, z * 1.25))} aria-label="Zoom in" className="h-9 w-9 rounded-lg bg-card/95 text-lg font-bold text-primary-dark shadow-sm">+</button>
            <button type="button" onClick={() => setZoom((z) => Math.max(0.5, z / 1.25))} aria-label="Zoom out" className="h-9 w-9 rounded-lg bg-card/95 text-lg font-bold text-primary-dark shadow-sm">−</button>
            <button type="button" onClick={() => { setZoom(1); setTheta(0.18); }} className="h-9 rounded-lg bg-card/95 px-3 text-sm font-semibold text-primary-dark shadow-sm">Reset view</button>
          </div>
        )}
        {view === "field" && <WholeField {...p} theta={theta} zoom={zoom} onTurn={turn} />}
        {view === "closeup" && <CloseUp {...p} theta={theta} zoom={zoom} onTurn={turn} />}
        {view === "top" && <TopView {...p} />}
      </div>
      <p className="mt-2 text-sm text-ink-soft">
        {view === "field" &&
          `${p.acres.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 })} acres with about ${nBeds.toLocaleString("en-US")} beds. ${p.resizable ? "Drag a round handle to resize the field, or drag anywhere else to turn it." : "Drag to turn the field."}`}
        {view === "closeup" && "One bed with its furrows. The dashed box is the counted sample, across the full bed top. Drag to turn it."}
        {view === "top" && "The field from above, and the counted sample enlarged: one dot for each one counted."}
      </p>
    </div>
  );
}
