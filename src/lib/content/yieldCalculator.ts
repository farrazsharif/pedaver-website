// Crop Yield Calculator (2026-12-21, author: "Add this crop yield calculator, useable for all crops on our website").
// Generalises Asif Sharif's wheat sheet (PQNK_Wheat_Yield_Calculator.xlsx): count the yield units across the full
// bed top over a measured length, scale the count to the bed area of the field (furrows excluded), then to grain or
// produce weight. Presets only change the words and the typical seed size; the counts are always the farmer's own.
// 2026-12-21 (evening): upgraded to the author's approved prototype (crop-calculator-handoff.zip): field ids, a unit
// list for every measurement, grouped crops, the WhatsApp message and the working are taken from its crops.js.
// 2026-12-22: "Plan by plant spacing" added from the author's plants-per-acre sheet: rows on the bed and plant to plant
// distance give the plants per acre and in a measured length of bed; times the count per plant, that is the sample count,
// so the yield steps stay the same.

export type YieldMode = "grains" | "weight";

/** Field ids, the same as the prototype and test-cases.json. */
export type FieldId = "len" | "wid" | "acr" | "bed" | "fur" | "sam" | "til" | "gph" | "gkg" | "mnd" | "bear" | "rec" | "row" | "gap" | "ppp";

export const SQ_FT_PER_ACRE = 43560;
/** Acres in 1 hectare. */
export const HA_PER_ACRE_INV = 2.47105;

// ---------------- units ----------------
/** A unit a visitor can choose. The first of each list is the one the formula uses. */
export type Unit = {
  name: string;
  short: string;
  /** How many base units one of these holds (or, for an inverse unit, base = factor / value). */
  factor: number;
  /** Drag and arrow-key step, in this unit. */
  step: number;
  inverse?: boolean;
  /** Label for the box when this unit is chosen. */
  label?: string;
};
export type UnitKind = "field" | "bed" | "area" | "weight" | "grain";
export const UNITS: Record<UnitKind, Unit[]> = {
  field: [
    { name: "feet", short: "ft", factor: 1, step: 1 },
    { name: "inches", short: "in", factor: 1 / 12, step: 12 },
    { name: "metres", short: "m", factor: 3.28084, step: 0.5 },
  ],
  bed: [
    { name: "inches", short: "in", factor: 1, step: 1 },
    { name: "feet", short: "ft", factor: 12, step: 0.25 },
    { name: "cm", short: "cm", factor: 1 / 2.54, step: 1 },
  ],
  // 1 acre = 8 kanal = 160 marla
  area: [
    { name: "acres", short: "acres", factor: 1, step: 0.05 },
    { name: "kanal", short: "kanal", factor: 1 / 8, step: 0.5 },
    { name: "marla", short: "marla", factor: 1 / 160, step: 5 },
    { name: "hectares", short: "ha", factor: HA_PER_ACRE_INV, step: 0.05 },
  ],
  weight: [
    { name: "grams", short: "g", factor: 1, step: 1 },
    { name: "kg", short: "kg", factor: 1000, step: 0.1 },
  ],
  grain: [
    { name: "grains / kg", short: "grains / kg", factor: 1, step: 100 },
    { name: "g / 1,000 grains", short: "g / 1,000 grains", factor: 1e6, step: 1, inverse: true, label: "Weight of 1,000 grains" },
  ],
};

/** A number in the chosen unit, to the base unit (feet, inches, acres, grams, grains per kg). */
export const unitToBase = (u: Unit | null, n: number) => (!u ? n : u.inverse ? u.factor / n : n * u.factor);
/** A base-unit number, to the chosen unit. */
export const unitFromBase = (u: Unit | null, n: number) => (!u ? n : u.inverse ? u.factor / n : n / u.factor);
/** Finds a unit by its long name, as test-cases.json gives it. */
export const unitByName = (kind: UnitKind, name: string) => UNITS[kind].findIndex((u) => u.name === name);

// ---------------- crops ----------------
export type CropGroup = "Cereals" | "Oilseeds" | "Pulses" | "Weighed crops" | "Any other crop";
export const CROP_GROUPS: CropGroup[] = ["Cereals", "Oilseeds", "Pulses", "Weighed crops", "Any other crop"];

