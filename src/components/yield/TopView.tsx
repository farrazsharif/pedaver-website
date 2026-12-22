"use client";

import { useEffect, useRef, useState } from "react";
import { fmtNum } from "@/lib/content/yieldCalculator";

// Top view (no WebGL needed): two beds seen from above, drawn to the entered widths in the crop's colours,
// with the counted sample marked. Ported from drawTop() in the author's approved prototype (2026-12-21).
const LOOK: Record<string, [string, string, boolean?]> = {
  wheat: ["#f0c46c", "#8db45f"], rice: ["#e6cf6a", "#7fb457"], barley: ["#efd58a", "#a3b765"],
  maize: ["#ffd84a", "#5f9a3f", true], sorghum: ["#d0703a", "#6f9a4c", true], millet: ["#dcb673", "#7ea04e", true],
  mustard: ["#ffe14d", "#8fae3e", true], sesame: ["#e9e0c0", "#6f9a4c", true], linseed: ["#9db8ff", "#7ea05a", true],
  sunflower: ["#ffc928", "#5f8f3c", true], moong: ["#c9b45a", "#5c9440", true], chickpea: ["#cfe08a", "#6c9c4a", true],
  cotton: ["#ffffff", "#5c8a42", true], potato: ["#e8c98a", "#4f9040", true], sugarcane: ["#d6c25c", "#6aa044"],
  onion: ["#e6b9d2", "#6fa35a", true], "fruit-veg": ["#ff6b4a", "#4f9040", true], "custom-grains": ["#ecc977", "#86ad58"],
  "custom-weight": ["#bfe07a", "#4f9040", true],
};

