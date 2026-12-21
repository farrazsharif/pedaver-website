// Crop Yield Calculator (2026-12-21, author: "Add this crop yield calculator, useable for all crops on our website").
// Generalises Asif Sharif's wheat sheet (PQNK_Wheat_Yield_Calculator.xlsx): count the yield units across the full
// bed top over a measured length, scale the count to the bed area of the field (furrows excluded), then to grain or
// produce weight. Presets only change the words and the typical seed size; the counts are always the farmer's own.
// The wheat starting values are the author's supplied example.

export type YieldMode = "grains" | "weight";

/** How the crop is drawn in the field views. */
export type PlantKind = "cereal" | "maize" | "head" | "sunflower" | "pod" | "cotton" | "potato" | "cane" | "bulb" | "veg";

export type CropPreset = {
  key: string;
  name: string;
  mode: YieldMode;
  /** What the farmer counts in the sample, e.g. "tillers". */
  unit: string;
  /** grains mode: what is counted on each unit, e.g. "filled grains per head". weight mode: e.g. "seed cotton per boll". */
  perUnit: string;
  /** grains mode: typical grains (seeds) in 1 kg. weight mode: unused. */
  grainsPerKg?: number;
  /** Shown under the seed-size box. */
  note?: string;
  /** What the result weighs: grain, paddy, seed cotton, tubers... */
  produce: string;
  /** Urdu name, shown beside the English one. */
  urdu?: string;
  /** Short name for "Estimated ... yield". */
  short: string;
  plant: PlantKind;
  /** Site photo behind the result. */
  image: string;
};