export type CropPreset = {
  key: string;
  group: CropGroup;
  name: string;
  urdu?: string;
  /** Lower-case crop name for "Estimated wheat yield" and the message heading; empty for "any other crop". */
  low: string;
  mode: YieldMode;
  /** What the farmer counts, as on labels: "tillers (stems)". */
  unit: string;
  /** The short count word: "tillers". */
  tag: string;
  /** grains: what is counted on each unit; weight: what is weighed. */
  per: string;
  /** grains mode: typical grains (seeds) in 1 kg. */
  grainsPerKg: number;
  produce: string;
  note?: string;
  /** Made-up numbers [count, per unit, sample inches]. Used ONLY inside the 3D code to draw example plants;
   *  never shown as a value or a result (author's prompt). Wheat's are the author's real example. */
  trial: [number, number, number];
  /** Background behind the result. */
  image: string;
  /** The background is a drawing, not a photo. */
  drawn?: boolean;
};

type Row = [string, CropGroup, string, string | undefined, string, YieldMode, string, string, string, number, string, string, [number, number, number], string?];
// key, group, name, Urdu (the live page's), low, mode, unit, tag, per, grains per kg, produce, note, trial, own photo
const LIST: Row[] = [
  ["wheat", "Cereals", "Wheat", "گندم", "wheat", "grains", "tillers (stems)", "tillers", "filled grains per head", 20000, "grain", "About 20,000 to 25,000 grains per kg, depending on the variety.", [427, 80, 36], "/images/wheat-heads.jpg"],
  ["rice", "Cereals", "Rice (paddy)", "دھان", "rice", "grains", "tillers (stems)", "tillers", "filled grains per panicle", 40000, "paddy", "About 35,000 to 45,000 paddy grains per kg; fine Basmati grains are lighter. The result is paddy, before milling.", [300, 90, 36], "/images/rice-pqnk-raised-beds-not-flooded.jpg"],
  ["barley", "Cereals", "Barley", "جو", "barley", "grains", "tillers (stems)", "tillers", "filled grains per head", 22000, "grain", "About 20,000 to 25,000 grains per kg.", [320, 40, 36]],
  ["maize", "Cereals", "Maize (corn)", "مکئی", "maize", "grains", "cobs", "cobs", "grains per cob", 3300, "grain", "About 2,800 to 4,000 grains per kg.", [9, 420, 36]],
  ["sorghum", "Cereals", "Sorghum (jowar)", "جوار", "sorghum", "grains", "heads", "heads", "grains per head", 35000, "grain", "About 30,000 to 40,000 grains per kg.", [12, 1400, 36]],
  ["millet", "Cereals", "Pearl millet (bajra)", "باجرہ", "millet", "grains", "heads (spikes)", "heads", "grains per head", 120000, "grain", "About 100,000 to 130,000 grains per kg.", [16, 2000, 36]],
  ["mustard", "Oilseeds", "Mustard / canola", "سرسوں", "mustard", "grains", "pods", "pods", "seeds per pod", 250000, "seed", "About 200,000 to 300,000 seeds per kg. Pods are many: count over a short length, for example 12 inches.", [1500, 14, 12]],
  ["sesame", "Oilseeds", "Sesame (til)", "تل", "sesame", "grains", "capsules", "capsules", "seeds per capsule", 330000, "seed", "About 300,000 to 350,000 seeds per kg.", [900, 55, 36]],
  ["linseed", "Oilseeds", "Linseed (alsi)", "السی", "linseed", "grains", "capsules (bolls)", "capsules", "seeds per capsule", 180000, "seed", "About 150,000 to 200,000 seeds per kg.", [1300, 8, 12]],
  ["sunflower", "Oilseeds", "Sunflower", "سورج مکھی", "sunflower", "grains", "heads", "heads", "filled seeds per head", 16000, "seed", "About 14,000 to 20,000 seeds per kg.", [6, 900, 36]],
  ["moong", "Pulses", "Moong / mash", "مونگ / ماش", "moong", "grains", "pods", "pods", "seeds per pod", 27000, "grain", "About 25,000 to 35,000 seeds per kg.", [330, 10, 36]],
  ["chickpea", "Pulses", "Chickpea (gram)", "چنا", "chickpea", "grains", "pods", "pods", "seeds per pod", 5500, "grain", "About 4,000 to 6,500 seeds per kg; kabuli types are heavier.", [500, 1.5, 36]],
  ["cotton", "Weighed crops", "Cotton", "کپاس", "cotton", "weight", "open bolls", "open bolls", "seed cotton per boll", 0, "seed cotton (phutti)", "", [130, 3.2, 36], "/images/crops/cotton-mulched-raised-beds.jpg"],
  ["potato", "Weighed crops", "Potato", "آلو", "potato", "weight", "plants", "plants", "tubers per plant, weighed", 0, "tubers", "", [8, 450, 36], "/images/crops/potato-mulched-raised-beds.jpg"],
  ["sugarcane", "Weighed crops", "Sugarcane", "گنا", "sugarcane", "weight", "millable canes", "canes", "stripped cane weight", 0, "cane", "", [14, 800, 36], "/images/crops/sugarcane-raton-crop.jpg"],
  ["onion", "Weighed crops", "Onion / garlic", "پیاز / لہسن", "onion or garlic", "weight", "bulbs", "bulbs", "bulb weight", 0, "bulbs", "", [60, 80, 36], "/images/crops/garlic-harvest.jpg"],
  ["fruit-veg", "Weighed crops", "Vegetables and fruit", "سبزیاں اور پھل", "vegetable or fruit", "weight", "plants", "plants", "produce per plant, weighed", 0, "produce", "", [6, 1500, 36], "/images/crops/vegetables-squash-mulched-rows.jpg"],
  ["custom-grains", "Any other crop", "Count grains", undefined, "", "grains", "heads / pods", "heads or pods", "grains (seeds) per head or pod", 20000, "grain", "Weigh 1,000 of your own grains: grains per kg = 1,000,000 ÷ weight in grams.", [200, 40, 36]],
  ["custom-weight", "Any other crop", "Weigh the produce", undefined, "", "weight", "plants", "plants", "produce per plant", 0, "produce", "", [8, 500, 36]],
];

