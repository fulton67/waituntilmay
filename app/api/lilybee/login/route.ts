import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE, VIEW_COOKIE, passwordMatches, tokenFor } from "@/lib/lilybee";

export async function POST(req: NextRequest) {
  const { password = "", admin = false } = (await req.json().catch(() => ({}))) as { password?: string; admin?: boolean };
  const kind = admin ? "admin" : "view";
  if (!(await passwordMatches(kind, password))) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  const opts = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 };
  // Whoever can edit can also look, so the admin password opens the site too.
  res.cookies.set(VIEW_COOKIE, (await tokenFor("view")) ?? "", opts);
  if (admin) res.cookies.set(ADMIN_COOKIE, (await tokenFor("admin"))!, opts);
  return res;
}
