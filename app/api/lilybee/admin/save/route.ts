import { NextRequest, NextResponse } from "next/server";
import { parseSite, saveSite } from "@/lib/lilybee";

export async function POST(req: NextRequest) {
  const site = parseSite(await req.json().catch(() => null));
  if (!site) return NextResponse.json({ error: "bad photo list" }, { status: 400 });
  await saveSite(site);
  return NextResponse.json({ ok: true });
}