export const CROP_PRESETS: CropPreset[] = LIST.map(([key, group, name, urdu, low, mode, unit, tag, per, gkg, produce, note, trial, own]) => ({
  key, group, name, urdu, low, mode, unit, tag, per, grainsPerKg: gkg, produce, note: note || undefined, trial,
  image: own ?? `/images/yield-calculator/crop-${key}.jpg`,
  drawn: !own,
}));
export const cropByKey = (key: string) => CROP_PRESETS.find((c) => c.key === key);
/** "Wheat · گندم", or "Any other crop: count grains". */
export const cropLabel = (c: CropPreset) =>
  c.key.startsWith("custom") ? `Any other crop: ${c.name.toLowerCase()}` : c.urdu ? `${c.name} · ${c.urdu}` : c.name;

export const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** "tillers (stems)" -> "tillers" */
export const plainUnit = (c: CropPreset) => c.unit.replace(/ \(.*\)/, "");

// ---------------- the boxes on the page ----------------
export type FieldDef = {
  id: FieldId;
  label: string;
  /** Unit list (the box gets a drop-down) ... */
  u?: UnitKind;
  /** ... or a fixed unit word. */
  unit?: string;
  /** Starting value in the base unit; "" = empty. */
  v: number | "";
  min: ">0" | ">=0";
  pct?: boolean;
  /** Only shown when the field is given as length and width ("size") or as a total area ("acres"). */
  only?: "size" | "acres";
  whole?: boolean;
  hint?: string;
};
export type FieldGroup = { title: string; area?: boolean; wide?: boolean; f: FieldDef[] };

/** The crop is counted in plants already (potato, vegetables), so nothing more is counted on each plant. */
export const countsPlants = (c: CropPreset) => plainUnit(c) === "plants";

