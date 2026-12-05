import { head, put } from "@vercel/blob";
import base from "./lilybee-base.json";

export { ADMIN_COOKIE, VIEW_COOKIE, passwordMatches, tokenFor } from "./lilybee-auth";

export const SECTIONS = ["book", "people", "her", "made", "rest"] as const;
const MANIFEST = "lilybee/site.json";

export type Item = { l: string; s: string; w: number; h: number; z?: Size; b?: string };
export type Size = "sm" | "md" | "lg";
const SIZES: readonly unknown[] = ["sm", "md", "lg"];
export type Site = Record<(typeof SECTIONS)[number], Item[]>;

// Edits saved before placeholders existed lack them; borrow from the shipped set by URL.
function withPlaceholders(site: Site): Site {
  const known = new Map(Object.values(base as Site).flat().map((it) => [it.l, it.b]));
  for (const key of SECTIONS) site[key] = (site[key] ?? []).map((it) => (it.b || !known.get(it.l) ? it : { ...it, b: known.get(it.l) }));
  return site;
}

export async function readSite(): Promise<Site> {
  try {
    const meta = await head(MANIFEST);
    // An overwritten blob can be served stale by the CDN; the upload time busts that.
    const res = await fetch(`${meta.url}?v=${meta.uploadedAt.getTime()}`, { cache: "no-store" });
    if (res.ok) return withPlaceholders((await res.json()) as Site);
  } catch {
    // No saved edits yet: fall through to the shipped photo set.
  }
  return base as Site;
}

const okUrl = (u: unknown) =>
  typeof u === "string" && (u.startsWith("/lilybee/") || /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/lilybee\//.test(u));

export function parseSite(input: unknown): Site | null {
  if (!input || typeof input !== "object") return null;
  const out = {} as Site;
  for (const key of SECTIONS) {
    const list = (input as Record<string, unknown>)[key];
    if (!Array.isArray(list)) return null;
    out[key] = [];
    for (const raw of list) {
      const it = raw as Record<string, unknown>;
      if (!okUrl(it.l) || !okUrl(it.s) || !(Number(it.w) > 0) || !(Number(it.h) > 0)) return null;
      const blur = typeof it.b === "string" && it.b.startsWith("data:image/") && it.b.length < 4000 ? { b: it.b } : {};
      out[key].push({ l: it.l as string, s: it.s as string, w: Number(it.w), h: Number(it.h), ...(SIZES.includes(it.z) ? { z: it.z as Size } : {}), ...blur });
    }
  }
  return out;
}

export async function saveSite(site: Site) {
  await put(MANIFEST, JSON.stringify(site), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}
