import "server-only";

export type VisrivaAlertKind = "Station Quote" | "Contact Form" | "/qr Giveaway Entry";

export type VisrivaAlertPayload = {
  kind: VisrivaAlertKind;
  name?: string;
  phone?: string;
  email?: string;
  instagram?: string;
  stations?: string;
  eventDate?: string;
  venue?: string;
  city?: string;
  company?: string;
  notes?: string;
  estimatedFrom?: number | null;
};

const DEFAULT_TO = "visriva.work@gmail.com";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string | undefined | null) {
  if (!value?.trim()) return "";
  return `<tr><td style="padding:8px 12px;border-bottom:1px solid #1a3d2e;color:#C9A227;font-size:11px;text-transform:uppercase;letter-spacing:.08em;width:140px">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #1a3d2e;color:#E6DEC8">${escapeHtml(value.trim())}</td></tr>`;
}

function plainLine(label: string, value: string | undefined | null) {
  if (!value?.trim()) return "";
  return `${label}: ${value.trim()}`;
}

function buildHtml(payload: VisrivaAlertPayload, when: string) {
  const estimate =
    payload.estimatedFrom != null && Number.isFinite(payload.estimatedFrom)
      ? `₹${Math.round(payload.estimatedFrom).toLocaleString("en-IN")}+`
      : "";

  const rows = [
    row("Type", payload.kind),
    row("Name", payload.name),
    row("Phone / WhatsApp", payload.phone),
    row("Email", payload.email),
    row("Instagram", payload.instagram),
    row("Company", payload.company),
    row("Stations", payload.stations),
    row("Event date", payload.eventDate),
    row("Venue", payload.venue),
    row("City", payload.city),
    row("Estimate from", estimate || undefined),
    row("Notes", payload.notes),
    row("Received", when),
  ].join("");

  return `<!DOCTYPE html><html><body style="margin:0;background:#041A13;font-family:system-ui,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:24px auto;background:#07291E;border:2px solid #C9A227;border-radius:12px;overflow:hidden">
<tr><td style="padding:20px 24px;background:#0B3D2E"><span style="color:#C9A227;font-size:11px;letter-spacing:.2em;text-transform:uppercase">Visriva alert</span><h1 style="margin:8px 0 0;color:#F5F0DF;font-size:22px;font-weight:600">${escapeHtml(payload.kind)}</h1></td></tr>
<tr><td style="padding:8px 12px 20px"><table width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
</table></body></html>`;
}

function buildText(payload: VisrivaAlertPayload, when: string) {
  const estimate =
    payload.estimatedFrom != null && Number.isFinite(payload.estimatedFrom)
      ? `₹${Math.round(payload.estimatedFrom).toLocaleString("en-IN")}+`
      : "";

  return [
    `Visriva — ${payload.kind}`,
    "",
    plainLine("Name", payload.name),
    plainLine("Phone / WhatsApp", payload.phone),
    plainLine("Email", payload.email),
    plainLine("Instagram", payload.instagram),
    plainLine("Company", payload.company),
    plainLine("Stations", payload.stations),
    plainLine("Event date", payload.eventDate),
    plainLine("Venue", payload.venue),
    plainLine("City", payload.city),
    estimate ? `Estimate from: ${estimate}` : "",
    plainLine("Notes", payload.notes),
    `Received: ${when}`,
  ]
    .filter(Boolean)
    .join("\n");
}

/** Sends an internal studio alert via Resend. No-ops with a console warning when unconfigured. */
export async function sendVisrivaAlertEmail(payload: VisrivaAlertPayload): Promise<{ sent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.warn("[notify] RESEND_API_KEY is not set — alert email skipped for:", payload.kind);
    return { sent: false };
  }

  const to = (process.env.ALERT_EMAIL_TO?.trim() || DEFAULT_TO).split(",").map((s) => s.trim()).filter(Boolean);
  const from = process.env.RESEND_FROM?.trim() || "Visriva Alerts <alerts@visriva.com>";

  const when = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const subject = `[Visriva] ${payload.kind}${payload.name ? ` — ${payload.name}` : ""}`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to,
        subject,
        html: buildHtml(payload, when),
        text: buildText(payload, when),
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[notify] Resend API error", response.status, detail.slice(0, 300));
      return { sent: false };
    }

    return { sent: true };
  } catch (error) {
    console.error("[notify] Failed to send alert", error instanceof Error ? error.message : error);
    return { sent: false };
  }
}