/** plan = the visitor gives rows and plant to plant distance instead of a count from the field. */
export function fieldGroups(c: CropPreset, plan = false): FieldGroup[] {
  const G = c.mode === "grains";
  const U = cap(c.unit);
  const wheat = c.key === "wheat";
  return [
    { title: "The field", area: true, f: [
      { id: "len", label: "Field length", u: "field", v: 198, min: ">0", only: "size" },
      { id: "wid", label: "Field width", u: "field", v: 220, min: ">0", only: "size", hint: "Gross size, furrows included" },
      { id: "acr", label: "Field area", u: "area", v: 1, min: ">0", only: "acres", hint: "Gross area, furrows included" },
    ] },
    { title: "Beds and furrows", f: [
      { id: "bed", label: "Bed top width", u: "bed", v: 42, min: ">0" },
      { id: "fur", label: "Furrow width", u: "bed", v: 18, min: ">=0", hint: "Flat field with no beds? Enter the width of the strip you counted as the bed, and 0 here." },
    ] },
    plan ? { title: "Plants on the bed", f: [
      { id: "row", label: "Rows on the bed", unit: "rows", v: 2, min: ">0", whole: true },
      { id: "gap", label: "Plant to plant distance in the row", u: "bed", v: 30, min: ">0" },
      { id: "sam", label: "Measured length of bed", u: "bed", v: 36, min: ">0", hint: "Plants are worked out for this length of one bed" },
      ...(countsPlants(c) ? [] : [{ id: "ppp" as const, label: `${U} per plant`, unit: c.tag, v: "" as const, min: ">=0" as const, hint: "Average of several plants" }]),
    ] } : { title: "Your count", f: [
      { id: "sam", label: "Length of the counted sample", u: "bed", v: 36, min: ">0", hint: "How much of the bed, along its length, you counted" },
      { id: "til", label: `${U} counted in the sample`, unit: c.tag, v: wheat ? c.trial[0] : "", min: ">=0", hint: "Count across the full width of the bed top" },
    ] },
    { title: G ? "Grains and weight" : "Produce weight", f: [
      { id: "gph", label: cap(c.per), ...(G ? { unit: "grains" } : { u: "weight" as const }), v: wheat ? c.trial[1] : "", min: ">=0",
        hint: G ? "Average of several, not the best ones" : "Average of several, weighed on a kitchen scale" },
      ...(G ? [{ id: "gkg" as const, label: "Grains in 1 kg", u: "grain" as const, v: c.grainsPerKg, min: ">0" as const, hint: c.note }] : []),
      { id: "mnd", label: "Weight of 1 maund", unit: "kg", v: 40, min: ">0" },
    ] },
    { title: "Allowances", wide: true, f: [
      ...(G ? [{ id: "bear" as const, label: `${cap(plainUnit(c))} that bear ${c.produce === "paddy" ? "grain" : c.produce}`, unit: "%", v: 70, min: ">=0" as const, pct: true, hint: "100% means every one bears" }] : []),
      { id: "rec", label: "Crop recovered at harvest", unit: "%", v: 70, min: ">=0", pct: true, hint: "100% means no harvest loss" },
    ] },
  ];
}

// ---------------- the sum ----------------
/** Every value in its base unit: feet, acres, inches, grains or grams, grains per kg, kg, percent. */
export type BaseValues = Partial<Record<FieldId, number>> & { useAcres: boolean };

export type Worked = {
  area: number; acres: number; hectares: number; share: number; bedA: number;
  samA: number; sec: number; tot: number; tpa: number;
  heads: number; grains: number; kg0: number; kg1: number;
  m1: number; mpa: number; kpa: number; kph: number; tpaT: number; tha: number;
  /** Plan by plant spacing only (NaN otherwise). Row length in inches; plants in the field, per acre, in the measured length. */
  pitch: number; rowIn: number; plants: number; plantsA: number; plantsS: number;
};

/** Plants in a measured length (inches) of one bed. */
export const plantsInLength = (rows: number, gapIn: number, lengthIn: number) => (rows * lengthIn) / gapIn;
/** Plants per acre, as the author's sheet: 43,560 sq ft ÷ bed to bed distance × rows ÷ plant to plant distance. */
export const plantsPerAcre = (rows: number, gapIn: number, bedToBedIn: number) => (SQ_FT_PER_ACRE * 144 * rows) / (bedToBedIn * gapIn);

/** Same steps as the author's sheet (Wheat calculator, column H). Weighed crops ignore "bear". */
export function work(c: CropPreset, x: BaseValues): Worked {
  const n = (id: FieldId) => x[id] ?? NaN;
  const G = c.mode === "grains";
  const area = x.useAcres ? n("acr") * SQ_FT_PER_ACRE : n("len") * n("wid");
  const acres = area / SQ_FT_PER_ACRE;
  const share = n("bed") / (n("bed") + n("fur"));
  const bedA = area * share;
  const samA = (n("bed") / 12) * (n("sam") / 12);
  const sec = bedA / samA;
  const pitch = n("bed") + n("fur");
  const rowIn = (area * 144 * n("row")) / pitch;
  const plants = rowIn / n("gap");
  const tot = sec * n("til");
  const heads = G ? (tot * n("bear")) / 100 : tot;
  const grains = heads * n("gph");
  const kg0 = G ? grains / n("gkg") : (tot * n("gph")) / 1000;
  const kg1 = (kg0 * n("rec")) / 100;
  const m1 = kg1 / n("mnd");
  const kpa = kg1 / acres;
  return {
    area, acres, hectares: acres / HA_PER_ACRE_INV, share, bedA, samA, sec, tot, tpa: tot / acres,
    heads, grains, kg0, kg1, m1, mpa: m1 / acres, kpa, kph: kpa * HA_PER_ACRE_INV, tpaT: kpa / 1000,
    tha: (kpa * HA_PER_ACRE_INV) / 1000,
    pitch, rowIn, plants, plantsA: plants / acres, plantsS: plantsInLength(n("row"), n("gap"), n("sam")),
  };
}

