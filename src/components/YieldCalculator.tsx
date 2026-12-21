"use client";

import { useEffect, useState, type ReactNode } from "react";
import FieldViews from "@/components/yield/FieldViews";
import {
  CROP_PRESETS, HA_PER_ACRE_INV, SQ_FT_PER_ACRE, WHEAT_EXAMPLE, calculateYield, type YieldInputs,
} from "@/lib/content/yieldCalculator";

// Crop Yield Calculator: the author's wheat sheet, for any crop (logic in src/lib/content/yieldCalculator.ts).
// Layout after the design the author chose on 2026-12-21: crop choice in the page head, field pictures, input
// cards, a result card with the crop's photo, the working, and the checks. Further additions: metric units,
// kg and tonnes per acre and per hectare, copy / WhatsApp with a link that reopens the same numbers.

type Field = Exclude<keyof YieldInputs, "mode" | "useAcres">;
type Texts = Record<Field, string>;
type LenUnit = "ft" | "m";
type InUnit = "in" | "cm";
type AreaUnit = "acres" | "ha";
type SeedUnit = "perkg" | "g1000";

const toTexts = (i: YieldInputs): Texts => ({
  fieldLengthFt: String(i.fieldLengthFt), fieldWidthFt: String(i.fieldWidthFt), fieldAcres: String(i.fieldAcres),
  bedTopIn: String(i.bedTopIn), furrowIn: String(i.furrowIn), sampleLengthIn: String(i.sampleLengthIn),
  unitsCounted: String(i.unitsCounted), perUnit: String(i.perUnit), grainsPerKg: String(i.grainsPerKg),
  bearingPct: String(i.bearingPct), recoveryPct: String(i.recoveryPct), maundKg: String(i.maundKg),
});

const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/,/g, "")));
const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const round = (n: number, d: number) => String(Number(n.toFixed(d)));
const FT_PER_M = 3.28084;
const CM_PER_IN = 2.54;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plain = (s: string) => s.split(" (")[0];

// ---------- small pieces ----------
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-sm">
      <legend className="sr-only">{title}</legend>
      <h3 className="mb-4 text-xl font-bold text-primary-dark" aria-hidden="true">{title}</h3>
      <div className="flex flex-col gap-4">{children}</div>
    </fieldset>
  );
}

function NumBox({
  id, label, value, onChange, hint, unit, units, onUnit,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void; hint?: string;
  unit?: string; units?: { v: string; l: string }[]; onUnit?: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-primary-dark">{label}</label>
      <div className="mt-1 flex overflow-hidden rounded-xl border border-border bg-[#f7f4ec] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/25">
        <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-lg text-ink outline-none" />
        {units && onUnit ? (
          <select aria-label={`${label}: unit`} value={unit} onChange={(e) => onUnit(e.target.value)}
            className="border-l border-border bg-[#efebe0] px-2 text-sm font-semibold text-primary-dark outline-none">
            {units.map((u) => <option key={u.v} value={u.v}>{u.l}</option>)}
          </select>
        ) : (
          unit && <span className="flex items-center px-3 text-sm text-ink-soft">{unit}</span>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

function Slider({ id, label, value, onChange, hint }: { id: string; label: string; value: string; onChange: (v: string) => void; hint: string }) {
  const n = num(value);
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-primary-dark">{label}</label>
      <div className="mt-2 flex items-center gap-3">
        <input type="range" min={0} max={100} step={1} value={Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 100}
          onChange={(e) => onChange(e.target.value)} aria-label={label} className="flex-1 accent-primary-dark" />
        <div className="flex w-24 overflow-hidden rounded-xl border border-border bg-[#f7f4ec]">
          <input id={id} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)}
            className="min-w-0 flex-1 bg-transparent px-2 py-2 text-right text-base outline-none" />
          <span className="flex items-center pr-2 text-sm text-ink-soft">%</span>
        </div>
      </div>
      <p className="mt-1 text-xs text-ink-soft">{hint}</p>
    </div>
  );
}

function Leaf() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" className="mt-1 flex-none">
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="#6f9a3f" />
      <path d="M4 20L14 10" stroke="#fffdf7" strokeWidth="1.6" />
    </svg>
  );
}

