import { getFreeStackIntegrations } from "@/lib/integration-status";
import { adminSagePanelFlat } from "@/lib/admin-editorial-ui";

export function AdminIntegrationsPanel() {
  const rows = getFreeStackIntegrations();

  return (
    <section className={`${adminSagePanelFlat} p-5 shadow-[6px_6px_0_0_#203F30] sm:p-6`}>
      <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-[#6d5710]">Stack health</p>
      <h2 className="mt-1 font-display text-2xl italic text-[#203F30]">Integrations</h2>
      <ul className="mt-5 space-y-3">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex flex-wrap items-start justify-between gap-2 rounded-xl border-2 border-[#203F30]/25 bg-[#DCE8DF]/50 px-4 py-3"
          >
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#203F30]">{row.name}</p>
              {row.hint ? <p className="mt-1 text-xs text-[#4d6358]">{row.hint}</p> : null}
              <p className="mt-1 font-mono text-[10px] text-[#4d6358]/90">{row.envKeys.join(" · ")}</p>
            </div>
            <span
              className={`shrink-0 rounded-full border-2 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                row.connected
                  ? "border-[#76A77D] bg-[#E4EFE7] text-[#0B5A3D]"
                  : "border-[#C9A227] bg-[#F4F0DF] text-[#6d5710]"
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