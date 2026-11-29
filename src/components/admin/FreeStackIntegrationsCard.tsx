import { CheckCircle2, CircleDashed } from "lucide-react";
import { getFreeStackIntegrations } from "@/lib/integration-status";

export function FreeStackIntegrationsCard() {
  const integrations = getFreeStackIntegrations();
  const connected = integrations.filter((i) => i.connected).length;

  return (
    <section className="rounded-2xl border border-gold/25 bg-[#0D2117]/80 p-5 sm:p-6">
      <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-gold">Free stack</p>
      <h2 className="mt-1 font-display text-2xl italic text-cream">Integrations status</h2>
      <p className="mt-2 text-sm text-mist">
        {connected} of {integrations.length} connected via Cloudflare Worker variables and secrets.
      </p>

      <ul className="mt-5 space-y-3">
        {integrations.map((item) => (
          <li
            key={item.id}
            className="rounded-xl border border-gold/15 bg-[#041A13]/60 px-4 py-3"
          >
            <div className="flex items-start gap-3">
              {item.connected ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden />
              ) : (
                <CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-gold/50" aria-hidden />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-cream">{item.name}</p>
                <p className="mt-0.5 text-xs text-mist">
                  {item.connected ? "Connected" : "Not configured"}
                  {item.hint ? ` — ${item.hint}` : ""}
                </p>
                <p className="mt-2 font-mono text-[10px] leading-5 text-champagne/90">
                  {item.envKeys.join(" · ")}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs leading-relaxed text-mist">
        Add keys under Cloudflare → Workers & Pages → visriva-web → Settings → Variables and Secrets, then redeploy.
        For Resend, verify{" "}
        <code className="text-champagne">visriva.com</code> (SPF + DKIM DNS) and use{" "}
        <code className="text-champagne">RESEND_FROM=Visriva Alerts &lt;alerts@visriva.com&gt;</code>. Monitor uptime at{" "}
        <code className="text-champagne">/api/health</code>.
      </p>
    </section>
  );
}