/** The working shown under the calculator: [id, label, how, unit, decimals ('%' = percent)]. */
export type Step = { id: keyof Worked; label: string; how: string; unit: string; d: number | "%" };
export function workingSteps(c: CropPreset, useAcres: boolean, plan = false): { title: string; s: Step[] }[] {
  const G = c.mode === "grains";
  const p = plainUnit(c);
  const P = cap(c.produce);
  return [
    { title: "Area", s: [
      { id: "area", label: "Total field area", how: useAcres ? "Acres × 43,560" : "Field length × field width", unit: "sq ft", d: 0 },
      { id: "acres", label: "Field area", how: "Total field area ÷ 43,560", unit: "acres", d: 2 },
      { id: "hectares", label: "Field area in hectares", how: "Acres ÷ 2.47105", unit: "ha", d: 2 },
      { id: "share", label: "Share under bed tops", how: "Bed width ÷ (bed width + furrow width)", unit: "of field area", d: "%" },
      { id: "bedA", label: "Bed top area", how: "Total field area × bed share", unit: "sq ft", d: 0 },
    ] },
    plan ? { title: countsPlants(c) ? "Plants" : `Plants and ${p}`, s: [
      { id: "pitch", label: "Bed to bed distance", how: "Bed width + furrow width (furrow centre to furrow centre)", unit: "inches", d: 0 },
      { id: "rowIn", label: "Length of all rows", how: "Field area in sq inches ÷ bed to bed distance × rows on the bed", unit: "inches", d: 0 },
      { id: "plants", label: "Plants in the field", how: "Length of all rows ÷ plant to plant distance", unit: "plants", d: 0 },
      { id: "plantsA", label: "Plants per acre", how: "Plants in the field ÷ acres", unit: "plants / acre", d: 0 },
      { id: "plantsS", label: "Plants in the measured length of bed", how: "Measured length ÷ plant to plant distance × rows", unit: "plants", d: 1 },
      ...(countsPlants(c) ? [] : [
        { id: "tot" as const, label: `${cap(p)} in the field`, how: `Plants in the field × ${p} per plant`, unit: c.tag, d: 0 },
        { id: "tpa" as const, label: `${cap(p)} per acre`, how: `${cap(p)} in the field ÷ acres`, unit: `${c.tag} / acre`, d: 0 },
      ]),
    ] } : { title: cap(p), s: [
      { id: "samA", label: "Counted sample area", how: "Bed width × sample length, in feet", unit: "sq ft", d: 2 },
      { id: "sec", label: "Samples that fit on the bed area", how: "Bed top area ÷ sample area", unit: "samples", d: 1 },
      { id: "tot", label: `${cap(p)} in the field`, how: `Samples × ${p} counted`, unit: c.tag, d: 0 },
      { id: "tpa", label: `${cap(p)} per acre`, how: `${cap(p)} in the field ÷ acres`, unit: `${c.tag} / acre`, d: 0 },
    ] },
    { title: P, s: [
      ...(G
        ? [
            { id: "heads" as const, label: `${cap(p)} bearing a crop`, how: `${cap(p)} in the field × share that bear`, unit: c.tag, d: 0 },
            { id: "grains" as const, label: "Grains in the field", how: `Bearing ${p} × ${c.per}`, unit: "grains", d: 0 },
            { id: "kg0" as const, label: `${P} before harvest loss`, how: "Grains ÷ grains in 1 kg", unit: "kg", d: 0 },
          ]
        : [{ id: "kg0" as const, label: `${P} before harvest loss`, how: `${cap(p)} in the field × grams each ÷ 1,000`, unit: "kg", d: 0 }]),
      { id: "kg1", label: "After harvest recovery", how: `${P} × share recovered`, unit: "kg", d: 0 },
    ] },
    { title: "Yield", s: [
      { id: "m1", label: "Whole field yield", how: "Kilograms ÷ weight of 1 maund", unit: "maunds", d: 1 },
      { id: "mpa", label: "Yield per acre", how: "Whole field yield ÷ acres", unit: "maunds / acre", d: 1 },
      { id: "kpa", label: "Weight per acre", how: "Kilograms ÷ acres", unit: "kg / acre", d: 0 },
      { id: "kph", label: "Weight per hectare", how: "kg per acre × 2.47105", unit: "kg / ha", d: 0 },
      { id: "tha", label: "Tonnes per hectare", how: "kg per hectare ÷ 1,000", unit: "t / ha", d: 2 },
    ] },
  ];
}

