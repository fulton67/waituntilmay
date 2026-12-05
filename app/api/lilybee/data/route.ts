import { readSite } from "@/lib/lilybee";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const site = await readSite();
  if (new URL(req.url).searchParams.has("json")) return Response.json(site, { headers: { "Cache-Control": "no-store" } });
  return new Response(`window.SITE = ${JSON.stringify(site)};\n`, {
    headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" },
  });
}
