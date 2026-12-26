import { getFreeStackIntegrations } from "@/lib/integration-status";

export function AdminIntegrationsPanel() {
  const rows = getFreeStackIntegrations();

  return (
    <section className="rounded-2xl border border-gold/25 bg-[linear-gradient(180deg,#0D2117_0%,#081912_100%)] p-5 sm:p-6">
      <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-gold">Stack health</p>
      <h2 className="mt-1 font-display text-2xl italic text-cream">Integrations</h2>
      <ul className="mt-5 space-y-3">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-white/10 bg-black/20 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-cream">{row.name}</p>
              {row.hint ? <p className="mt-1 text-xs text-mist">{row.hint}</p> : null}
              <p className="mt-1 font-mono text-[10px] text-mist/80">{row.envKeys.join(" · ")}</p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                row.connected
                  ? "border-emerald-400/40 bg-emerald-900/40 text-emerald-200"
                  : "border-gold/35 bg-gold/10 text-gold-2"
              }`}
            >
              {row.connected ? "Connected" : "Setup"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}