export const CROP_PRESETS: CropPreset[] = [
  { key: "wheat", name: "Wheat", mode: "grains", unit: "tillers (stems)", perUnit: "filled grains per head", grainsPerKg: 20000, produce: "grain", note: "About 20,000 to 25,000 grains per kg, depending on the variety.", urdu: "گندم", short: "wheat", plant: "cereal", image: "/images/wheat-heads.jpg" },
  { key: "rice", name: "Rice (paddy)", mode: "grains", unit: "tillers (stems)", perUnit: "filled grains per panicle", grainsPerKg: 40000, produce: "paddy", note: "About 35,000 to 45,000 paddy grains per kg; fine Basmati grains are lighter. The result is paddy, before milling.", urdu: "دھان", short: "paddy", plant: "cereal", image: "/images/rice-pqnk-raised-beds-not-flooded.jpg" },
  { key: "barley", name: "Barley", mode: "grains", unit: "tillers (stems)", perUnit: "filled grains per head", grainsPerKg: 22000, produce: "grain", note: "About 20,000 to 25,000 grains per kg.", urdu: "جو", short: "barley", plant: "cereal", image: "/images/cereal-green.jpg" },
  { key: "maize", name: "Maize (corn)", mode: "grains", unit: "cobs", perUnit: "grains per cob", grainsPerKg: 3300, produce: "grain", note: "About 2,800 to 4,000 grains per kg.", urdu: "مکئی", short: "maize", plant: "maize", image: "/images/cereal-green.jpg" },
  { key: "sorghum", name: "Sorghum (jowar)", mode: "grains", unit: "heads", perUnit: "grains per head", grainsPerKg: 35000, produce: "grain", note: "About 30,000 to 40,000 grains per kg.", urdu: "جوار", short: "sorghum", plant: "head", image: "/images/cereal-green.jpg" },
  { key: "millet", name: "Pearl millet (bajra)", mode: "grains", unit: "heads (spikes)", perUnit: "grains per head", grainsPerKg: 120000, produce: "grain", note: "About 100,000 to 130,000 grains per kg.", urdu: "باجرہ", short: "bajra", plant: "head", image: "/images/cereal-green.jpg" },
  { key: "mustard", name: "Mustard / canola", mode: "grains", unit: "pods", perUnit: "seeds per pod", grainsPerKg: 250000, produce: "seed", note: "About 200,000 to 300,000 seeds per kg. Pods are many: count over a short length, for example 12 inches.", urdu: "سرسوں", short: "mustard", plant: "pod", image: "/images/young-crop-beds.jpg" },
  { key: "sesame", name: "Sesame (til)", mode: "grains", unit: "capsules", perUnit: "seeds per capsule", grainsPerKg: 330000, produce: "seed", note: "About 300,000 to 350,000 seeds per kg.", urdu: "تل", short: "sesame", plant: "pod", image: "/images/young-crop-beds.jpg" },
  { key: "linseed", name: "Linseed (alsi)", mode: "grains", unit: "capsules (bolls)", perUnit: "seeds per capsule", grainsPerKg: 180000, produce: "seed", note: "About 150,000 to 200,000 seeds per kg.", urdu: "السی", short: "linseed", plant: "pod", image: "/images/young-crop-beds.jpg" },
  { key: "sunflower", name: "Sunflower", mode: "grains", unit: "heads", perUnit: "filled seeds per head", grainsPerKg: 16000, produce: "seed", note: "About 14,000 to 20,000 seeds per kg.", urdu: "سورج مکھی", short: "sunflower", plant: "sunflower", image: "/images/young-crop-beds.jpg" },
  { key: "moong", name: "Moong / mash", mode: "grains", unit: "pods", perUnit: "seeds per pod", grainsPerKg: 27000, produce: "grain", note: "About 25,000 to 35,000 seeds per kg.", urdu: "مونگ / ماش", short: "moong", plant: "pod", image: "/images/young-crop-beds.jpg" },
  { key: "chickpea", name: "Chickpea (gram)", mode: "grains", unit: "pods", perUnit: "seeds per pod", grainsPerKg: 5500, produce: "grain", note: "About 4,000 to 6,500 seeds per kg; kabuli types are heavier.", urdu: "چنا", short: "gram", plant: "pod", image: "/images/young-crop-beds.jpg" },
  { key: "cotton", name: "Cotton", mode: "weight", unit: "open bolls", perUnit: "seed cotton per boll (grams)", produce: "seed cotton (phutti)", urdu: "کپاس", short: "cotton", plant: "cotton", image: "/images/crops/cotton-mulched-raised-beds.jpg" },
  { key: "potato", name: "Potato", mode: "weight", unit: "plants", perUnit: "tubers per plant, weighed (grams)", produce: "tubers", urdu: "آلو", short: "potato", plant: "potato", image: "/images/crops/potato-mulched-raised-beds.jpg" },
  { key: "sugarcane", name: "Sugarcane", mode: "weight", unit: "millable canes", perUnit: "stripped cane weight (grams)", produce: "cane", urdu: "گنا", short: "cane", plant: "cane", image: "/images/crops/sugarcane-raton-crop.jpg" },
  { key: "onion", name: "Onion / garlic", mode: "weight", unit: "bulbs", perUnit: "bulb weight (grams)", produce: "bulbs", urdu: "پیاز / لہسن", short: "onion and garlic", plant: "bulb", image: "/images/crops/garlic-harvest.jpg" },
  { key: "fruit-veg", name: "Vegetables and fruit", mode: "weight", unit: "plants", perUnit: "produce per plant, weighed (grams)", produce: "produce", urdu: "سبزیاں اور پھل", short: "vegetable and fruit", plant: "veg", image: "/images/crops/vegetables-squash-mulched-rows.jpg" },
  { key: "custom-grains", name: "Any other crop: count grains", mode: "grains", unit: "heads / pods", perUnit: "grains (seeds) per head or pod", grainsPerKg: 20000, produce: "grain", note: "Weigh 1,000 of your own grains: grains per kg = 1,000,000 ÷ weight in grams.", short: "grain", plant: "cereal", image: "/images/cereal-green.jpg" },
  { key: "custom-weight", name: "Any other crop: weigh the produce", mode: "weight", unit: "plants", perUnit: "produce per plant (grams)", produce: "produce", short: "crop", plant: "veg", image: "/images/young-crop-beds.jpg" },
];

export type YieldInputs = {
  mode: YieldMode;
  useAcres: boolean;
  fieldLengthFt: number;
  fieldWidthFt: number;
  fieldAcres: number;
  bedTopIn: number;
  furrowIn: number;
  sampleLengthIn: number;
  unitsCounted: number;
  /** grains mode: grains per unit. weight mode: grams per unit. */
  perUnit: number;
  grainsPerKg: number;
  bearingPct: number;
  recoveryPct: number;
  maundKg: number;
};

