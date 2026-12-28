import "server-only";

export type IntegrationRow = {
  id: string;
  name: string;
  connected: boolean;
  envKeys: string[];
  hint?: string;
};

export function getFreeStackIntegrations(): IntegrationRow[] {
  const supabaseOk = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
  const adminOk = Boolean(process.env.ADMIN_PASSWORD?.trim() && process.env.ADMIN_SESSION_SECRET?.trim());

  return [
    {
      id: "platform",
      name: "Production (Cloudflare Worker)",
      connected: supabaseOk && adminOk,
      envKeys: ["SUPABASE_SERVICE_ROLE_KEY", "ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"],
      hint: supabaseOk && adminOk ? "Dynamic mode — CMS and APIs use Supabase." : "Finish Worker secrets for full dynamic backend.",
    },
    {
      id: "resend",
      name: "Resend email alerts",
      connected: Boolean(process.env.RESEND_API_KEY?.trim()),
      envKeys: ["RESEND_API_KEY", "ALERT_EMAIL_TO (optional)", "RESEND_FROM (optional)"],
      hint: "Verify visriva.com in Resend, set RESEND_FROM to alerts@visriva.com, then add RESEND_API_KEY.",
    },
    {
      id: "oracle-sms",
      name: "Oracle SMS relay",
      connected: Boolean(process.env.ORACLE_RELAY_URL?.trim() && process.env.ORACLE_RELAY_SECRET?.trim()),
      envKeys: ["ORACLE_RELAY_URL", "ORACLE_RELAY_SECRET"],
      hint: "HTTPS relay on visriva-oracle (see docs/ORACLE_SMS_RELAY.md). Test: POST /api/admin/sms/test",
    },
    {
      id: "umami",
      name: "Umami analytics",
      connected: Boolean(
        process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() && process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim(),
      ),
      envKeys: ["NEXT_PUBLIC_UMAMI_SCRIPT_URL", "NEXT_PUBLIC_UMAMI_WEBSITE_ID"],
    },
    {
      id: "posthog",
      name: "PostHog analytics",
      connected: Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()),
      envKeys: ["NEXT_PUBLIC_POSTHOG_KEY", "NEXT_PUBLIC_POSTHOG_HOST (optional)"],
    },
    {
      id: "supabase",
      name: "Supabase DB",
      connected: supabaseOk,
      envKeys: [
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
      ],
    },
  ];
}