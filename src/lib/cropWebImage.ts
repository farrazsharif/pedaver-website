import fs from "fs";
import path from "path";

/**
 * The lighter display copy of a crop picture (made by scripts/make-web-images.mjs), or the original picture when no copy
 * has been made yet. Server components only: it looks in public/ at build time.
 */
export function cropWebImage(src: string | undefined, size: "card" | "banner"): string | undefined {
  if (!src) return undefined;
  const copy = `/images/web/${path.parse(src).name}-${size}.webp`;
  return fs.existsSync(path.join(process.cwd(), "public", copy)) ? copy : src;
}