// ---------------- numbers and the shared message ----------------
export const fmtNum = (n: number, d: number) =>
  !Number.isFinite(n) ? "–" : n.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
/** Up to 4 decimals, no trailing zeros. */
export const fmtAny = (n: number) => (+(+n).toFixed(4)).toLocaleString("en-US", { maximumFractionDigits: 4 });

const SINGULAR: Record<string, string> = { acres: "acre", feet: "foot", inches: "inch", metres: "metre", hectares: "hectare", grams: "gram" };
/** A base value shown in the unit the visitor chose: "198 feet" (long) or "198 ft". */
export function showIn(u: Unit | null, n: number, long = false) {
  const v = +unitFromBase(u, n).toPrecision(5);
  const t = v.toLocaleString("en-US", { maximumFractionDigits: 4 });
  if (!u) return t;
  let w = long ? u.name : u.short;
  if (v === 1) w = SINGULAR[w] ?? w;
  return `${t} ${w}`;
}

const ICON: Record<string, string> = {
  wheat: "🌾", rice: "🌾", barley: "🌾", maize: "🌽", sorghum: "🌾", millet: "🌾", mustard: "🌼", sunflower: "🌻",
  cotton: "🌿", potato: "🥔", sugarcane: "🎋", onion: "🧅", "fruit-veg": "🍅", "custom-grains": "🌾",
};

/** Whole beds that fit across a field width (feet), for a bed top and furrow in inches. */
export const bedsAcross = (widthFt: number, bedIn: number, furrowIn: number) =>
  Math.max(1, Math.floor((widthFt * 12) / (bedIn + furrowIn) + 1e-6));
/** With only an area, the pictures draw a nearly square field (length 0.9 of the width, as 198 x 220 ft); feet. */
export const widthFromAcres = (acres: number) => Math.sqrt((acres * SQ_FT_PER_ACRE) / 0.9);
export const bedsText = (n: number) => (n === 1 ? "1 bed" : `${n.toLocaleString("en-US")} beds`);

/** Is this the full, theoretical yield (no allowances taken off)? */
export const isTheoretical = (c: CropPreset, x: BaseValues) =>
  c.mode === "grains" ? x.bear === 100 && x.rec === 100 : x.rec === 100;

/** The Copy / WhatsApp message, exactly as expected-messages.txt. *bold* and _italic_ are WhatsApp's own marks.
 *  show(id, base) gives a value in the unit chosen beside its box, with the long unit name. */
