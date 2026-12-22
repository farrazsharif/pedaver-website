// Checks the Crop Yield Calculator against the author's handoff (tests/yield-calculator/):
// the 25 cases in test-cases.json and the messages in expected-messages.txt.
// Run: npm test
import { readFileSync } from "node:fs";
import {
  UNITS, cropByKey, fieldGroups, plantsInLength, plantsPerAcre, shareMessage, showIn, unitByName, unitToBase, work,
  type BaseValues, type FieldId, type Unit, type UnitKind,
} from "../src/lib/content/yieldCalculator";

type Case = { crop: string; case: string; input: Record<string, { value: number; unit: string }>; expected: Record<string, number> };
const dir = new URL("../tests/yield-calculator/", import.meta.url);
const { cases } = JSON.parse(readFileSync(new URL("test-cases.json", dir), "utf8")) as { cases: Case[] };

let fails = 0;
const fail = (m: string) => { fails++; console.log("FAIL " + m); };

function setup(cropKey: string, input: Case["input"]) {
  const c = cropByKey(cropKey)!;
  const defs = fieldGroups(c).flatMap((g) => g.f);
  const units: Partial<Record<FieldId, Unit>> = {};
  const x: BaseValues = { useAcres: "acr" in input };
  for (const [id, { value, unit }] of Object.entries(input)) {
    const d = defs.find((f) => f.id === id);
    if (!d) throw new Error(`${cropKey}: no box ${id}`);
    let u: Unit | null = null;
    if (d.u) {
      const i = unitByName(d.u as UnitKind, unit);
      if (i < 0) throw new Error(`${cropKey}: unit ${unit} for ${id}`);
      u = UNITS[d.u][i];
      units[id as FieldId] = u;
    }
    x[id as FieldId] = unitToBase(u, value);
  }
  return { c, x, units };
}

for (const t of cases) {
  const { c, x } = setup(t.crop, t.input);
  const w = work(c, x);
  const got: Record<string, number> = {
    fieldSqFt: w.area, acres: w.acres, maundsPerAcre: w.mpa, kgPerAcre: w.kpa, tonnesPerHectare: w.tha,
    maundsWholeField: w.m1, kgWholeField: w.kg1, unitsPerAcre: w.tpa,
  };
  for (const [k, want] of Object.entries(t.expected)) {
    // "Allow for normal rounding in the last digit"
    const dec = (String(want).split(".")[1] ?? "").length;
    const tol = Math.max(1, 10 ** -dec) * 1.01;
    if (!(Math.abs(got[k] - want) <= tol)) fail(`${t.crop} / ${t.case}: ${k} = ${got[k]}, expected ${want}`);
  }
}
console.log(`${cases.length} cases checked`);

// ---- messages ----
const text = readFileSync(new URL("expected-messages.txt", dir), "utf8");
const expected = text.split(/^=== .* ===\n/m).slice(1).map((s) => s.trim());
const base = { len: { value: 198, unit: "feet" }, wid: { value: 220, unit: "feet" }, bed: { value: 42, unit: "inches" }, fur: { value: 18, unit: "inches" }, sam: { value: 36, unit: "inches" }, mnd: { value: 40, unit: "kg" } };
const msgs: [string, Case["input"], boolean][] = [
  ["wheat", { ...base, rec: { value: 100, unit: "%" }, bear: { value: 100, unit: "%" }, til: { value: 427, unit: "" }, gph: { value: 80, unit: "" }, gkg: { value: 20000, unit: "grains / kg" } }, false],
  ["wheat", { ...base, bed: { value: 30, unit: "inches" }, rec: { value: 100, unit: "%" }, bear: { value: 100, unit: "%" }, til: { value: 427, unit: "" }, gph: { value: 80, unit: "" }, gkg: { value: 20000, unit: "grains / kg" } }, true],
  ["cotton", { ...base, rec: { value: 90, unit: "%" }, til: { value: 130, unit: "" }, gph: { value: 3.2, unit: "grams" } }, false],
  ["wheat", { acr: { value: 8, unit: "kanal" }, bed: base.bed, fur: base.fur, sam: base.sam, mnd: base.mnd, rec: { value: 100, unit: "%" }, bear: { value: 100, unit: "%" }, til: { value: 427, unit: "" }, gph: { value: 80, unit: "" }, gkg: { value: 20000, unit: "grains / kg" } }, false],
];
msgs.forEach(([key, input, stale], i) => {
  const { c, x, units } = setup(key, input);
  const got = shareMessage(c, x, work(c, x), {
    stale, gramsPer1000: false,
    show: (id, n) => showIn(units[id] ?? null, n, true),
  });
  if (got !== expected[i]) {
    fail(`message ${i + 1}`);
    const a = got.split("\n"), b = expected[i].split("\n");
    for (let j = 0; j < Math.max(a.length, b.length); j++) if (a[j] !== b[j]) console.log(`  line ${j + 1}: got ${JSON.stringify(a[j])} want ${JSON.stringify(b[j])}`);
  }
});
console.log(`${msgs.length} messages checked`);

// ---- plan by plant spacing: the author's plants-per-acre sheet (2026-12-22) ----
// acre 220 x 198 ft, beds 60 in centre to centre, 2 rows, 30 in: row length 209,088 in, 6,970 plants per acre
const near = (what: string, got: number, want: number, tol = 0.5) => { if (!(Math.abs(got - want) <= tol)) fail(`${what} = ${got}, expected ${want}`); };
{
  const c = cropByKey("potato")!;
  const sheet: BaseValues = { useAcres: false, len: 220, wid: 198, bed: 42, fur: 18, row: 2, gap: 30, sam: 36, gph: 450, rec: 100, mnd: 40 };
  for (const [rows, gap] of [[2, 30], [1, 30], [3, 9], [4, 6]]) {
    const x: BaseValues = { ...sheet, row: rows, gap };
    x.til = plantsInLength(rows, gap, 36);
    const w = work(c, x);
    near(`${rows} rows ${gap} in, plants per acre`, w.plantsA, (2640 * 2376 * rows) / 60 / gap);
    near("plants per acre, short form", plantsPerAcre(rows, gap, 60), w.plantsA, 1e-6);
    near("same plants through the sample count", w.tpa, w.plantsA, 1e-6);
    near("maunds per acre", w.mpa, (w.plantsA * 450) / 1000 / 40, 1e-6);
  }
  const x: BaseValues = { ...sheet, til: plantsInLength(2, 30, 36) };
  const w = work(c, x);
  near("row length", w.rowIn, 209088);
  near("sheet plants per acre", w.plantsA, 6970);
  near("plants in 36 in of bed", w.plantsS, 2.4, 1e-9);
  const x2: BaseValues = { ...x, useAcres: true, acr: 2.5 };
  near("2.5 acres, plants", work(c, x2).plants, 6969.6 * 2.5);
  const m = shareMessage(c, x, w, { stale: false, plan: true, gramsPer1000: false, show: (id, n) => showIn(["len", "wid"].includes(id) ? UNITS.field[0] : id === "gph" ? UNITS.weight[0] : UNITS.bed[0], n, true) });
  for (const t of ["• Rows on the bed: 2", "• Plant to plant distance: 30 inches", "• Plants per acre: 6,970", "• Plants in 36 inches of bed: 2.4"]) if (!m.includes(t)) fail(`plan message lacks "${t}"`);
  console.log("plant spacing checked\n" + m);
}

if (fails) { console.log(`${fails} failed`); process.exit(1); }
console.log("All passed");
