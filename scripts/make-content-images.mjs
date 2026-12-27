// Lighter web copies of the pictures inside chapters, papers and field reports (2026-12-28, Asif).
// The originals are never changed. Copies go to public/web-pictures/<same path>.webp, at most 1600 px wide so that the
// small lettering in the infographics stays readable when a farmer zooms in on a phone.
// Runs by itself before every build and only does what is new or replaced; commit public/web-pictures and the manifest.
// If it cannot run (no sharp on the build machine) the pages simply show the originals, see src/lib/webPicture.ts.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOTS = ["books", "papers", "field-evidence"];
const OUT = "public/web-pictures";
const MANIFEST = "src/lib/content/webPictures.json";
const old = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : {};
const next = {};
let sharp = null;
let made = 0;

function* walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (/\.(png|jpe?g)$/i.test(e.name)) yield p;
  }
}

try {
  for (const root of ROOTS) {
    for (const file of walk(path.join("public", root))) {
      const key = file.slice("public".length);
      const data = fs.readFileSync(file);
      const id = crypto.createHash("sha1").update(data).digest("hex").slice(0, 8);
      const target = `${OUT}${key}.webp`;
      if (old[key]?.id === id && (!old[key].web || fs.existsSync(target))) {
        next[key] = old[key];
        continue;
      }
      sharp ??= (await import("sharp")).default;
      const out = await sharp(data)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82, smartSubsample: true, effort: 6 })
        .toBuffer({ resolveWithObject: true });
      // Keep a copy only when it saves the reader something real.
      const web = out.data.length < data.length * 0.75;
      if (web) {
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, out.data);
      } else fs.rmSync(target, { force: true });
      next[key] = { id, w: out.info.width, h: out.info.height, ...(web ? { web: true } : {}) };
      made++;
    }
  }
  for (const key of Object.keys(old)) if (!next[key]) fs.rmSync(`${OUT}${key}.webp`, { force: true });
  if (made || Object.keys(old).length !== Object.keys(next).length)
    fs.writeFileSync(MANIFEST, "{\n" + Object.keys(next).sort().map((k) => `${JSON.stringify(k)}:${JSON.stringify(next[k])}`).join(",\n") + "\n}\n");
  console.log(`web pictures: ${made} made, ${Object.keys(next).length} in all`);
} catch (e) {
  console.warn("web pictures: skipped, pages use the originals where no copy exists:", e.message);
}
