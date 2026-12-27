import crypto from "crypto";
import fs from "fs";
import path from "path";
import pictures from "@/lib/content/webPictures.json";

type Entry = { id: string; w: number; h: number; web?: boolean };

/**
 * The lighter web copy of a chapter, paper or field report picture, with its size so the page keeps the right space while
 * the picture loads. Copies are made by scripts/make-content-images.mjs. Falls back to the original when there is no copy,
 * or when the original has been replaced since the copy was made. Server components only (reads public/ at build time).
 */
export function webPicture(src: string): { src: string; width?: number; height?: number } {
  const key = src.split("?")[0];
  const entry = (pictures as Record<string, Entry>)[key];
  if (!entry) return { src };
  const file = path.join(process.cwd(), "public", key);
  if (!fs.existsSync(file)) return { src };
  const id = crypto.createHash("sha1").update(fs.readFileSync(file)).digest("hex").slice(0, 8);
  if (id !== entry.id) return { src };
  return { src: entry.web ? `/web-pictures${key}.webp?v=${id}` : src, width: entry.w, height: entry.h };
}
