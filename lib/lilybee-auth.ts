export const VIEW_COOKIE = "lilybee-view";
export const ADMIN_COOKIE = "lilybee-admin";

// Passwords are compared lowercased so a phone's auto-capitalised first letter still gets in.
const normalise = (p: string) => p.trim().toLowerCase();

// The cookie holds a hash rather than the password, since this repo and its cookies are both visible.
export async function tokenFor(kind: "view" | "admin"): Promise<string | null> {
  const pw = process.env[kind === "view" ? "LILYBEE_PASSWORD" : "LILYBEE_ADMIN_PASSWORD"];
  if (!pw) return null;
  const bytes = new TextEncoder().encode(`lilybee:${kind}:${normalise(pw)}`);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Buffer.from(hash).toString("hex");
}

export async function passwordMatches(kind: "view" | "admin", attempt: string) {
  const pw = process.env[kind === "view" ? "LILYBEE_PASSWORD" : "LILYBEE_ADMIN_PASSWORD"];
  return !!pw && normalise(attempt) === normalise(pw);
}
