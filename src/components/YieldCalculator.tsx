"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import TopView from "@/components/yield/TopView";
import type { Engine, EngineApi, ViewId } from "@/components/yield/field3dEngine";
import {
  CROP_GROUPS, CROP_PRESETS, HA_PER_ACRE_INV, UNITS, bedsAcross, bedsText, cap, cropByKey, cropLabel, countsPlants, fieldGroups, fmtNum, isTheoretical, widthFromAcres,
  plainUnit, plantsInLength, plantsMessage, plantsPerAcre, richMessage, shareMessage, showIn, unitFromBase, unitToBase, work, workingSteps,
  type BaseValues, type CropPreset, type FieldDef, type FieldId, type Unit,
} from "@/lib/content/yieldCalculator";

// Crop Yield Calculator: the author's wheat sheet, for any crop (logic in src/lib/content/yieldCalculator.ts).
// 2026-12-21 evening: upgraded to the author's approved prototype (crop-calculator-handoff.zip): real 3D pictures
// (three.js, loaded only here and only in the browser), a unit drop-down on every measurement, live square feet,
// the WhatsApp message with emojis and bold headings, a recount warning, a background for every crop.

type Vals = Partial<Record<FieldId, string>>;
type UnitIdx = Partial<Record<FieldId, number>>;
type Flags = Partial<Record<FieldId, boolean>>;
type View = ViewId | "top";

const ALL_IDS: FieldId[] = ["len", "wid", "acr", "bed", "fur", "sam", "til", "gph", "gkg", "mnd", "bear", "rec", "row", "gap", "ppp"];
const tidy = (n: number) => String(+n.toPrecision(6));
/** Which picture explains a box: clicking into it opens that view. */
const VIEW_OF: Partial<Record<FieldId, ViewId>> = { len: "field", wid: "field", acr: "field", bed: "bed", fur: "bed", sam: "bed", til: "bed", gph: "bed", bear: "bed", row: "bed", gap: "bed", ppp: "bed" };
/** Usual plant to plant distances (inches) offered in the comparison, around the one entered. */
const GAPS = [1, 2, 3, 4, 6, 8, 9, 10, 12, 15, 18, 24, 30, 36, 48, 60, 72, 96, 120];

/** Every box a crop can have, in both ways of working (count a sample, or plan by plant spacing). */
function defsOf(c: CropPreset) {
  const a = fieldGroups(c).flatMap((g) => g.f);
  return [...a, ...fieldGroups(c, true).flatMap((g) => g.f).filter((f) => !a.some((b) => b.id === f.id))];
}
/** Starting boxes for a crop, keeping the field and bed sizes already entered. */
function startVals(c: CropPreset, keep?: Vals): Vals {
  const v: Vals = {};
  for (const f of defsOf(c)) {
    const reset = f.id === "til" || f.id === "gph" || f.id === "gkg" || f.id === "ppp";
    v[f.id] = keep && keep[f.id] !== undefined && !reset ? keep[f.id] : String(f.v);
  }
  // boxes this crop does not use (bear for weighed crops, gkg) are kept for the next crop
  for (const id of ALL_IDS) if (v[id] === undefined && keep?.[id] !== undefined && id !== "gkg") v[id] = keep[id];
  return v;
}

function check(f: FieldDef, raw: string) {
  if (raw === "") return "Enter a value";
  const n = Number(raw);
  if (!Number.isFinite(n)) return "Enter a number";
  if (f.whole && n > 0 && !Number.isInteger(n)) return "Enter a whole number";
  if (f.pct) return n < 0 || n > 100 ? "Enter 0 to 100" : "";
  return f.min === ">0" ? (n <= 0 ? "Must be more than 0" : "") : n < 0 ? "Cannot be below 0" : "";
}

function Leaf() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="mt-1 flex-none">
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#7cbf3f" />
    </svg>
  );
}

function Card({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <fieldset className={`grid min-w-0 content-start gap-3.5 rounded-2xl border border-border bg-card px-5 pb-5 pt-4 ${wide ? "md:col-span-2 md:grid-cols-2 md:gap-x-10" : ""}`}>
      <legend className={`float-left mb-1 w-full p-0 text-xl font-bold text-primary-dark ${wide ? "md:col-span-2" : ""}`}>{title}</legend>
      {children}
    </fieldset>
  );
}