// ---------- the calculator ----------
export default function YieldCalculator() {
  const [cropKey, setCropKey] = useState("wheat");
  const [useAcres, setUseAcres] = useState(false);
  const [t, setT] = useState<Texts>(toTexts(WHEAT_EXAMPLE));
  const [lenU, setLenU] = useState<LenUnit>("ft");
  const [areaU, setAreaU] = useState<AreaUnit>("acres");
  const [bedU, setBedU] = useState<InUnit>("in");
  const [sampU, setSampU] = useState<InUnit>("in");
  const [seedU, setSeedU] = useState<SeedUnit>("perkg");
  const [copied, setCopied] = useState(false);
  const crop = CROP_PRESETS.find((c) => c.key === cropKey)!;
  const set = (k: Field) => (v: string) => setT((p) => ({ ...p, [k]: v }));

  // Prefill from the address (always in feet, inches, acres, grains per kg), so Ask PQNK or a shared link
  // can open the farmer's own numbers: ?crop=wheat&count=427&per=80&sample=36&bed=42&furrow=18&length=198&width=220
  // (or &acres=2) &gpk=20000 &bearing=100 &recovery=100 &maund=40. Unknown or non-numeric values are ignored.
  /* eslint-disable react-hooks/set-state-in-effect -- the address is read once after load (static page: reading it
     during render would not match the server HTML) */
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if ([...q.keys()].length === 0) return;
    const c = CROP_PRESETS.find((x) => x.key === q.get("crop"));
    if (c) {
      setCropKey(c.key);
      if (c.key !== "wheat") setT((p) => ({ ...p, unitsCounted: "", perUnit: "", grainsPerKg: c.grainsPerKg ? String(c.grainsPerKg) : p.grainsPerKg }));
    }
    const map: Record<string, Field> = {
      count: "unitsCounted", per: "perUnit", sample: "sampleLengthIn", bed: "bedTopIn", furrow: "furrowIn",
      length: "fieldLengthFt", width: "fieldWidthFt", acres: "fieldAcres", gpk: "grainsPerKg",
      bearing: "bearingPct", recovery: "recoveryPct", maund: "maundKg",
    };
    const upd: Partial<Texts> = {};
    for (const [k, f] of Object.entries(map)) {
      const v = q.get(k);
      if (v !== null && Number.isFinite(num(v))) upd[f] = v;
    }
    setT((p) => ({ ...p, ...upd }));
    if (upd.fieldAcres !== undefined) setUseAcres(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  function chooseCrop(key: string) {
    const c = CROP_PRESETS.find((x) => x.key === key)!;
    setCropKey(key);
    setSeedU("perkg");
    if (key === "wheat") setT((p) => ({ ...p, unitsCounted: "427", perUnit: "80", grainsPerKg: "20000" }));
    // the counts are always the farmer's own: only the seed size has a typical value
    else setT((p) => ({ ...p, unitsCounted: "", perUnit: "", grainsPerKg: c.grainsPerKg ? String(c.grainsPerKg) : p.grainsPerKg }));
  }

  function resetExample() {
    setCropKey("wheat"); setUseAcres(false); setT(toTexts(WHEAT_EXAMPLE));
    setLenU("ft"); setAreaU("acres"); setBedU("in"); setSampU("in"); setSeedU("perkg");
  }

  // unit switches convert what is in the boxes
  const conv = (keys: Field[], f: (n: number) => number, d: number) =>
    setT((p) => {
      const o = { ...p };
      for (const k of keys) { const n = num(p[k]); if (Number.isFinite(n)) o[k] = round(f(n), d); }
      return o;
    });
  function changeLenU(u: LenUnit) { if (u !== lenU) { conv(["fieldLengthFt", "fieldWidthFt"], u === "m" ? (n) => n / FT_PER_M : (n) => n * FT_PER_M, u === "m" ? 1 : 0); setLenU(u); } }
  function changeAreaU(u: AreaUnit) { if (u !== areaU) { conv(["fieldAcres"], u === "ha" ? (n) => n / HA_PER_ACRE_INV : (n) => n * HA_PER_ACRE_INV, 4); setAreaU(u); } }
  function changeBedU(u: InUnit) { if (u !== bedU) { conv(["bedTopIn", "furrowIn"], u === "cm" ? (n) => n * CM_PER_IN : (n) => n / CM_PER_IN, u === "cm" ? 0 : 1); setBedU(u); } }
  function changeSampU(u: InUnit) { if (u !== sampU) { conv(["sampleLengthIn"], u === "cm" ? (n) => n * CM_PER_IN : (n) => n / CM_PER_IN, u === "cm" ? 0 : 1); setSampU(u); } }
  function changeSeedU(u: SeedUnit) { if (u !== seedU) { conv(["grainsPerKg"], (n) => (n > 0 ? 1e6 / n : n), u === "g1000" ? 1 : 0); setSeedU(u); } }

  // everything to feet, inches, acres and grains per kg for the sum
  const inputs: YieldInputs = {
    mode: crop.mode,
    useAcres,
    fieldLengthFt: num(t.fieldLengthFt) * (lenU === "m" ? FT_PER_M : 1),
    fieldWidthFt: num(t.fieldWidthFt) * (lenU === "m" ? FT_PER_M : 1),
    fieldAcres: num(t.fieldAcres) * (areaU === "ha" ? HA_PER_ACRE_INV : 1),
    bedTopIn: num(t.bedTopIn) / (bedU === "cm" ? CM_PER_IN : 1),
    furrowIn: num(t.furrowIn) / (bedU === "cm" ? CM_PER_IN : 1),
    sampleLengthIn: num(t.sampleLengthIn) / (sampU === "cm" ? CM_PER_IN : 1),
    unitsCounted: num(t.unitsCounted),
    perUnit: num(t.perUnit),
    grainsPerKg: seedU === "g1000" ? (num(t.grainsPerKg) > 0 ? 1e6 / num(t.grainsPerKg) : NaN) : num(t.grainsPerKg),
    bearingPct: crop.mode === "grains" ? num(t.bearingPct) : 100, // weighed produce: only what is there is weighed
    recoveryPct: num(t.recoveryPct),
    maundKg: num(t.maundKg),
  };
  const r = calculateYield(inputs); // cheap: worked out afresh on every change

  const unitCap = cap(crop.unit);
  const unitPlain = plain(crop.unit);
  const unitPlainCap = cap(unitPlain);
  const produceCap = cap(crop.produce);
  const fmtLen = (ft: number) => (lenU === "m" ? `${fmt(ft / FT_PER_M, 1)} m` : `${fmt(ft)} ft`);
  const fmtIn = (inch: number) => (bedU === "cm" ? `${fmt(inch * CM_PER_IN)} cm` : `${fmt(inch, inch % 1 ? 1 : 0)} in.`);

  // field shape for the pictures: given as area, drawn as a square
  const okNum = (n: number, d: number) => (Number.isFinite(n) && n > 0 ? n : d);
  const sideFt = Math.sqrt(okNum(inputs.fieldAcres, 1) * SQ_FT_PER_ACRE);
  const picL = useAcres ? sideFt : okNum(inputs.fieldLengthFt, 198);
  const picW = useAcres ? sideFt : okNum(inputs.fieldWidthFt, 220);

  // the link that reopens these numbers (always in feet, inches, acres, grains per kg)
  function shareUrl() {
    const q = new URLSearchParams({ crop: cropKey });
    const add = (k: string, v: number, d = 2) => { if (Number.isFinite(v)) q.set(k, round(v, d)); };
    if (useAcres) add("acres", inputs.fieldAcres, 2); else { add("length", inputs.fieldLengthFt, 1); add("width", inputs.fieldWidthFt, 1); }
    add("bed", inputs.bedTopIn, 1); add("furrow", inputs.furrowIn, 1); add("sample", inputs.sampleLengthIn, 1);
    add("count", inputs.unitsCounted); add("per", inputs.perUnit);
    if (crop.mode === "grains") { add("gpk", inputs.grainsPerKg, 0); add("bearing", inputs.bearingPct); }
    add("recovery", inputs.recoveryPct);
    if (inputs.maundKg !== 40) add("maund", inputs.maundKg);
    return `https://pedaver.com/yield-calculator/?${q.toString()}`;
  }
  function resultText() {
    if (!r.ok) return "";
    return [
      "Crop Yield Calculator, pedaver.com",
      `${crop.name}: about ${fmt(r.maundsPerAcre, 1)} maunds per acre`,
      `${fmt(r.kgPerAcre)} kg per acre (${fmt(r.kgPerAcre / 1000, 2)} tonnes) | ${fmt(r.kgPerHectare)} kg per hectare (${fmt(r.tonnesPerHectare, 2)} tonnes)`,
      `Whole field, ${fmt(r.acres, 2)} acres: ${fmt(r.maundsField, 1)} maunds, ${fmt(r.kgField)} kg`,
      `Count: ${fmt(inputs.unitsCounted)} ${unitPlain} in ${fmtIn(inputs.sampleLengthIn)} of a ${fmtIn(inputs.bedTopIn)} bed`,
      shareUrl(),
    ].join("\n");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(resultText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  }

  const theoretical = r.ok && inputs.recoveryPct === 100 && (crop.mode === "weight" || inputs.bearingPct === 100);

  const working = r.ok
    ? [
        { h: "Area", rows: [
          ["Total field area", useAcres ? "Area given × 43,560" : "Field length × field width", fmt(r.fieldSqFt), "sq ft"],
          ["Field area", "Total field area ÷ 43,560", fmt(r.acres, 2), `acres (${fmt(r.hectares, 2)} ha)`],
          ["Share under bed tops", "Bed width ÷ (bed width + furrow width)", `${fmt(r.bedShare * 100, 1)}%`, "of field area"],
          ["Bed top area", "Total field area × share under bed tops", fmt(r.bedSqFt), "sq ft"],
        ] },
        { h: unitPlainCap, rows: [
          ["Counted sample area", "Bed width × sample length, in feet", fmt(r.sampleSqFt, 2), "sq ft"],
          ["Samples that fit on the bed area", "Bed top area ÷ sample area", fmt(r.sections, 1), "samples"],
          [`${unitPlainCap} in the field`, `Samples × ${unitPlain} counted`, fmt(r.unitsInField), unitPlain],
          [`${unitPlainCap} per acre`, "Field total ÷ acres", fmt(r.unitsPerAcre), unitPlain],
        ] },
        { h: produceCap, rows: crop.mode === "grains"
          ? [
              ["Grains in the field", `Bearing ${unitPlain} × ${crop.perUnit}`, fmt(r.bearingUnits * inputs.perUnit), "grains"],
              ["Grain before harvest loss", "Grains ÷ grains in 1 kg", fmt(r.kgBeforeLoss), "kg"],
              ["After harvest recovery", "Grain × share recovered", fmt(r.kgField), "kg"],
            ]
          : [
              [`${produceCap} before harvest loss`, `${unitPlainCap} × grams each ÷ 1,000`, fmt(r.kgBeforeLoss), "kg"],
              ["After harvest recovery", "Weight × share recovered", fmt(r.kgField), "kg"],
            ] },
        { h: "Yield", rows: [
          ["Whole field yield", `Kilograms ÷ ${fmt(inputs.maundKg)} kg per maund`, fmt(r.maundsField, 1), "maunds"],
          ["Yield per acre", "Whole field yield ÷ acres", fmt(r.maundsPerAcre, 1), "maunds / acre"],
          ["Weight per acre", "Kilograms ÷ acres", fmt(r.kgPerAcre), "kg / acre"],
          ["Weight per hectare", "kg per acre × 2.47105", fmt(r.kgPerHectare), "kg / ha"],
          ["Tonnes per hectare", "kg per hectare ÷ 1,000", fmt(r.tonnesPerHectare, 2), "t / ha"],
        ] },
      ]
    : [];

  return (
    <div>
      {/* page head with the crop choice */}
      <section className="border-b border-border bg-primary-light/10">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <h1 className="text-4xl font-extrabold text-primary-dark sm:text-5xl">Crop Yield Calculator</h1>
            <p className="mt-3 max-w-2xl text-lg text-ink-soft">
              Count the {unitPlain} in one small sample across the bed and estimate the yield for every acre, before harvest.
            </p>
          </div>
          <div>
            <label htmlFor="yc-crop" className="block text-sm font-semibold text-primary-dark">Choose your crop</label>
            <select id="yc-crop" value={cropKey} onChange={(e) => chooseCrop(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-primary-dark bg-card px-4 py-3 text-lg font-semibold text-primary-dark outline-none focus:ring-2 focus:ring-primary/30">
              {CROP_PRESETS.map((c) => <option key={c.key} value={c.key}>{c.urdu ? `${c.name} · ${c.urdu}` : c.name}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 pb-24 sm:px-6 lg:grid-cols-[1.55fr_1fr] lg:pb-8">
          <div className="flex min-w-0 flex-col gap-5">
            <FieldViews
              lengthFt={picL} widthFt={picW} resizable={!useAcres}
              bedIn={okNum(inputs.bedTopIn, 42)} furrowIn={Number.isFinite(inputs.furrowIn) && inputs.furrowIn >= 0 ? inputs.furrowIn : 18}
              sampleIn={okNum(inputs.sampleLengthIn, 36)} count={Number.isFinite(inputs.unitsCounted) ? inputs.unitsCounted : 0}
              unitLabel={unitPlain} plant={crop.plant} acres={r.ok ? r.acres : (picL * picW) / SQ_FT_PER_ACRE}
              fmtLen={fmtLen} fmtIn={fmtIn}
              onResize={(Lft, Wft) => setT((p) => ({
                ...p,
                fieldLengthFt: lenU === "m" ? round(Lft / FT_PER_M, 1) : String(Lft),
                fieldWidthFt: lenU === "m" ? round(Wft / FT_PER_M, 1) : String(Wft),
              }))}
            />

            <div className="grid gap-5 md:grid-cols-2">
              <Card title="The field">
                <div className="grid grid-cols-2 rounded-xl bg-[#efebe0] p-1 text-sm font-semibold" role="radiogroup" aria-label="How to give the field size">
                  {[{ v: false, l: "Length and width" }, { v: true, l: "Total area" }].map((o) => (
                    <button key={o.l} type="button" role="radio" aria-checked={useAcres === o.v} onClick={() => setUseAcres(o.v)}
                      className={`rounded-lg px-3 py-2 ${useAcres === o.v ? "bg-card text-primary-dark shadow-sm" : "text-ink-soft"}`}>{o.l}</button>
                  ))}
                </div>
                {useAcres ? (
                  <NumBox id="yc-acres" label="Field area" value={t.fieldAcres} onChange={set("fieldAcres")}
                    unit={areaU} units={[{ v: "acres", l: "acres" }, { v: "ha", l: "hectares" }]} onUnit={(u) => changeAreaU(u as AreaUnit)} />
                ) : (
                  <>
                    <NumBox id="yc-len" label="Field length" value={t.fieldLengthFt} onChange={set("fieldLengthFt")}
                      unit={lenU} units={[{ v: "ft", l: "feet" }, { v: "m", l: "metres" }]} onUnit={(u) => changeLenU(u as LenUnit)} />
                    <NumBox id="yc-wid" label="Field width" value={t.fieldWidthFt} onChange={set("fieldWidthFt")}
                      unit={lenU} units={[{ v: "ft", l: "feet" }, { v: "m", l: "metres" }]} onUnit={(u) => changeLenU(u as LenUnit)}
                      hint="Gross size, furrows included" />
                  </>
                )}
              </Card>

              <Card title="Beds and furrows">
                <NumBox id="yc-bed" label="Bed top width" value={t.bedTopIn} onChange={set("bedTopIn")}
                  unit={bedU} units={[{ v: "in", l: "inches" }, { v: "cm", l: "cm" }]} onUnit={(u) => changeBedU(u as InUnit)} />
                <NumBox id="yc-fur" label="Furrow width" value={t.furrowIn} onChange={set("furrowIn")}
                  unit={bedU} units={[{ v: "in", l: "inches" }, { v: "cm", l: "cm" }]} onUnit={(u) => changeBedU(u as InUnit)}
                  hint="The PQNK bed is 42 in. (107 cm) with an 18 in. (46 cm) furrow. Flat field with no beds? Enter the width of the strip you counted as the bed, and 0 here." />
              </Card>

              <Card title="Your count">
                <NumBox id="yc-sl" label="Length of the counted sample" value={t.sampleLengthIn} onChange={set("sampleLengthIn")}
                  unit={sampU} units={[{ v: "in", l: "inches" }, { v: "cm", l: "cm" }]} onUnit={(u) => changeSampU(u as InUnit)}
                  hint="How much of the bed, along its length, you counted. Count across the full bed top." />
                <NumBox id="yc-n" label={`${unitCap} counted in the sample`} value={t.unitsCounted} onChange={set("unitsCounted")} unit={unitPlain} />
              </Card>

              <Card title={crop.mode === "grains" ? "Grains and weight" : "Weight"}>
                <NumBox id="yc-pu" label={cap(crop.perUnit)} value={t.perUnit} onChange={set("perUnit")} unit={crop.mode === "grains" ? "grains" : "grams"}
                  hint={crop.mode === "grains" ? "Average of several, not the best ones" : "Average of several, weighed on a kitchen scale"} />
                {crop.mode === "grains" && (
                  <NumBox id="yc-gk" label={seedU === "perkg" ? "Grains in 1 kg" : "Weight of 1,000 grains"} value={t.grainsPerKg} onChange={set("grainsPerKg")}
                    unit={seedU} units={[{ v: "perkg", l: "grains / kg" }, { v: "g1000", l: "g / 1,000" }]} onUnit={(u) => changeSeedU(u as SeedUnit)}
                    hint={`${crop.note ?? ""} Best of all: weigh 1,000 of your own grains and enter grams per 1,000.`} />
                )}
                <NumBox id="yc-mk" label="Weight of 1 maund" value={t.maundKg} onChange={set("maundKg")} unit="kg" />
              </Card>
            </div>

            <Card title="Allowances">
              <div className="grid gap-5 md:grid-cols-2">
                {crop.mode === "grains" && (
                  <Slider id="yc-bp" label={`${unitPlainCap} that bear ${crop.produce === "paddy" ? "grain" : crop.produce}`} value={t.bearingPct}
                    onChange={set("bearingPct")} hint="100% means every one bears" />
                )}
                <Slider id="yc-rp" label="Crop recovered at harvest" value={t.recoveryPct} onChange={set("recoveryPct")} hint="100% means no harvest loss" />
              </div>
            </Card>

            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={resetExample}
                className="rounded-full border-2 border-primary-dark px-5 py-2 text-sm font-semibold text-primary-dark transition hover:bg-primary-dark hover:text-cream">
                Reset to example
              </button>
              <p className="text-sm text-ink-soft">Starting values are Asif Sharif&apos;s wheat example.</p>
            </div>
          </div>

          {/* result */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-2xl text-cream shadow-md" aria-live="polite">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, plain image */}
              <img src={crop.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-primary-dark/30 via-primary-dark/85 to-primary-dark" />
              <div className="relative p-6 pt-20">
                <h2 className="text-xl font-bold">Estimated {crop.short} yield</h2>
                {r.ok ? (
                  <>
                    <p className="mt-1 text-6xl font-extrabold leading-none tracking-tight">{fmt(r.maundsPerAcre, 1)}</p>
                    <p className="mt-1 text-lg font-semibold">maunds of {crop.produce} per acre</p>
                    <p className="mt-4 rounded-xl bg-black/30 p-3 text-sm leading-relaxed">
                      {theoretical
                        ? crop.mode === "grains"
                          ? `This is the full, theoretical yield: every one of the ${unitPlain} bears and nothing is lost at harvest. Lower the allowances for a realistic figure.`
                          : "This is the full, theoretical yield: nothing is lost at harvest. Lower the allowance for a realistic figure."
                        : `This allows for ${crop.mode === "grains" ? `${fmt(inputs.bearingPct)}% bearing and ` : ""}${fmt(inputs.recoveryPct)}% of the crop recovered at harvest.`}
                    </p>
                    <table className="mt-4 w-full text-sm">
                      <caption className="sr-only">Yield per acre and per hectare</caption>
                      <thead>
                        <tr className="text-cream/75">
                          <th className="py-1 text-left font-semibold">Yield</th>
                          <th className="py-1 text-right font-semibold">per acre</th>
                          <th className="py-1 text-right font-semibold">per hectare</th>
                        </tr>
                      </thead>
                      <tbody className="[&_td]:border-t [&_td]:border-cream/15 [&_td]:py-2">
                        <tr><td>Maunds</td><td className="text-right text-base font-bold">{fmt(r.maundsPerAcre, 1)}</td><td className="text-right text-base font-bold">{fmt(r.maundsPerAcre * HA_PER_ACRE_INV, 1)}</td></tr>
                        <tr><td>Kilograms</td><td className="text-right text-base font-bold">{fmt(r.kgPerAcre)}</td><td className="text-right text-base font-bold">{fmt(r.kgPerHectare)}</td></tr>
                        <tr><td>Tonnes</td><td className="text-right text-base font-bold">{fmt(r.kgPerAcre / 1000, 2)}</td><td className="text-right text-base font-bold">{fmt(r.tonnesPerHectare, 2)}</td></tr>
                      </tbody>
                    </table>
                    <dl className="mt-3 text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:border-t [&>div]:border-cream/15 [&>div]:py-2">
                      <div><dt>Whole field ({fmt(r.acres, 2)} acres, {fmt(r.hectares, 2)} ha)</dt><dd className="font-bold">{fmt(r.maundsField, 1)} maunds</dd></div>
                      <div><dt>Whole field weight</dt><dd className="font-bold">{fmt(r.kgField)} kg ({fmt(r.kgField / 1000, 2)} t)</dd></div>
                      <div><dt>{unitPlainCap} per acre</dt><dd className="font-bold">{fmt(r.unitsPerAcre)}</dd></div>
                    </dl>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <button type="button" onClick={copy} className="rounded-full bg-cream px-4 py-2.5 text-sm font-semibold text-primary-dark transition hover:bg-white">
                        {copied ? "Copied" : "Copy result"}
                      </button>
                      <a href={`https://wa.me/?text=${encodeURIComponent(resultText())}`} target="_blank" rel="noopener noreferrer"
                        className="rounded-full border-2 border-cream px-4 py-2 text-center text-sm font-semibold transition hover:bg-cream hover:text-primary-dark">
                        WhatsApp
                      </a>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-cream/90">{r.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* phones: the result card is below the form, so a bar at the foot of the screen shows the estimate while typing */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream/20 bg-primary-dark px-4 py-3 text-cream shadow-lg lg:hidden" aria-hidden="true">
        <p className="text-center text-sm">
          {r.ok ? <>Per acre: <strong className="text-lg">{fmt(r.maundsPerAcre, 1)} maunds</strong> · {fmt(r.kgPerAcre)} kg · {fmt(r.tonnesPerHectare, 2)} t/ha</> : r.message}
        </p>
      </div>

      {r.ok && (
        <section className="border-t border-border bg-card">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <h2 className="text-3xl font-extrabold text-primary-dark">How the estimate is worked out</h2>
            <div className="mt-6 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {working.map((g) => (
                <div key={g.h}>
                  <h3 className="border-b-2 border-primary-dark pb-2 text-xl font-bold text-primary-dark">{g.h}</h3>
                  <dl>
                    {g.rows.map(([a, b, v, u]) => (
                      <div key={a} className="flex items-start justify-between gap-4 border-b border-border py-3">
                        <div><dt className="font-semibold text-ink">{a}</dt><dd className="text-sm text-ink-soft">{b}</dd></div>
                        <div className="text-right"><dd className="font-bold text-ink">{v}</dd><dd className="text-sm text-ink-soft">{u}</dd></div>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border bg-primary-light/10">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="text-3xl font-extrabold text-primary-dark">Before you trust the number</h2>
          <ul className="mt-6 grid gap-x-12 gap-y-4 md:grid-cols-2">
            {[
              "The sample must cover the full width of the bed top.",
              "Count in several places and use the average, not the best patch.",
              "The field size is the gross area, furrows included; headlands and uneven edges are not taken off.",
              "100% in the allowances gives the full, theoretical yield.",
              "For grain crops, weighing 1,000 of your own grains is better than the typical figure.",
              "The starting values are Asif Sharif’s wheat example. Replace them with your own count.",
            ].map((s) => (
              <li key={s} className="flex gap-3 text-ink"><Leaf />{s}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
