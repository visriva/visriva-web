import "server-only";
import { isValidIndianMobile } from "@/lib/validation";

export type SmsSendResult = { ok: boolean; error?: string; status?: number; skipped?: boolean };

/** E.164 for India (+91XXXXXXXXXX). Returns null if not a valid Indian mobile. */
export function normalizeIndianMobileE164(raw: string): string | null {
  const input = raw.trim();
  if (!isValidIndianMobile(input)) return null;
  const digits = input.replace(/\D/g, "");
  const mobile = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits.slice(-10);
  return `+91${mobile}`;
}

/** POST to visriva-oracle relay (Caddy HTTPS or Cloudflare Tunnel). Server-only. */
export async function sendViaOracle(phone: string, message: string): Promise<SmsSendResult> {
  const url = process.env.ORACLE_RELAY_URL?.trim();
  const secret = process.env.ORACLE_RELAY_SECRET?.trim();
  if (!url || !secret) {
    return { ok: false, skipped: true, error: "Oracle relay not configured" };
  }

  const to = normalizeIndianMobileE164(phone);
  if (!to) {
    return { ok: false, error: "Invalid phone for SMS" };
  }

  const text = message.trim().slice(0, 640);
  if (!text) {
    return { ok: false, error: "Empty message" };
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-relay-secret": secret,
      },
      body: JSON.stringify({ phone: to, message: text }),
      signal: AbortSignal.timeout(25_000),
    });

    if (!res.ok) {
      const detail = (await res.text().catch(() => "")).slice(0, 200);
      console.error("[sms] Oracle relay error", res.status, detail);
      return { ok: false, status: res.status, error: detail || `HTTP ${res.status}` };
    }

    return { ok: true, status: res.status };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Relay request failed";
    console.error("[sms] Oracle relay failed", msg);
    return { ok: false, error: msg };
  }
}

export function isOracleSmsConfigured(): boolean {
  return Boolean(process.env.ORACLE_RELAY_URL?.trim() && process.env.ORACLE_RELAY_SECRET?.trim());
}