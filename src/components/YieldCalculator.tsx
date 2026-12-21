"use client";

import { useEffect, useMemo, useState } from "react";
import { CROP_PRESETS, WHEAT_EXAMPLE, calculateYield, type YieldInputs } from "@/lib/content/yieldCalculator";

// Crop Yield Calculator: the author's wheat sheet, for any crop (see src/lib/content/yieldCalculator.ts).
// Boxes hold text so a farmer can clear and retype them; the estimate updates as they type.

type Field = Exclude<keyof YieldInputs, "mode" | "useAcres">;
type Texts = Record<Field, string>;

const toTexts = (i: YieldInputs): Texts => ({
  fieldLengthFt: String(i.fieldLengthFt),
  fieldWidthFt: String(i.fieldWidthFt),
  fieldAcres: String(i.fieldAcres),
  bedTopIn: String(i.bedTopIn),
  furrowIn: String(i.furrowIn),
  sampleLengthIn: String(i.sampleLengthIn),
  unitsCounted: String(i.unitsCounted),
  perUnit: String(i.perUnit),
  grainsPerKg: String(i.grainsPerKg),
  bearingPct: String(i.bearingPct),
  recoveryPct: String(i.recoveryPct),
  maundKg: String(i.maundKg),
});

const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/,/g, "")));
const fmt = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

function Box({
  label, unit, value, onChange, hint, id,
}: { label: string; unit: string; value: string; onChange: (v: string) => void; hint?: string; id: string }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-primary-dark">{label}</label>
      <div className="mt-1 flex items-center gap-2">
        <input
          id={id}
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-32 rounded-lg border border-border bg-white px-3 py-2 text-right text-base text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <span className="text-sm text-ink-soft">{unit}</span>
      </div>
      {hint && <p className="mt-1 text-xs text-ink-soft">{hint}</p>}
    </div>
  );
}