export function shareMessage(
  c: CropPreset, x: BaseValues, w: Worked,
  o: { stale: boolean; plan?: boolean; show: (id: FieldId, n: number) => string; gramsPer1000: boolean },
) {
  const G = c.mode === "grains";
  const p = plainUnit(c);
  const n = (id: FieldId) => x[id] ?? NaN;
  const acresTxt = fmtNum(w.acres, 2);
  return [
    `${ICON[c.key] ?? "🌱"} *${o.plan ? "POTENTIAL " : ""}${(c.low || "crop").toUpperCase()} YIELD${o.plan ? "" : " ESTIMATE"}*`,
    "_PQNK Crop Calculator, Pedaver_",
    "",
    "📊 *Yield per acre*",
    `*${fmtNum(w.mpa, 1)} maunds* of ${c.produce}`,
    `${fmtNum(w.kpa, 0)} kg per acre`,
    `${fmtNum(w.tha, 2)} tonnes per hectare`,
    "",
    `🚜 *Whole field (${acresTxt === "1.00" ? "1 acre" : `${acresTxt} acres`})*`,
    `*${fmtNum(w.m1, 1)} maunds*`,
    `${fmtNum(w.kg1, 0)} kg`,
    "",
    "📏 *Field and beds*",
    x.useAcres ? `• Field area: ${o.show("acr", n("acr"))}` : `• Field: ${o.show("len", n("len"))} × ${o.show("wid", n("wid"))}`,
    `• Bed top: ${o.show("bed", n("bed"))}`,
    `• Furrow: ${o.show("fur", n("fur"))}`,
    // a furrow of 0 means a flat field with no beds; an area alone gives only an "about" count
    ...(n("fur") > 0 ? [x.useAcres
      ? `• Beds in the field: about ${fmtNum(bedsAcross(widthFromAcres(n("acr")), n("bed"), n("fur")), 0)} (nearly square field)`
      : `• Beds in the field: ${fmtNum(bedsAcross(n("wid"), n("bed"), n("fur")), 0)}`] : []),
    "",
    ...(o.plan
      ? [
          "🌱 *Plants*",
          `• Rows on the bed: ${fmtAny(n("row"))}`,
          `• Plant to plant distance: ${o.show("gap", n("gap"))}`,
          `• Plants per acre: ${fmtNum(w.plantsA, 0)}`,
          `• Plants in ${o.show("sam", n("sam"))} of bed: ${fmtAny(+w.plantsS.toFixed(1))}`,
          ...(countsPlants(c) ? [] : [`• ${cap(p)} per plant: ${fmtAny(n("ppp"))}`]),
        ]
      : [
          "🔎 *Sample count*",
          `• Sample length: ${o.show("sam", n("sam"))}`,
          `• ${cap(p)} counted: ${fmtAny(n("til"))}`,
        ]),
    `• ${cap(c.per)}: ${G ? fmtAny(n("gph")) : o.show("gph", n("gph"))}`,
    ...(G ? [o.gramsPer1000 ? `• Weight of 1,000 grains: ${String(+(1e6 / n("gkg")).toPrecision(6))} grams` : `• Grains in 1 kg: ${fmtNum(n("gkg"), 0)}`] : []),
    ...(o.plan && countsPlants(c) ? [] : [`• ${cap(p)} per acre: ${fmtNum(w.tpa, 0)}`]),
    "",
    "⚖️ *Allowances*",
    ...(G ? [`• ${cap(p)} that bear: ${fmtAny(n("bear"))}%`] : []),
    `• Harvest recovery: ${fmtAny(n("rec"))}%`,
    `• 1 maund: ${fmtAny(n("mnd"))} kg`,
    "",
    ...(o.stale
      ? ["⚠️ _The sample size was changed after counting, so this figure may be wrong._", ""]
      : isTheoretical(c, x)
        ? ["⚠️ _Theoretical yield with no losses. The real harvest is usually lower._", ""]
        : []),
  ].join("\n").trim();
}

/** Plan by plant spacing, before the yield boxes are filled: the plant numbers alone. */
export function plantsMessage(c: CropPreset, x: BaseValues, w: Worked, show: (id: FieldId, n: number) => string) {
  const n = (id: FieldId) => x[id] ?? NaN;
  return [
    `🌱 *${c.low ? `${c.low.toUpperCase()} ` : ""}PLANTS PER ACRE*`,
    "_PQNK Crop Calculator, Pedaver_",
    "",
    `*${fmtNum(w.plantsA, 0)} plants per acre*`,
    `${fmtAny(+w.plantsS.toFixed(1))} plants in ${show("sam", n("sam"))} of bed`,
    "",
    `• Rows on the bed: ${fmtAny(n("row"))}`,
    `• Plant to plant distance: ${show("gap", n("gap"))}`,
    `• Bed top: ${show("bed", n("bed"))}`,
    `• Furrow: ${show("fur", n("fur"))}`,
  ].join("\n");
}

/** The same message as HTML, so headings stay bold when pasted into email or Word. */
export function richMessage(t: string) {
  return (
    "<div>" +
    t.replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/\*([^*\n]+)\*/g, "<b>$1</b>")
      .replace(/(^|\s)_([^\n]+)_(?=\n|$)/g, "$1<i>$2</i>")
      .replace(/\n/g, "<br>") +
    "</div>"
  );
}
