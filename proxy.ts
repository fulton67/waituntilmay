import { NextRequest, NextResponse } from "next/server";
import { DEV_COOKIE, readDevToken } from "./crm/lib/dev-session";
import { devAuthEnabled, supabaseConfig } from "./crm/lib/env";
import { refreshSupabaseSession } from "./crm/lib/supabase/proxy";
import { ADMIN_COOKIE, VIEW_COOKIE, tokenFor } from "./lib/lilybee-auth";

const LUNCH_BELLS_COOKIE = "lb-auth";
// Sign-in, invite links, the magic-link landings, sign-out, and static brand assets (the sign-in page needs the wordmark).
const CRM_PUBLIC = ["/crm/sign-in", "/crm/join/", "/crm/auth/", "/crm/brand/", "/crm/api/health"];
// These set their own auth cookies; refreshing first could clear the PKCE code verifier they need.
const CRM_OWN_COOKIES = ["/crm/auth/callback", "/crm/auth/confirm", "/crm/auth/sign-out"];

function lunchBells(req: NextRequest) {
  if (req.nextUrl.pathname === "/lunch-bells/login") return NextResponse.next();

  const auth = req.cookies.get(LUNCH_BELLS_COOKIE)?.value;
  const password = process.env.LUNCH_BELLS_PASSWORD;

  if (password && auth === password) return NextResponse.next();

  const loginUrl = req.nextUrl.clone();
  loginUrl.pathname = "/lunch-bells/login";
  return NextResponse.redirect(loginUrl);
}

const LILYBEE_HOST = /^(www\.)?lilybee\.site$/;
const LILYBEE_OPEN = ["/lilybee/login", "/api/lilybee/login"];

async function lilybee(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LILYBEE_OPEN.some((p) => pathname.startsWith(p))) return NextResponse.next();

  const admin = pathname.startsWith("/lilybee/admin") || pathname.startsWith("/api/lilybee/admin");
  const kind = admin ? "admin" : "view";
  const expected = await tokenFor(kind);
  if (expected && req.cookies.get(kind === "admin" ? ADMIN_COOKIE : VIEW_COOKIE)?.value === expected) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/lilybee/login";
  url.search = admin ? "?admin=1" : "";
  return NextResponse.redirect(url);
}

async function crm(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (CRM_OWN_COOKIES.some((p) => pathname.startsWith(p))) return NextResponse.next();
  let response = NextResponse.next();
  let email: string | null;

  if (devAuthEnabled()) {
    email = readDevToken(req.cookies.get(DEV_COOKIE)?.value);
  } else if (supabaseConfig()) {
    ({ response, email } = await refreshSupabaseSession(req));
  } else {
    email = null;
  }

  if (CRM_PUBLIC.some((p) => pathname.startsWith(p))) return response;
  // Signed in is enough here; layouts and server actions decide interviewer vs intern vs no access.
  if (email) return response;

  const url = req.nextUrl.clone();
  url.pathname = "/crm/sign-in";
  url.search = "";
  return NextResponse.redirect(url);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/") return LILYBEE_HOST.test(req.headers.get("host") ?? "") ? lilybee(req) : NextResponse.next();
  if (pathname.startsWith("/lilybee") || pathname.startsWith("/api/lilybee")) return lilybee(req);
  if (pathname.startsWith("/crm")) return crm(req);
  return lunchBells(req);
}

export const config = {
  matcher: ["/", "/lilybee", "/lilybee/:path*", "/api/lilybee/:path*", "/lunch-bells", "/lunch-bells/:path*", "/crm", "/crm/:path*"],
};