export const SQ_FT_PER_ACRE = 43560;
/** Acres in 1 hectare. */
export const HA_PER_ACRE_INV = 2.47105;

export type YieldResult =
  | { ok: false; message: string }
  | {
      ok: true;
      fieldSqFt: number;
      acres: number;
      bedShare: number;
      bedSqFt: number;
      sampleSqFt: number;
      sections: number;
      unitsInField: number;
      unitsPerAcre: number;
      bearingUnits: number;
      kgBeforeLoss: number;
      kgField: number;
      kgPerAcre: number;
      kgPerHectare: number;
      hectares: number;
      maundsPerAcre: number;
      maundsField: number;
      tonnesPerHectare: number;
    };

const ok = (n: number) => Number.isFinite(n);

/** Same steps as the author's sheet (Wheat calculator, column H). */
export function calculateYield(i: YieldInputs): YieldResult {
  const vals = [i.bedTopIn, i.furrowIn, i.sampleLengthIn, i.unitsCounted, i.perUnit, i.bearingPct, i.recoveryPct, i.maundKg];
  const area = i.useAcres ? [i.fieldAcres] : [i.fieldLengthFt, i.fieldWidthFt];
  if (![...vals, ...area].every(ok) || (i.mode === "grains" && !ok(i.grainsPerKg))) {
    return { ok: false, message: "Fill in every box to see the estimate." };
  }
  if (area.some((v) => v <= 0) || i.bedTopIn <= 0 || i.furrowIn < 0 || i.sampleLengthIn <= 0 || i.unitsCounted < 0 ||
      i.perUnit < 0 || i.maundKg <= 0 || (i.mode === "grains" && i.grainsPerKg <= 0) ||
      i.bearingPct < 0 || i.bearingPct > 100 || i.recoveryPct < 0 || i.recoveryPct > 100) {
    return { ok: false, message: "Check the numbers: sizes must be above zero and percentages between 0 and 100." };
  }
  const fieldSqFt = i.useAcres ? i.fieldAcres * SQ_FT_PER_ACRE : i.fieldLengthFt * i.fieldWidthFt;
  const acres = fieldSqFt / SQ_FT_PER_ACRE;
  const bedShare = i.bedTopIn / (i.bedTopIn + i.furrowIn);
  const bedSqFt = fieldSqFt * bedShare;
  const sampleSqFt = (i.bedTopIn / 12) * (i.sampleLengthIn / 12);
  const sections = bedSqFt / sampleSqFt;
  const unitsInField = sections * i.unitsCounted;
  const bearingUnits = unitsInField * (i.bearingPct / 100);
  const kgBeforeLoss =
    i.mode === "grains" ? (bearingUnits * i.perUnit) / i.grainsPerKg : (bearingUnits * i.perUnit) / 1000;
  const kgField = kgBeforeLoss * (i.recoveryPct / 100);
  const kgPerAcre = kgField / acres;
  return {
    ok: true,
    fieldSqFt,
    acres,
    bedShare,
    bedSqFt,
    sampleSqFt,
    sections,
    unitsInField,
    unitsPerAcre: unitsInField / acres,
    bearingUnits,
    kgBeforeLoss,
    kgField,
    kgPerAcre,
    kgPerHectare: kgPerAcre * HA_PER_ACRE_INV,
    hectares: acres / HA_PER_ACRE_INV,
    maundsPerAcre: kgPerAcre / i.maundKg,
    maundsField: kgField / i.maundKg,
    tonnesPerHectare: (kgPerAcre * HA_PER_ACRE_INV) / 1000,
  };
}

/** The author's wheat example, the sheet's starting values. */
export const WHEAT_EXAMPLE: YieldInputs = {
  mode: "grains",
  useAcres: false,
  fieldLengthFt: 198,
  fieldWidthFt: 220,
  fieldAcres: 1,
  bedTopIn: 42,
  furrowIn: 18,
  sampleLengthIn: 36,
  unitsCounted: 427,
  perUnit: 80,
  grainsPerKg: 20000,
  bearingPct: 100,
  recoveryPct: 100,
  maundKg: 40,
};
