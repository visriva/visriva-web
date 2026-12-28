import "server-only";
import { isOracleSmsConfigured, sendViaOracle } from "@/lib/sms";

const BRAND = "Visriva";

function firstName(contactName: string | null | undefined) {
  const bit = contactName?.trim().split(/\s+/)[0];
  return bit || "there";
}

export async function smsLeadReceived(phone: string | null | undefined, contactName: string | null | undefined) {
  if (!isOracleSmsConfigured() || !phone?.trim()) return { ok: false, skipped: true as const };
  const message = `Hi ${firstName(contactName)}, thanks — ${BRAND} received your event enquiry. Our team will contact you soon. visriva.com`;
  return sendViaOracle(phone, message);
}

const STATUS_MESSAGES: Record<string, (name: string) => string> = {
  contacted: (name) => `Hi ${name}, ${BRAND} here — we're reviewing your enquiry and will follow up shortly.`,
  quoted: (name) => `Hi ${name}, your ${BRAND} event quote is ready. Reply here or check WhatsApp/email for details.`,
  confirmed: (name) => `Hi ${name}, your ${BRAND} event is confirmed. We'll share setup and timing details soon.`,
};

export async function smsLeadStatusChange(
  phone: string | null | undefined,
  contactName: string | null | undefined,
  newStatus: string,
) {
  if (!isOracleSmsConfigured() || !phone?.trim()) return { ok: false, skipped: true as const };
  const build = STATUS_MESSAGES[newStatus];
  if (!build) return { ok: false, skipped: true as const };
  return sendViaOracle(phone, build(firstName(contactName)));
}

export async function smsBookingStatusChange(
  phone: string | null | undefined,
  eventName: string,
  newStatus: string,
) {
  if (!isOracleSmsConfigured() || !phone?.trim()) return { ok: false, skipped: true as const };
  if (newStatus !== "confirmed") return { ok: false, skipped: true as const };
  const label = eventName.trim() || "your event";
  return sendViaOracle(phone, `${BRAND}: "${label}" is confirmed. We'll share crew and timing details soon.`);
}

export async function smsCustom(phone: string, message: string) {
  return sendViaOracle(phone, message);
}