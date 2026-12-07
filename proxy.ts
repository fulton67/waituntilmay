import { NextRequest, NextResponse } from "next/server";
import { DEV_COOKIE, readDevToken } from "./crm/lib/dev-session";
import { devAuthEnabled, supabaseConfig } from "./crm/lib/env";
import { refreshSupabaseSession } from "./crm/lib/supabase/proxy";
import { ADMIN_COOKIE, tokenFor } from "./lib/lilybee-auth";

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

// Link previews (iMessage, WhatsApp, Slack…) can't log in, so they get just the title and collage, never the photos.
const PREVIEW_BOT = /facebookexternalhit|facebot|twitterbot|slackbot|discordbot|whatsapp|telegrambot|linkedinbot|applebot|pinterest|redditbot|skypeuripreview|embedly|iframely|google-pagerenderer/i;
const SHARE_CARDS: Record<string, { title: string; image: string }> = {
  "/lilybee/admin/oxy": { title: "work in progress for oxy", image: "https://lilybee.site/lilybee/assets/og-oxy.jpg" },
};
function shareCard({ title, image }: { title: string; image: string }, href: string) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><meta property="og:title" content="${title}"><meta property="og:site_name" content="Lily Buck"><meta property="og:type" content="website"><meta property="og:url" content="${href.replace(/"/g, "")}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="2400"><meta property="og:image:height" content="1260"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}"><link rel="apple-touch-icon" href="/lilybee/assets/apple-touch-icon.png"><link rel="icon" href="/lilybee/assets/favicon.png"></head><body></body></html>`;
  return new NextResponse(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

// The portfolio is public; only the photo editor and its API sit behind the admin password.
async function lilybeeAdmin(req: NextRequest) {
  const expected = await tokenFor("admin");
  if (expected && req.cookies.get(ADMIN_COOKIE)?.value === expected) return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const share = SHARE_CARDS[req.nextUrl.pathname.replace(/\/$/, "")];
  if (share && PREVIEW_BOT.test(req.headers.get("user-agent") ?? "")) return shareCard(share, req.nextUrl.href);
  const url = req.nextUrl.clone();
  url.pathname = "/lilybee/login";
  url.search = `?admin=1&next=${encodeURIComponent(req.nextUrl.pathname)}`;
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
  if (pathname === "/admin") {
    if (!LILYBEE_HOST.test(req.headers.get("host") ?? "")) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/lilybee/admin";
    return NextResponse.redirect(url);
  }
  if (pathname.startsWith("/lilybee/admin") || pathname.startsWith("/api/lilybee/admin")) return lilybeeAdmin(req);
  if (pathname.startsWith("/crm")) return crm(req);
  return lunchBells(req);
}

export const config = {
  matcher: ["/admin", "/lilybee/admin/:path*", "/lilybee/admin", "/api/lilybee/admin/:path*", "/lunch-bells", "/lunch-bells/:path*", "/crm", "/crm/:path*"],
};
