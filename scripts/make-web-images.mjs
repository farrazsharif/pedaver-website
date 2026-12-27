// Lighter display copies of the site's own pictures (2026-12-28, Pedaver.com performance review).
// The originals are never changed. Copies go to public/images/web/ and are committed.
// Run after adding or replacing a crop picture:  node scripts/make-web-images.mjs
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const OUT = "public/images/web";
fs.mkdirSync(OUT, { recursive: true });

const cropSource = fs.readFileSync("src/lib/content/cropImages.ts", "utf8");
const crops = [...new Set(cropSource.match(/\/images\/[^"]+\.(?:jpe?g|png|webp)/g))];

// [source, name, resize options, webp options]
const logo = { quality: 90, alphaQuality: 100, effort: 6 };
const photo = { quality: 78, effort: 6 };
const jobs = [
  ["/images/pedaver-logo-white.png", "pedaver-logo-white", { height: 128 }, logo],
  ["/images/pqnk-logo.png", "pqnk-logo", { height: 128 }, logo],
  ["/images/pedaver-logo-glow.png", "pedaver-logo-glow", { height: 108 }, logo],
  ["/images/pqnk-bot-logo-128.png", "pqnk-bot-logo-128", { width: 128 }, logo],
  ["/images/pqnk-bot-logo-320.png", "pqnk-bot-logo-320", { width: 320 }, logo],
  ["/images/wheat-field-sunrise.jpg", "wheat-field-sunrise-1100", { width: 1100 }, { quality: 55, effort: 6 }],
  ["/images/wheat-field-sunrise.jpg", "wheat-field-sunrise", { width: 1600 }, { quality: 68, effort: 6 }],
  ["/images/cereal-green.jpg", "cereal-green", { width: 768 }, { quality: 45, effort: 6 }],
  ...crops.map((c) => [c, `${path.parse(c).name}-card`, { width: 800 }, photo]),
  ...crops.map((c) => [c, `${path.parse(c).name}-banner`, { width: 1600 }, photo]),
];

let before = 0;
let after = 0;
for (const [src, name, resize, webp] of jobs) {
  const input = path.join("public", src);
  const output = path.join(OUT, `${name}.webp`);
  await sharp(input).rotate().resize({ ...resize, withoutEnlargement: true }).webp(webp).toFile(output);
  const a = fs.statSync(input).size;
  const b = fs.statSync(output).size;
  if (b >= a) {
    fs.rmSync(output); // the original is already the lighter one; cropWebImage falls back to it
    console.log(`${name}: original kept`);
    continue;
  }
  before += a;
  after += b;
  console.log(`${name}: ${Math.round(a / 1024)} KB -> ${Math.round(b / 1024)} KB`);
}
console.log(`total ${Math.round(before / 1024)} KB -> ${Math.round(after / 1024)} KB`);
