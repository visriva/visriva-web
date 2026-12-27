import "server-only";

type SendResult = { ok: true } | { ok: false; skipped: boolean; error?: string };

export async function sendScrapeCompleteEmail(
  to: string,
  query: string,
  location: string,
  resultCount: number,
  downloadPath: string,
): Promise<SendResult> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;

  if (!host || !user || !pass || !from) {
    return { ok: false, skipped: true };
  }

  const port = Number.parseInt(process.env.SMTP_PORT || "587", 10);
  const safeTo = to.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeTo)) {
    return { ok: false, skipped: false, error: "Invalid notify email." };
  }

  const base = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "http://localhost:3000";
  const csvUrl = `${base.replace(/\/$/, "")}${downloadPath}`;

  try {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host,
      port: Number.isFinite(port) ? port : 587,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: safeTo,
      subject: `Google Maps scrape complete: ${query} in ${location}`,
      html: `
        <h2>Scrape complete</h2>
        <p>Search: <strong>${escapeHtml(query)}</strong> in <strong>${escapeHtml(location)}</strong></p>
        <p>Results: <strong>${resultCount}</strong></p>
        <p><a href="${escapeHtml(csvUrl)}">Download CSV from admin</a> (sign in required)</p>
      `,
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, skipped: false, error: err instanceof Error ? err.message : "Email failed" };
  }
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}