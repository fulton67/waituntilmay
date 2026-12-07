import { NextRequest, NextResponse } from "next/server";
import { list, put } from "@vercel/blob";
import photos from "@/lib/lilybee-oxy.json";

const PREFIX = "lilybee/oxy-stars/";
const ids = new Set(photos.map((p) => p.i));
const slug = (name: string) => name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 32);

export async function GET() {
  const stars: Record<string, string[]> = {};
  const { blobs } = await list({ prefix: PREFIX });
  await Promise.all(
    blobs.map(async (b) => {
      // Overwritten blobs can come back stale from the CDN; the upload time busts that.
      const res = await fetch(`${b.url}?v=${new Date(b.uploadedAt).getTime()}`, { cache: "no-store" });
      if (!res.ok) return;
      const body = (await res.json()) as { name?: string; ids?: string[] };
      if (body.name && Array.isArray(body.ids)) stars[body.name] = body.ids.filter((i) => ids.has(i));
    }),
  );
  return NextResponse.json({ photos, stars }, { headers: { "cache-control": "no-store" } });
}

// Each person owns one file, so two people starring at once never overwrite each other.
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { name?: unknown; ids?: unknown } | null;
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 32) : "";
  if (!slug(name) || !Array.isArray(body?.ids)) return NextResponse.json({ error: "bad request" }, { status: 400 });
  const clean = [...new Set(body.ids.filter((i): i is string => typeof i === "string" && ids.has(i)))];
  await put(`${PREFIX}${slug(name)}.json`, JSON.stringify({ name, ids: clean }), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  return NextResponse.json({ ok: true });
}
