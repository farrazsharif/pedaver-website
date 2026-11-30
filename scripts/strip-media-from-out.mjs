// Remove PDF files from the exported `out/` directory before deploying to
// Cloudflare Pages. The PDFs are served from Cloudflare R2 (https://files.pedaver.com),
// not from Pages, so shipping them would waste the build and hit Pages' 25 MiB
// per-file limit. The originals stay in /public (and are mirrored to R2 by the
// sync-media-r2 workflow); this only prunes the build OUTPUT, never the source.
//
// Used by `npm run build:pages` (the Cloudflare Pages build command). A plain
// `npm run build` leaves the PDFs in out/ so local preview still works.
import { readdirSync, statSync, rmSync, existsSync, appendFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";
let removed = 0;
let bytes = 0;
const moved = []; // site paths of removed PDFs, redirected to R2 below

function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(p);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".pdf")) {
      bytes += statSync(p).size;
      rmSync(p);
      moved.push("/" + p.slice(OUT.length + 1).split("\\").join("/"));
      removed += 1;
    }
  }
}

if (!existsSync(OUT)) {
  console.error(`strip-media: "${OUT}/" not found — run the build first`);
  process.exit(1);
}

walk(OUT);

// The page data names each PDF by its site path (e.g. /papers/x.pdf?v=2), and search
// engines follow those paths on pedaver.com, where the PDF no longer is. Send each one
// to its R2 copy (2026-11-30, Search Console "Not found (404)").
const MEDIA = "https://files.pedaver.com";
if (moved.length) {
  appendFileSync(
    join(OUT, "_redirects"),
    "\n# PDFs live on R2 (added by scripts/strip-media-from-out.mjs)\n" +
      moved.sort().map((m) => `${m} ${MEDIA}${m} 301`).join("\n") + "\n",
  );
}
console.log(
  `strip-media: removed ${removed} PDF(s) (${(bytes / 1048576).toFixed(0)} MB) from ${OUT}/ — these are served from R2 (redirects added)`,
);