// ---------- the calculator ----------
export default function YieldCalculator() {
  const [cropKey, setCropKey] = useState("wheat");
  const crop = cropByKey(cropKey)!;
  const [vals, setVals] = useState<Vals>(() => startVals(cropByKey("wheat")!));
  const [unit, setUnit] = useState<UnitIdx>({});
  const [typed, setTyped] = useState<Flags>({});
  const [touched, setTouched] = useState<Flags>({});
  const [acres, setAcres] = useState(false);
  const [plan, setPlan] = useState(false);
  const [counted, setCounted] = useState<{ bed: number; sam: number } | null>({ bed: 42, sam: 36 });
  const [view, setView] = useState<View>("top");
  const [has3d, setHas3d] = useState<boolean | null>(null);
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState<"" | "Copied" | "Could not copy">("");
  const [barOff, setBarOff] = useState(false);

  const groups = fieldGroups(crop, plan);
  const defs = groups.flatMap((g) => g.f);
  const defOf = (id: FieldId) => defs.find((f) => f.id === id) ?? defsOf(crop).find((f) => f.id === id);
  const uOf = (id: FieldId): Unit | null => {
    const f = defOf(id);
    return f?.u ? UNITS[f.u][unit[id] ?? 0] : null;
  };
  const toBase = (id: FieldId, n: number) => unitToBase(uOf(id), n);
  const show = (id: FieldId, n: number, long = false) => showIn(uOf(id), n, long);

  // ---------- the sum: every box to its base unit ----------
  const x: BaseValues = { useAcres: acres };
  const missing: FieldId[] = [];
  let bad = 0;
  const errs: Partial<Record<FieldId, string>> = {};
  for (const f of defs) {
    if (f.only && (f.only === "acres") !== acres) continue;
    const raw = String(vals[f.id] ?? "").trim();
    const e = check(f, raw);
    if (e) { if (raw === "") missing.push(f.id); else bad++; errs[f.id] = e; }
    else x[f.id] = toBase(f.id, Number(raw));
  }
  // plan by plant spacing: plants in the measured length × the count per plant is the sample count
  const perPlant = countsPlants(crop) ? 1 : x.ppp;
  if (plan && x.row && x.gap && x.sam && perPlant !== undefined) x.til = plantsInLength(x.row, x.gap, x.sam) * perPlant;
  const w = work(crop, x);
  const ok = !missing.length && !bad;
  const fresh = missing.length > 0 && missing.every((i) => i === "til" || i === "gph" || i === "ppp");
  const stale = !plan && ok && !!counted && (Math.abs(counted.bed - (x.bed ?? 0)) > 0.02 || Math.abs(counted.sam - (x.sam ?? 0)) > 0.02);
  const blank = plan ? x.til === undefined : missing.includes("til");
  const plain = plainUnit(crop);
  const G = crop.mode === "grains";

  const basis = bad
    ? "One value is not valid. Correct the marked box to see the estimate."
    : fresh
      ? plan
        ? `Enter ${[missing.includes("ppp") ? `the ${plain} per plant` : "", missing.includes("gph") ? `the ${crop.per}` : ""].filter(Boolean).join(" and ")} to see the potential yield.`
        : `Enter the ${plain} you counted and the ${crop.per} to see the estimate.`
      : missing.length
        ? "A measurement is missing. Fill in the empty box to see the estimate."
        : stale
          ? `The sample size has changed but the count has not. Count the ${plain} again for this size, or the yield will be wrong.`
          : isTheoretical(crop, x)
            ? G
              ? `This is the full, theoretical yield: every one of the ${plain} bears and nothing is lost at harvest. Lower the allowances for a realistic figure.`
              : "This is the full, theoretical yield with no harvest loss. Lower the allowance for a realistic figure."
            : G
              ? `Assumes ${+(x.bear ?? 0).toFixed(1)}% of ${plain} bear a crop and ${+(x.rec ?? 0).toFixed(1)}% is recovered at harvest.`
              : `Assumes ${+(x.rec ?? 0).toFixed(1)}% of the crop is recovered at harvest.`;

  const message = ok
    ? shareMessage(crop, x, w, { stale, plan, show: (id, n) => show(id, n, true), gramsPer1000: (unit.gkg ?? 0) > 0 })
    : plan && Number.isFinite(w.plantsA) && Number.isFinite(w.plantsS)
      ? plantsMessage(crop, x, w, (id, n) => show(id, n, true))
      : "PQNK Crop Calculator";

  // ---------- what the pictures draw: last good values, an example where the count is empty ----------
  const pic: Record<string, number> = {};
  for (const id of ALL_IDS) {
    const f = defOf(id);
    const fallback = id === "til" ? crop.trial[0] : id === "gph" ? crop.trial[1] : f && f.v !== "" ? Number(f.v) : 1;
    pic[id] = x[id] !== undefined ? x[id]! : fallback;
  }
  const picPlants = plantsInLength(pic.row, pic.gap, pic.sam);
  if (x.til === undefined) pic.til = !plan ? crop.trial[0] : picPlants * Math.max(1, Math.min(30, Math.round(crop.trial[0] / picPlants)));
  if (x.gph === undefined) pic.gph = crop.trial[1];
  if (acres) { pic.wid = widthFromAcres(pic.acr); pic.len = pic.wid * 0.9; }
  const sqft = acres ? pic.acr * 43560 : pic.len * pic.wid;

  // ---------- changes ----------
  const put = (id: FieldId, base: number, u: Unit | null) => tidy(unitFromBase(u, base));
  function edited(id: FieldId, next: Vals) {
    setTouched((p) => ({ ...p, [id]: true }));
    if (id === "til") {
      const b = Number(next.bed), s = Number(next.sam);
      setCounted({ bed: toBase("bed", b), sam: toBase("sam", s) });
    }
  }
  function typeIn(id: FieldId, v: string) {
    const next = { ...vals, [id]: v };
    setVals(next);
    setTyped((p) => ({ ...p, [id]: true }));
    edited(id, next);
  }
  /** A number just typed keeps its digits and takes the new unit; a number already there is converted. */
  function changeUnit(id: FieldId, idx: number) {
    const f = defOf(id)!;
    const raw = String(vals[id] ?? "").trim();
    const base = toBase(id, Number(raw));
    const nu = UNITS[f.u!][idx];
    setUnit((p) => ({ ...p, [id]: idx }));
    if (raw !== "" && !typed[id] && Number.isFinite(base)) setVals((p) => ({ ...p, [id]: put(id, base, nu) }));
    setTyped((p) => ({ ...p, [id]: false }));
    setTouched((p) => ({ ...p, [id]: true }));
  }
  function chooseCrop(key: string, keepView = false) {
    const c = cropByKey(key)!;
    setCropKey(key);
    setVals((p) => startVals(c, p));
    setUnit((p) => ({ ...p, gph: undefined, gkg: undefined }));
    setTyped((p) => ({ ...p, gph: false, gkg: false }));
    setTouched({});
    setCounted(key === "wheat" ? { bed: 42, sam: 36 } : null);
    engineRef.current?.cropChanged();
    if (!keepView && view !== "top") setView("bed");
  }
  function choosePlan(to: boolean) {
    if (to === plan) return;
    setPlan(to);
    setTouched({});
    if (view === "field") setView("bed");
  }
  function reset() {
    const c = crop;
    setVals(startVals(c));
    setUnit({}); setTyped({}); setTouched({}); setAcres(false);
    setCounted(c.key === "wheat" ? { bed: 42, sam: 36 } : null);
  }
  function setArea(to: boolean) {
    if (to === acres) return;
    if (to) {
      const a = (toBase("len", Number(vals.len)) * toBase("wid", Number(vals.wid))) / 43560;
      if (a > 0) setVals((p) => ({ ...p, acr: put("acr", +a.toFixed(3), uOf("acr")) }));
    }
    setAcres(to);
  }

  // ---------- prefilled from the address (always feet, acres, inches, grams, grains per kg) ----------
  // ?crop=wheat&count=427&per=80&sample=36&bed=42&furrow=18&length=198&width=220 (or &acres=2) &gpk=20000
  // or, by plant spacing: ?crop=potato&rows=2&spacing=9&per=450 (&perplant= for crops not counted in plants)
  // &bearing=100 &recovery=100 &maund=40. Unknown or non-numeric values are ignored.
  /* eslint-disable react-hooks/set-state-in-effect -- the address is read once after load (static page: reading it
     during render would not match the server HTML) */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if ([...q.keys()].length === 0) return;
    const c = cropByKey(q.get("crop") ?? "") ?? cropByKey("wheat")!;
    const v = startVals(c);
    const map: Record<string, FieldId> = {
      count: "til", per: "gph", sample: "sam", bed: "bed", furrow: "fur", length: "len", width: "wid",
      acres: "acr", gpk: "gkg", bearing: "bear", recovery: "rec", maund: "mnd",
      rows: "row", spacing: "gap", perplant: "ppp",
    };
    for (const [k, id] of Object.entries(map)) {
      const s = q.get(k);
      if (s !== null && s.trim() !== "" && Number.isFinite(Number(s))) v[id] = s.trim();
    }
    setCropKey(c.key);
    setVals(v);
    if (q.get("rows") !== null || q.get("spacing") !== null) setPlan(true);
    if (q.get("acres") !== null && v.acr) setAcres(true);
    setCounted(v.til ? { bed: Number(v.bed), sam: Number(v.sam) } : null);
    if (c.key !== "wheat") setView((p) => (p === "top" ? p : "bed"));
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  // ---------- the 3D pictures: three.js arrives after the form works ----------
  const stageRef = useRef<HTMLDivElement>(null);
  const dimsRef = useRef<SVGSVGElement>(null);
  const overRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const apiRef = useRef<EngineApi | null>(null);
  const setRef = useRef<(id: FieldId, n: number) => void>(() => {});
  const firstView = useRef<View>("field");

  // the handles write into the boxes, in the unit chosen beside each
  useEffect(() => {
    setRef.current = (id, n) => {
      setVals((p) => ({ ...p, [id]: put(id, n, uOf(id)) }));
      setTyped((p) => ({ ...p, [id]: false }));
      setTouched((p) => ({ ...p, [id]: true }));
    };
    firstView.current = cropKey === "wheat" ? "field" : "bed";
  });

  const onNote = useCallback((t: string) => setNote(t), []);
  useEffect(() => {
    let gone = false;
    let made: Engine | null = null;
    // load after the first paint so the form is usable first
    const start = () => Promise.all([import("three"), import("@/components/yield/field3dEngine")]).then(([T, mod]) => {
      if (gone || !stageRef.current || !dimsRef.current || !overRef.current) return;
      made = mod.createEngine(T, { stage: stageRef.current, dims: dimsRef.current, over: overRef.current }, () => apiRef.current!);
      if (!made) { setHas3d(false); return; }
      engineRef.current = made;
      setHas3d(true);
      setView(firstView.current);
    }).catch(() => { if (!gone) setHas3d(false); });
    const t = window.setTimeout(start, 50);
    return () => {
      gone = true;
      window.clearTimeout(t);
      made?.dispose();
      engineRef.current = null;
    };
  }, []);

  // every render: hand the engine the current values, and redraw
  useEffect(() => {
    apiRef.current = {
      good: pic, crop, acres, blank, plan: plan ? { rows: pic.row, gap: pic.gap, plants: picPlants } : undefined,
      show: (id, n) => show(id, n),
      step: (id) => { const u = uOf(id); return u && !u.inverse ? u.step * u.factor : 0; },
      set: (id, n) => setRef.current(id, n),
      note: onNote,
    };
    engineRef.current?.changed();
  });
  useEffect(() => { engineRef.current?.show(view === "top" ? null : view); }, [view, has3d]);

  // phones: hide the bottom bar while the result itself is on screen
  const resRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = resRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setBarOff(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  async function copy() {
    let m: "Copied" | "Could not copy" = "Copied";
    try {
      try {
        await navigator.clipboard.write([new ClipboardItem({
          "text/plain": new Blob([message], { type: "text/plain" }),
          "text/html": new Blob([richMessage(message)], { type: "text/html" }),
        })]);
      } catch {
        await navigator.clipboard.writeText(message);
      }
    } catch { m = "Could not copy"; }
    setCopied(m);
    window.setTimeout(() => setCopied(""), 1800);
  }

  // ---------- pieces ----------
  const box = (f: FieldDef) => {
    const quiet = !touched[f.id] && String(vals[f.id] ?? "") === "";
    const e = errs[f.id] && !quiet ? errs[f.id] : "";
    const u = uOf(f.id);
    const label = f.u === "grain" && u?.label ? u.label : f.label;
    const equals = !errs[f.id] && f.u && (unit[f.id] ?? 0) > 0 && x[f.id] !== undefined
      ? `Equals ${showIn(UNITS[f.u][0], +x[f.id]!.toFixed(2), true)}. ` : "";
    const beds = f.id === "wid" && !errs.wid && !errs.bed && !errs.fur && x.wid && x.bed && x.fur
      ? `${bedsText(bedsAcross(x.wid, x.bed, x.fur))}. `
      : f.id === "acr" && !errs.acr && !errs.bed && !errs.fur && x.acr && x.bed && x.fur
        ? `About ${bedsText(bedsAcross(widthFromAcres(x.acr), x.bed, x.fur))} if the field is nearly square. ` : "";
    const input = (
      <div className={`flex items-center overflow-hidden rounded-[10px] border-[1.5px] bg-cream focus-within:border-primary focus-within:shadow-[0_0_0_3px_rgba(47,82,51,0.15)] ${e ? "border-[#b3261e]" : "border-[#cfc7b3]"}`}>
        <input id={`yc-${f.id}`} type="number" inputMode="decimal" step="any" min={0} max={f.pct ? 100 : undefined}
          value={vals[f.id] ?? ""} onChange={(ev) => typeIn(f.id, ev.target.value)}
          aria-invalid={!!e} aria-describedby={`yc-h-${f.id}`}
          className="h-[46px] w-full min-w-0 flex-1 bg-transparent px-3 text-lg font-semibold tabular-nums text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:hidden" />
        {f.u ? (
          <select aria-label={`${label}, unit`} value={unit[f.id] ?? 0} onChange={(ev) => changeUnit(f.id, Number(ev.target.value))}
            className="h-[46px] max-w-[58%] flex-none cursor-pointer border-l-[1.5px] border-[#cfc7b3] bg-[#e9ebe1] px-2.5 text-[15px] font-semibold text-primary-dark outline-none hover:bg-[#dde2d0]">
            {UNITS[f.u].map((uu, i) => <option key={uu.name} value={i}>{uu.name}</option>)}
          </select>
        ) : (
          <span className="flex-none pr-3 text-sm text-ink-soft">{f.unit}</span>
        )}
      </div>
    );
    return (
      <div key={f.id} className={f.pct ? "" : ""}>
        <label htmlFor={`yc-${f.id}`} className="mb-1 block text-[15px] font-semibold text-primary-dark">{label}</label>
        {f.pct ? (
          <div className="grid grid-cols-[1fr_104px] items-center gap-3.5">
            <input type="range" min={0} max={100} step={1} aria-label={`${label}, slider`}
              value={Number.isFinite(Number(vals[f.id])) && vals[f.id] !== "" ? Math.min(100, Math.max(0, Number(vals[f.id]))) : 100}
              onChange={(ev) => typeIn(f.id, ev.target.value)} className="h-11 w-full accent-primary-dark" />
            {input}
          </div>
        ) : input}
        <p id={`yc-h-${f.id}`} className={`mt-1 text-sm leading-snug ${e ? "font-semibold text-[#a3211a]" : "text-ink-soft"}`}>
          {e || `${equals}${beds}${f.hint ?? ""}`}
        </p>
      </div>
    );
  };

  const sqLine = (
    <><b className="font-heading text-2xl font-extrabold tabular-nums text-primary-dark">{fmtNum(sqft, 0)} sq ft</b></>
  );
  const views: { id: View; label: string }[] = [
    { id: "field", label: "Whole field in 3D" }, { id: "bed", label: "Crop close-up in 3D" }, { id: "top", label: "Top view" },
  ];
  const steps = workingSteps(crop, acres, plan);
  // the working is shown as far as the boxes allow: steps with a missing number print a dash
  const early = new Set<string>(["area", "acres", "hectares", "share", "bedA", "samA", "sec", ...(plan ? ["pitch", "rowIn", "plants", "plantsA", "plantsS"] : [])]);
  const acresNot1 = fmtNum(w.acres, 2) !== "1.00";
  const plantsOk = plan && Number.isFinite(w.plantsA);
  // comparison: the rows and distances around the ones entered
  const cmpRows = plantsOk ? [0, 1, 2].map((i) => Math.max(1, x.row! - 1) + i) : [];
  const cmpGaps = plantsOk
    ? [...GAPS.filter((g) => g < x.gap! - 0.01).slice(-2), x.gap!, ...GAPS.filter((g) => g > x.gap! + 0.01).slice(0, 2)] : [];
  const tips = [
    ...(plan
      ? [
          "Plants per acre assume every planting place has a living plant. Lower the count per plant if there are gaps.",
          "Plants do not yield the same at every distance: closer plants usually carry less each, and wider plants more. Use a figure from plants grown at a similar distance.",
        ]
      : ["The sample must cover the full width of the bed top.", "Count in several places and use the average, not the best patch."]),
    "The field size is the gross area, furrows included; headlands and uneven edges are not taken off.",
    "100% in the allowances gives the full, theoretical yield.",
    ...(G ? ["For grain crops, weighing 1,000 of your own grains is better than the typical figure."] : []),
    ...(crop.key === "wheat" && !plan ? ["The starting values are Asif Sharif’s wheat example. Replace them with your own count."] : []),
  ];

  return (
    <div>
      {/* page head with the crop choice */}
      <section className="border-b border-border bg-[#e9ebe1]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-x-10 gap-y-5 px-4 pb-6 pt-8 sm:px-6">
          <div className="min-w-0 flex-[1_1_380px]">
            <h1 className="text-[clamp(32px,4.4vw,42px)] font-extrabold leading-tight text-primary-dark">Crop Yield Calculator</h1>
            <p className="mt-2 max-w-[44em] text-lg text-ink-soft">Count the {plain} in one small sample to estimate your yield, or find how many plants fit in one acre.</p>
          </div>
          <div className="w-full min-w-0 md:w-auto md:flex-[0_1_372px]">
            <label htmlFor="yc-crop" className="mb-1.5 block text-[15px] font-semibold text-primary-dark">Choose your crop</label>
            <div className="relative">
              <select id="yc-crop" value={cropKey} onChange={(e) => chooseCrop(e.target.value)}
                className="h-[54px] w-full cursor-pointer appearance-none rounded-xl border-[1.5px] border-primary bg-card pl-4 pr-12 text-lg font-bold text-primary-dark outline-none focus-visible:ring-2 focus-visible:ring-primary/30">
                {CROP_GROUPS.map((g) => (
                  <optgroup key={g} label={g}>
                    {CROP_PRESETS.filter((c) => c.group === g).map((c) => <option key={c.key} value={c.key}>{cropLabel(c)}</option>)}
                  </optgroup>
                ))}
              </select>
              <svg className="pointer-events-none absolute right-4 top-[17px] w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7" /></svg>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-6xl items-start gap-7 px-4 pb-24 pt-7 sm:px-6 min-[941px]:grid-cols-[minmax(0,1fr)_372px] min-[941px]:pb-12">
          <div className="min-w-0">
            {/* pictures */}
            <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Picture">
              {views.filter((v) => v.id === "top" || has3d).map((v) => (
                <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)}
                  className={`min-h-11 rounded-full border-[1.5px] px-[18px] text-[15px] font-semibold transition ${view === v.id ? "border-primary bg-primary text-white" : "border-[#c9c2ae] text-ink-soft hover:border-primary"}`}>
                  {v.label}
                </button>
              ))}
            </div>
            <div ref={stageRef} hidden={view === "top"}
              className="yc-stage relative aspect-[1.62] min-h-[330px] w-full cursor-grab touch-pan-y select-none overflow-hidden rounded-2xl bg-[#cfe3e6]">
              <svg ref={dimsRef} className="yc-dims pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
              <div ref={overRef} className="pointer-events-none absolute inset-0" />
              <div className="yc-zoom absolute right-3 top-3 z-[3] flex gap-1.5">
                <button type="button" aria-label="Zoom in" onClick={() => engineRef.current?.zoomIn()} className="h-11 min-w-11 rounded-[10px] bg-cream px-3 text-[15px] text-primary-dark shadow hover:bg-white">+</button>
                <button type="button" aria-label="Zoom out" onClick={() => engineRef.current?.zoomOut()} className="h-11 min-w-11 rounded-[10px] bg-cream px-3 text-[15px] text-primary-dark shadow hover:bg-white">−</button>
                <button type="button" onClick={() => engineRef.current?.reset()} className="h-11 rounded-[10px] bg-cream px-3 text-[15px] text-primary-dark shadow hover:bg-white">Reset view</button>
              </div>
            </div>
            {view === "top" && (
              <TopView cropKey={crop.key} bed={pic.bed} fur={pic.fur} sam={pic.sam} til={pic.til} tag={crop.tag} blank={blank}
                plan={plan ? { rows: pic.row, gap: pic.gap, plants: +picPlants.toFixed(1) } : undefined}
                show={(id, n) => show(id, n)} onCaption={onNote} />
            )}
            <p className="mx-0.5 mt-3 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 font-semibold text-primary-dark">
              <span>Total field area:</span> {sqLine} <span>({fmtNum(sqft / 43560, 2)} {fmtNum(sqft / 43560, 2) === "1.00" ? "acre" : "acres"})</span>
            </p>
            <p className="mx-0.5 mt-2 text-sm text-ink-soft">{note}</p>

            {/* how to start: a count from the field, or the author's plants-per-acre sheet (2026-12-22) */}
            <h2 id="yc-which" className="mt-7 text-xl font-bold text-primary-dark">Which calculator do you need?</h2>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2" role="group" aria-labelledby="yc-which">
              {[
                { v: false, l: "Yield calculator", s: "My crop is growing. How much will I harvest?" },
                { v: true, l: "Plants per acre calculator", s: "How many plants fit in one acre, and what can they yield?" },
              ].map((o) => (
                <button key={o.l} type="button" aria-pressed={plan === o.v} onClick={() => choosePlan(o.v)}
                  className={`flex items-start gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition ${plan === o.v ? "border-primary bg-primary text-white" : "border-primary bg-card text-primary-dark hover:bg-[#e9ebe1]"}`}>
                  <span aria-hidden="true" className={`mt-1 grid h-5 w-5 flex-none place-items-center rounded-full border-2 ${plan === o.v ? "border-white" : "border-primary"}`}>
                    {plan === o.v && <span className="h-2.5 w-2.5 rounded-full bg-white" />}
                  </span>
                  <span>
                    <span className="block text-lg font-bold leading-snug">{o.l}</span>
                    <span className={`mt-0.5 block text-[15px] leading-snug ${plan === o.v ? "text-white/90" : "text-ink-soft"}`}>{o.s}</span>
                  </span>
                </button>
              ))}
            </div>

            {/* the boxes */}
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
              onFocus={(e) => {
                const id = (e.target as HTMLElement).id?.replace(/^yc-/, "") as FieldId;
                const want = VIEW_OF[id];
                if (want && view !== "top" && want !== view) setView(want);
              }}>
              {groups.map((g) => (
                <Card key={g.title} title={g.title} wide={g.wide}>
                  {g.area && (
                    <div className="flex gap-1 rounded-[10px] bg-[#e9ebe1] p-1" role="group" aria-label="How to enter the field size">
                      {[{ v: false, l: "Length and width" }, { v: true, l: "Total area" }].map((o) => (
                        <button key={o.l} type="button" aria-pressed={acres === o.v} onClick={() => setArea(o.v)}
                          className={`min-h-11 flex-1 rounded-lg px-1.5 text-[15px] font-semibold ${acres === o.v ? "bg-card text-primary-dark shadow" : "text-ink-soft"}`}>{o.l}</button>
                      ))}
                    </div>
                  )}
                  {g.f.filter((f) => !f.only || (f.only === "acres") === acres).map(box)}
                  {g.area && (
                    <p className="flex flex-wrap items-baseline justify-between gap-x-2.5 border-t border-border pt-3 font-semibold text-primary-dark">
                      <span>Total area</span> {sqLine}
                    </p>
                  )}
                  {plan && g.f.some((f) => f.id === "gap") && (
                    <dl aria-live="polite" className="grid gap-1.5 border-t border-border pt-3 text-primary-dark [&>div]:flex [&>div]:flex-wrap [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-x-2.5 [&_dd]:font-heading [&_dd]:text-2xl [&_dd]:font-extrabold [&_dd]:tabular-nums [&_dt]:font-semibold">
                      <div><dt>Plants per acre</dt><dd>{plantsOk ? fmtNum(w.plantsA, 0) : "–"}</dd></div>
                      <div><dt>Plants in {x.sam ? show("sam", x.sam, true) : "the measured length"} of bed</dt><dd>{Number.isFinite(w.plantsS) ? fmtNum(w.plantsS, w.plantsS % 1 > 0.049 && w.plantsS % 1 < 0.951 ? 1 : 0) : "–"}</dd></div>
                    </dl>
                  )}
                </Card>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-sm text-ink-soft">
              <button type="button" onClick={reset}
                className="rounded-full border-[1.5px] border-primary px-[18px] py-3 text-base font-semibold text-primary hover:bg-[#e9ebe1]">
                {crop.key === "wheat" && !plan ? "Reset to example" : "Clear and start again"}
              </button>
              <span>{crop.key === "wheat" && !plan ? "Starting values are Asif Sharif’s wheat example." : "Field and bed sizes stay as you set them when you change crop."}</span>
            </div>
          </div>

          {/* result */}
          <aside ref={resRef} id="yc-result" aria-live="polite"
            className="relative isolate overflow-hidden rounded-2xl bg-primary-dark text-cream min-[941px]:sticky min-[941px]:top-28">
            <div role="img" aria-label={`${crop.drawn ? "Drawing of" : "Photo of"} ${crop.key.startsWith("custom") ? "a crop" : crop.name} in the field`}
              className="absolute inset-x-0 top-0 -z-10 h-[330px] bg-cover bg-center transition-[background-image] duration-300 after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgba(18,37,22,.12),rgba(18,37,22,.5)_40%,rgba(30,55,34,.88)_78%,#1e3722)]"
              style={{ backgroundImage: `url(${crop.image})` }} />
            <div className="px-[22px] pb-[22px] pt-24">
              <h2 className="text-[19px] font-bold text-cream [text-shadow:0_1px_10px_#000a]">{plan ? (crop.low ? `Potential ${crop.low} yield` : "Potential yield") : crop.low ? `Estimated ${crop.low} yield` : "Estimated yield"}</h2>
              <p className="mt-3 font-heading text-[clamp(56px,6vw,68px)] font-extrabold leading-none tabular-nums [overflow-wrap:anywhere] [text-shadow:0_1px_10px_#000a]">{ok ? fmtNum(w.mpa, 1) : "–"}</p>
              <p className="mt-1 text-lg font-semibold [text-shadow:0_1px_10px_#000a]">maunds of {crop.produce} per acre</p>
              <p className={`mt-4 rounded-[10px] px-3 py-2.5 text-[14.5px] leading-snug ${stale ? "bg-[#e0a868] font-semibold text-[#2a1a08]" : "bg-[rgba(18,37,22,0.72)]"}`}>{basis}</p>

              <table className="mt-4 w-full text-[15px] tabular-nums">
                <caption className="sr-only">Yield per acre and per hectare</caption>
                <thead>
                  <tr className="text-[#dcdccf]">
                    <th className="py-1 text-left font-semibold">Yield</th>
                    <th className="py-1 text-right font-semibold">per acre</th>
                    <th className="py-1 text-right font-semibold">per hectare</th>
                  </tr>
                </thead>
                <tbody className="[&_td]:border-t [&_td]:border-white/15 [&_td]:py-2.5">
                  <tr><td className="text-[#dcdccf]">Maunds</td><td className="text-right text-lg font-bold">{ok ? fmtNum(w.mpa, 1) : "–"}</td><td className="text-right text-lg font-bold">{ok ? fmtNum(w.mpa * HA_PER_ACRE_INV, 1) : "–"}</td></tr>
                  <tr><td className="text-[#dcdccf]">Kilograms</td><td className="text-right text-lg font-bold">{ok ? fmtNum(w.kpa, 0) : "–"}</td><td className="text-right text-lg font-bold">{ok ? fmtNum(w.kph, 0) : "–"}</td></tr>
                  <tr><td className="text-[#dcdccf]">Tonnes</td><td className="text-right text-lg font-bold">{ok ? fmtNum(w.tpaT, 2) : "–"}</td><td className="text-right text-lg font-bold">{ok ? fmtNum(w.tha, 2) : "–"}</td></tr>
                </tbody>
              </table>
              <dl className="mt-1 [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&>div]:gap-3 [&>div]:border-t [&>div]:border-white/15 [&>div]:py-2.5">
                <div><dt className="text-[15px] text-[#dcdccf]">Whole field ({ok ? `${fmtNum(w.acres, 2)} acres, ${fmtNum(w.hectares, 2)} ha` : "–"})</dt><dd className="text-right text-lg font-bold">{ok ? fmtNum(w.m1, 1) : "–"} <small className="text-[13.5px] font-medium text-[#dcdccf]">maunds</small></dd></div>
                <div><dt className="text-[15px] text-[#dcdccf]">Whole field weight</dt><dd className="text-right text-lg font-bold">{ok ? `${fmtNum(w.kg1, 0)}` : "–"} <small className="text-[13.5px] font-medium text-[#dcdccf]">kg{ok ? ` (${fmtNum(w.kg1 / 1000, 2)} t)` : ""}</small></dd></div>
                {plan && <div><dt className="text-[15px] text-[#dcdccf]">Plants per acre</dt><dd className="text-right text-lg font-bold">{plantsOk ? fmtNum(w.plantsA, 0) : "–"}</dd></div>}
                {plan && acresNot1 && <div><dt className="text-[15px] text-[#dcdccf]">Plants in the field</dt><dd className="text-right text-lg font-bold">{plantsOk ? fmtNum(w.plants, 0) : "–"}</dd></div>}
                {!(plan && countsPlants(crop)) && <div><dt className="text-[15px] text-[#dcdccf]">{cap(plain)} per acre</dt><dd className="text-right text-lg font-bold">{ok ? fmtNum(w.tpa, 0) : "–"}</dd></div>}
              </dl>
              <div className="mt-3.5 flex gap-2.5">
                <button type="button" onClick={copy} disabled={!ok && !(plantsOk && x.sam)}
                  className="flex-1 rounded-full border-[1.5px] border-cream bg-cream px-2 py-3 text-[15px] font-semibold text-primary-dark transition hover:bg-white disabled:opacity-50">
                  {copied || "Copy result"}
                </button>
                <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
                  className="flex-1 rounded-full border-[1.5px] border-cream px-2 py-3 text-center text-[15px] font-semibold text-cream transition hover:bg-white/10">
                  WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* phones: the result is below the boxes, so a bar at the foot of the screen shows the estimate while typing */}
      <a href="#yc-result" onClick={(e) => { e.preventDefault(); resRef.current?.scrollIntoView({ block: "center" }); }}
        className={`fixed inset-x-0 bottom-0 z-40 items-center justify-between gap-3 bg-primary-dark px-4 pb-[calc(10px+env(safe-area-inset-bottom,0px))] pt-2.5 text-[15px] text-cream no-underline min-[941px]:hidden ${barOff ? "hidden" : "flex"}`}>
        <span>{plan ? (ok ? "Potential yield" : "Plants per acre") : "Estimated yield"}</span>
        {plan && !ok ? <b className="font-heading text-2xl font-extrabold">{plantsOk ? fmtNum(w.plantsA, 0) : "–"}</b> : <span><b className="font-heading text-2xl font-extrabold">{ok ? fmtNum(w.mpa, 1) : "–"}</b> maunds / acre</span>}
      </a>

      {plantsOk && (
        <section className="border-t border-border bg-[#e9ebe1]">
          <div className="mx-auto max-w-6xl px-4 py-11 sm:px-6">
            <h2 className="text-[28px] font-extrabold text-primary-dark">Compare rows and plant spacing</h2>
            <p className="mt-2 max-w-[52em] text-ink-soft">
              Plants per acre on beds {+w.pitch.toFixed(1)} inches from furrow centre to furrow centre{ok ? `, with the potential yield in maunds per acre if every plant carries the same crop as you entered` : `. Fill in the empty boxes above to see the potential yield too`}. Your own choice is marked. Closer plants usually carry less each, so check the count per plant before trusting the closest spacings.
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full min-w-[340px] text-right tabular-nums">
                <thead>
                  <tr className="bg-primary text-white">
                    <th scope="col" className="px-3 py-3 text-left font-semibold sm:px-5">Plant to plant</th>
                    {cmpRows.map((r) => <th key={r} scope="col" className="px-3 py-3 font-semibold sm:px-5">{r === 1 ? "1 row" : `${r} rows`}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {cmpGaps.map((g) => (
                    <tr key={g} className="border-t border-border">
                      <th scope="row" className="whitespace-nowrap px-3 py-3 text-left font-semibold text-primary-dark sm:px-5">{show("gap", g)}</th>
                      {cmpRows.map((r) => {
                        const p = plantsPerAcre(r, g, w.pitch), mine = r === x.row && g === x.gap;
                        return (
                          <td key={r} className={`px-3 py-3 sm:px-5 ${mine ? "bg-[#f3dfc2]" : ""}`}>
                            <b className="text-lg font-bold text-ink">{fmtNum(p, 0)}</b>{mine && <span className="sr-only"> (your choice)</span>}
                            {ok && <small className="block text-[14px] text-ink-soft">{fmtNum((w.mpa * p) / w.plantsA, 1)} maunds</small>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-11 sm:px-6">
          <h2 className="text-[28px] font-extrabold text-primary-dark">How the estimate is worked out</h2>
          <div className="mt-6 grid gap-x-12 gap-y-7 md:grid-cols-2">
            {steps.map((g, gi) => (
              <div key={gi}>
                <h3 className="border-b-2 border-primary pb-2 text-[19px] font-bold text-primary-dark">{g.title}</h3>
                <ol>
                  {g.s.map((s) => {
                    const v = w[s.id];
                    const shown = !ok && !early.has(s.id)
                      ? "–" : s.d === "%" ? (Number.isFinite(v) ? `${(v * 100).toFixed(1)}%` : "–") : fmtNum(v, s.d);
                    return (
                      <li key={s.id} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 border-b border-border py-2.5">
                        <b className="font-semibold text-ink">{s.label}</b>
                        <output className="col-start-2 row-span-2 row-start-1 self-center text-right font-bold tabular-nums text-ink">
                          {shown}<small className="block text-[13.5px] font-medium text-ink-soft">{s.unit}</small>
                        </output>
                        <em className="col-start-1 text-sm not-italic text-ink-soft">{s.how}</em>
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-11 sm:px-6">
          <h2 className="text-[28px] font-extrabold text-primary-dark">Before you trust the number</h2>
          <ul className="mt-5 grid gap-x-12 gap-y-3 md:grid-cols-2">
            {tips.map((s) => <li key={s} className="flex gap-3 text-ink"><Leaf />{s}</li>)}
          </ul>
        </div>
      </section>
    </div>
  );
}