export default function YieldCalculator() {
  const [cropKey, setCropKey] = useState("wheat");
  const [useAcres, setUseAcres] = useState(false);
  const [t, setT] = useState<Texts>(toTexts(WHEAT_EXAMPLE));
  const crop = CROP_PRESETS.find((c) => c.key === cropKey)!;

  // Prefill from the address, so Ask PQNK (or anyone) can send a farmer a link with their numbers in it:
  // /yield-calculator/?crop=wheat&count=427&per=80&sample=36&bed=42&furrow=18&length=198&width=220 (or &acres=2)
  // &gpk=20000 &bearing=100 &recovery=100 &maund=40. Unknown or non-numeric values are ignored.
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
  const set = (k: Field) => (v: string) => setT((p) => ({ ...p, [k]: v }));

  function chooseCrop(key: string) {
    const c = CROP_PRESETS.find((x) => x.key === key)!;
    setCropKey(key);
    if (key === "wheat") {
      setT((p) => ({ ...p, unitsCounted: "427", perUnit: "80", grainsPerKg: "20000" }));
    } else {
      // the counts are always the farmer's own: only the seed size has a typical value
      setT((p) => ({ ...p, unitsCounted: "", perUnit: "", grainsPerKg: c.grainsPerKg ? String(c.grainsPerKg) : p.grainsPerKg }));
    }
  }

  const r = useMemo(
    () =>
      calculateYield({
        mode: crop.mode,
        useAcres,
        fieldLengthFt: num(t.fieldLengthFt),
        fieldWidthFt: num(t.fieldWidthFt),
        fieldAcres: num(t.fieldAcres),
        bedTopIn: num(t.bedTopIn),
        furrowIn: num(t.furrowIn),
        sampleLengthIn: num(t.sampleLengthIn),
        unitsCounted: num(t.unitsCounted),
        perUnit: num(t.perUnit),
        grainsPerKg: num(t.grainsPerKg),
        bearingPct: crop.mode === "grains" ? num(t.bearingPct) : 100, // weighed produce: only what is there is weighed
        recoveryPct: num(t.recoveryPct),
        maundKg: num(t.maundKg),
      }),
    [t, crop.mode, useAcres],
  );

  const unitCap = crop.unit.charAt(0).toUpperCase() + crop.unit.slice(1);

  return (
    <>
    {/* Phones: the result card sits below the form, so a bar at the foot of the screen shows the estimate while typing. */}
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cream/20 bg-primary-dark px-4 py-3 text-cream shadow-lg lg:hidden" aria-hidden="true">
      {r.ok ? (
        <p className="text-center text-sm">
          Yield per acre: <strong className="text-lg">{fmt(r.maundsPerAcre, 1)} maunds</strong> ({fmt(r.kgPerAcre)} kg)
        </p>
      ) : (
        <p className="text-center text-sm">{r.message}</p>
      )}
    </div>
    <div className="grid gap-8 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pb-0">
      <div className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <div>
          <label htmlFor="yc-crop" className="block text-sm font-semibold text-primary-dark">Crop</label>
          <select
            id="yc-crop"
            value={cropKey}
            onChange={(e) => chooseCrop(e.target.value)}
            className="mt-1 w-full rounded-lg border border-border bg-white px-3 py-2 text-base text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {CROP_PRESETS.map((c) => (
              <option key={c.key} value={c.key}>{c.name}</option>
            ))}
          </select>
        </div>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-lg font-bold text-primary-dark">1. The field</legend>
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" checked={!useAcres} onChange={() => setUseAcres(false)} /> Length and width
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" checked={useAcres} onChange={() => setUseAcres(true)} /> Area in acres
            </label>
          </div>
          {useAcres ? (
            <Box id="yc-acres" label="Field area" unit="acres" value={t.fieldAcres} onChange={set("fieldAcres")} />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <Box id="yc-len" label="Field length" unit="feet" value={t.fieldLengthFt} onChange={set("fieldLengthFt")} />
              <Box id="yc-wid" label="Field width" unit="feet" value={t.fieldWidthFt} onChange={set("fieldWidthFt")} />
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <Box id="yc-bed" label="Bed top width" unit="inches" value={t.bedTopIn} onChange={set("bedTopIn")} />
            <Box id="yc-fur" label="Furrow width" unit="inches" value={t.furrowIn} onChange={set("furrowIn")} />
          </div>
          <p className="text-xs text-ink-soft">
            The PQNK bed is 42 inches with an 18-inch furrow. On a flat field with no beds, enter the width of the strip you
            counted as the bed width and 0 as the furrow.
          </p>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-lg font-bold text-primary-dark">2. Your count</legend>
          <Box id="yc-sl" label="Length of the counted sample" unit="inches" value={t.sampleLengthIn} onChange={set("sampleLengthIn")}
            hint="Count across the full width of the bed top, along this length." />
          <Box id="yc-n" label={`${unitCap} counted in the sample`} unit={crop.unit} value={t.unitsCounted} onChange={set("unitsCounted")} />
          <Box id="yc-pu" label={crop.perUnit.charAt(0).toUpperCase() + crop.perUnit.slice(1)} unit={crop.mode === "grains" ? "grains" : "grams"}
            value={t.perUnit} onChange={set("perUnit")}
            hint={crop.mode === "grains" ? "Average of several heads, cobs or pods, not the best ones." : "Average of several, weighed on a kitchen scale."} />
          {crop.mode === "grains" && (
            <Box id="yc-gk" label="Grains in 1 kg" unit="grains / kg" value={t.grainsPerKg} onChange={set("grainsPerKg")}
              hint={`${crop.note ?? ""} To be exact, weigh 1,000 of your own grains: grains in 1 kg = 1,000,000 ÷ their weight in grams.`} />
          )}
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 text-lg font-bold text-primary-dark">3. Allowances</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {crop.mode === "grains" && (
              <Box id="yc-bp" label={`${unitCap} that bear ${crop.produce === "paddy" ? "grain" : crop.produce}`} unit="%" value={t.bearingPct} onChange={set("bearingPct")}
                hint="100% = every one bears." />
            )}
            <Box id="yc-rp" label="Crop recovered at harvest" unit="%" value={t.recoveryPct} onChange={set("recoveryPct")}
              hint="100% = no harvest loss." />
          </div>
          <Box id="yc-mk" label="Weight of 1 maund" unit="kg" value={t.maundKg} onChange={set("maundKg")} />
        </fieldset>
      </div>

      <div className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl bg-primary-dark p-6 text-cream shadow-sm" aria-live="polite">
          <h2 className="text-lg font-bold">Estimated {crop.produce}</h2>
          {r.ok ? (
            <dl className="mt-4 grid gap-4">
              <div>
                <dt className="text-sm text-cream/80">Yield per acre</dt>
                <dd className="text-4xl font-extrabold">{fmt(r.maundsPerAcre, 1)} <span className="text-lg font-semibold">maunds</span></dd>
                <dd className="text-sm text-cream/85">{fmt(r.kgPerAcre)} kg per acre ({fmt(r.tonnesPerHectare, 2)} tonnes per hectare)</dd>
              </div>
              <div>
                <dt className="text-sm text-cream/80">Whole field ({fmt(r.acres, 2)} acres)</dt>
                <dd className="text-2xl font-bold">{fmt(r.maundsField, 1)} maunds</dd>
                <dd className="text-sm text-cream/85">{fmt(r.kgField)} kg</dd>
              </div>
              <div>
                <dt className="text-sm text-cream/80">{unitCap} per acre</dt>
                <dd className="text-xl font-bold">{fmt(r.unitsPerAcre)}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-cream/90">{r.message}</p>
          )}
        </div>

        {r.ok && (
          <details className="rounded-2xl border border-border bg-card p-5 text-sm">
            <summary className="cursor-pointer font-semibold text-primary-dark">How the estimate was worked out</summary>
            <table className="mt-3 w-full text-left">
              <tbody className="[&_td]:py-1 [&_td:last-child]:text-right">
                <tr><td>Field area</td><td>{fmt(r.fieldSqFt)} sq ft = {fmt(r.acres, 3)} acres</td></tr>
                <tr><td>Share of the field under bed tops</td><td>{fmt(r.bedShare * 100, 1)}%</td></tr>
                <tr><td>Bed top area</td><td>{fmt(r.bedSqFt)} sq ft</td></tr>
                <tr><td>Area of the counted sample</td><td>{fmt(r.sampleSqFt, 2)} sq ft</td></tr>
                <tr><td>Samples that fit on the bed area</td><td>{fmt(r.sections)}</td></tr>
                <tr><td>{unitCap} in the field</td><td>{fmt(r.unitsInField)}</td></tr>
                {crop.mode === "grains" && <tr><td>{unitCap} bearing a crop</td><td>{fmt(r.bearingUnits)}</td></tr>}
                <tr><td>{crop.produce.charAt(0).toUpperCase() + crop.produce.slice(1)} before harvest loss</td><td>{fmt(r.kgBeforeLoss)} kg</td></tr>
                <tr><td>After harvest recovery</td><td>{fmt(r.kgField)} kg</td></tr>
              </tbody>
            </table>
          </details>
        )}

        <div className="rounded-2xl border border-border bg-card p-5 text-sm text-ink-soft">
          <p className="font-semibold text-primary-dark">For a fair estimate</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>The sample must cover the full width of the bed top.</li>
            <li>Count in several places and use the average, not the best patch.</li>
            <li>The field size is the gross area, furrows included; headlands and uneven edges are not taken off.</li>
            <li>100% in the allowances gives the full, theoretical yield.</li>
            {cropKey === "wheat" && <li>The starting values are Asif Sharif&apos;s wheat example. Replace them with your own count.</li>}
          </ul>
        </div>
      </div>
    </div>
    </>
  );
}
