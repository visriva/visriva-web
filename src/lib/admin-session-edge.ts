/** Edge-safe session token (must match `sessionToken()` in `admin-auth.ts`). */
export const ADMIN_COOKIE_NAME = "visriva_session";

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function expectedAdminSessionToken(): Promise<string | null> {
  const password = process.env.ADMIN_PASSWORD?.trim();
  const secret = (process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD)?.trim();
  if (!password || !secret) return null;
  return hmacSha256Hex(secret, `visriva:${password}`);
}

export async function adminSessionValid(cookieValue: string | undefined): Promise<boolean> {
  const expected = await expectedAdminSessionToken();
  if (!expected || !cookieValue || cookieValue.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= cookieValue.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}