export default function TopView({
  cropKey, bed, fur, sam, til, tag, blank, plan, show, onCaption,
}: {
  cropKey: string; bed: number; fur: number; sam: number; til: number; tag: string; blank: boolean;
  /** Plan by plant spacing: draw each plant in its row (inches). */
  plan?: { rows: number; gap: number; plants: number };
  show: (id: "bed" | "fur" | "sam", n: number) => string; onCaption: (t: string) => void;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ W: 0, H: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ W: el.clientWidth, H: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { W, H } = size;
  let html = "";
  let cut = false;
  if (W) {
    const [hot, cool, dot] = LOOK[cropKey] ?? LOOK.wheat;
    const s = W / (2 * (bed + fur)), bw = bed * s, fw = fur * s, max = H - 78;
    const sh = Math.max(26, Math.min(sam * s, max)), top = (H - sh) / 2 + 6, b0 = fw / 2, b1 = b0 + bw + fw;
    cut = sam * s > max + 0.5;
    const plants = (bx: number, skip?: boolean) => {
      let o = "";
      if (plan) {
        // one plant for each planting place, rows spread evenly over the bed top
        const gy = plan.gap * s, gx = bw / plan.rows, k = Math.min(1, Math.max(0.35, Math.min(gx, gy) / 26));
        if (gy < 2 || plan.rows > 60) return o;
        const from = top + gy / 2;
        for (let j = -Math.ceil(from / gy); from + j * gy < H + 12; j++) for (let i = 0; i < plan.rows; i++) {
          const X = bx + gx * (i + 0.5), Y = from + j * gy, inS = !skip && Y > top && Y < top + sh;
          o += `<g transform="translate(${X} ${Y}) scale(${k})" opacity="${inS ? 1 : 0.62}" stroke="${cool}" stroke-width="3.4"><path d="M0 0q-6-10-13-5M0 0q6-10 13-5M0 0q-3 9-11 9M0 0q3 9 11 9M0 0v-13"/><circle r="4.6" fill="${hot}" stroke="none"/></g>`;
        }
        return o;
      }
      const step = dot ? 30 : 19, n = Math.max(2, Math.round(bw / step)), gx = bw / n;
      for (let r = 0, Y = 12; Y < H + 18; Y += dot ? 26 : 17, r++) for (let i = 0; i < n; i++) {
        const X = bx + gx * (i + 0.5) + (r % 2 ? 3 : -3), inS = !skip && Y - 6 > top && Y < top + sh, c = inS && !dot ? hot : cool;
        o += dot
          ? `<g opacity="${inS ? 1 : 0.62}"><path d="M${X} ${Y}q-6-9-11-4M${X} ${Y}q6-9 11-4M${X} ${Y}q-2-10-7-12M${X} ${Y}q2-10 7-12M${X} ${Y}v7" stroke="${c}" stroke-width="3"/><circle cx="${X}" cy="${Y - 4}" r="4.2" fill="${hot}"/></g>`
          : `<path d="M${X} ${Y}q-1-7-5-11M${X} ${Y}v-14M${X} ${Y}q1-7 5-11" stroke="${c}"/>`;
      }
      return o;
    };
    const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const tagBox = (X: number, Y: number, t: string) => {
      const w = t.length * 7.3 + 16;
      return `<rect x="${X - w / 2}" y="${Y - 15}" width="${w}" height="24" rx="6" fill="#faf7f0"/><text x="${X}" y="${Y + 2}" text-anchor="middle" font-size="14" font-weight="600" fill="#1e3722">${esc(t)}</text>`;
    };
    const dim = (a: number, b: number, Y: number) => `<path d="M${a + 3} ${Y}H${b - 3}M${a + 3} ${Y - 6}v12M${b - 3} ${Y - 6}v12" stroke="#faf7f0" stroke-width="2"/>`;
    const ft = show("fur", fur);
    html =
      `<rect width="${W}" height="${H}" fill="#8a6242"/><rect x="${b0 + bw + fw * 0.25}" width="${fw * 0.5}" height="${H}" fill="#6f4c31"/><rect width="${fw * 0.25}" height="${H}" fill="#6f4c31"/><rect x="${W - fw * 0.25}" width="${fw * 0.25}" height="${H}" fill="#6f4c31"/>` +
      [b0, b1].map((X) => `<rect x="${X}" width="${bw}" height="${H}" fill="${dot ? "#8b7347" : "#3f6b3c"}"/>`).join("") +
      `<rect x="${b0}" y="${top}" width="${bw}" height="${sh}" fill="${dot ? "#6d5733" : "#2a4a2c"}"/>` +
      `<g fill="none" stroke-width="1.7" stroke-linecap="round">${plants(b0)}${plants(b1, true)}</g><rect x="${b0 + 1.5}" y="${top}" width="${Math.max(1, bw - 3)}" height="${sh}" fill="none" stroke="#faf7f0" stroke-width="3"/>` +
      tagBox(b0 + bw / 2, top + sh / 2 + 2, plan ? `${fmtNum(plan.plants, plan.plants % 1 ? 1 : 0)} plants` : blank ? "Your sample" : `${fmtNum(til, til % 1 ? 1 : 0)} ${tag}`) +
      tagBox(b0 + bw / 2, top - 13, W < 430 ? `${show("sam", sam)} ${plan ? "of bed" : "sample"}` : `${plan ? "Measured length" : "Sample"} ${show("sam", sam)}${plan ? "" : " long"}`) +
      dim(b1, b1 + bw, 30) + tagBox(b1 + bw / 2, 33, `Bed ${show("bed", bed)}`) +
      (fw > ft.length * 7.3 + 20 ? dim(b0 + bw, b1, 30) + tagBox(b0 + bw + fw / 2, 33, ft) + (fw > 70 ? tagBox(b0 + bw + fw / 2, H - 24, "Furrow") : "") : "");
  }
  const caption = `Two beds seen from above${plan ? ", one mark for each plant" : ""}` + (cut ? ", with the measured length shortened to fit." : ", drawn to scale from your measurements.");
  useEffect(() => { if (W) onCaption(caption); }, [caption, W, onCaption]);

  return (
    <div className="overflow-hidden rounded-2xl bg-[#8a6242]">
      <svg ref={ref} role="img" aria-label="Field layout seen from above, drawn from the measurements entered"
        className="block aspect-[2.35] min-h-[220px] w-full" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
