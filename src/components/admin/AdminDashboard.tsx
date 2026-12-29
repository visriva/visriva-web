import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { AdminIntegrationsPanel } from "@/components/admin/AdminIntegrationsPanel";
import { AdminModuleGrid } from "@/components/admin/AdminModuleGrid";
import { AdminOpsMetrics } from "@/components/admin/AdminOpsMetrics";
import { AdminPlaybookHub } from "@/components/admin/AdminPlaybookHub";
import { getAdminDashboardStats, getRecentLeads } from "@/lib/admin-dashboard-stats";
import {
  adminSageHero,
  adminSageKicker,
  adminSageKpi,
  adminSageKpiHighlight,
  adminSagePanel,
  adminSageTitle,
} from "@/lib/admin-editorial-ui";

function waLink(phone: string | null) {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}`;
}

function stationsLabel(services: { name?: string; quantity?: number }[] | null) {
  if (!services?.length) return "—";
  return services
    .map((s) => (s.quantity ? `${s.name ?? "Station"} ×${s.quantity}` : s.name ?? "Station"))
    .join(", ");
}

const when = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export async function AdminDashboard() {
  const [stats, recent] = await Promise.all([getAdminDashboardStats(), getRecentLeads(10)]);

  const kpis = [
    { label: "Total enquiries", value: stats.totalLeads, badge: stats.readError ? "Offline" : "All briefs", gold: false },
    { label: "New unread leads", value: stats.newLeads, badge: "Needs reply", gold: true },
    { label: "QR entries this week", value: stats.qrEntriesThisWeek, badge: "Giveaway", gold: false },
    { label: "Live services", value: stats.activeServices, badge: "Published", gold: false },
  ];

  return (
    <div className="space-y-12">
      <div className={adminSageHero}>
        <p className={adminSageKicker}>Executive overview</p>
        <h1 className={`mt-2 text-5xl sm:text-6xl ${adminSageTitle}`}>Dashboard</h1>
        <p className="mt-3 max-w-xl text-sm text-[#4d6358]">
          New here? Use <strong className="font-semibold text-[#203F30]">Start here</strong> below — step-by-step cards for
          founder, sections, footer, leads, and more.
        </p>
        <Link
          href="/admin#admin-playbook"
          className="mt-5 inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-[#C9A227] bg-[#F4F0DF] px-5 text-[10px] font-bold uppercase tracking-wider text-[#6d5710] shadow-[3px_3px_0_0_#203F30] hover:bg-[#F8F7EF]"
        >
          Open editor guide
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <AdminPlaybookHub />

      <AdminOpsMetrics />

      <Link href="/admin/marketing" className={`${adminSagePanel} flex flex-wrap items-center justify-between gap-4 px-5 py-5 transition hover:bg-[#DCE8DF] sm:px-6`}>
        <div>
          <p className={adminSageKicker}>Marketing intelligence</p>
          <h2 className={`mt-1 text-2xl ${adminSageTitle}`}>Google Search Console</h2>
          <p className="mt-1 text-sm text-[#4d6358]">See your latest organic search performance, keywords, and ranking opportunities.</p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-4 py-2 text-xs font-semibold text-[#203F30]">
          Open analytics <ArrowUpRight className="h-4 w-4" aria-hidden />
        </span>
      </Link>

      {stats.readError ? (
        <p className="rounded-xl border-2 border-[#C9A227] bg-[#F4F0DF] px-4 py-3 text-sm text-[#6d5710]">
          Live KPIs need Supabase service role and migrations. Modules below still open for browsing.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className={kpi.gold ? adminSageKpiHighlight : adminSageKpi}
          >
            <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-gold">{kpi.label}</p>
            <p className={`mt-2 font-display text-4xl ${kpi.gold ? "text-[#6d5710]" : "text-[#203F30]"}`}>{kpi.value}</p>
            <span className="mt-3 inline-block rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-2 py-0.5 text-[9px] uppercase tracking-wider text-[#203F30]">
              {kpi.badge}
            </span>
          </div>
        ))}
      </div>

      <AdminModuleGrid />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section className={adminSagePanel}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#203F30]/20 px-4 py-4 sm:px-6">
            <div>
              <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-gold">Pipeline</p>
              <h2 className={`text-2xl ${adminSageTitle}`}>Recent enquiries</h2>
            </div>
            <Link
              href="/admin/leads"
              className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#0B5A3D] underline underline-offset-2"
            >
              View all leads
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left text-sm">
              <thead className="bg-[#DCE8DF] font-royal text-[0.58rem] uppercase tracking-[0.16em] text-[#6d5710]">
                <tr>
                  {["Client", "Event", "Stations", "Status", ""].map((h) => (
                    <th key={h} className="px-4 py-3 font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.length ? (
                  recent.map((lead) => {
                    const wa = waLink(lead.phone);
                    return (
                      <tr key={lead.id} className="border-t border-[#203F30]/15 align-top">
                        <td className="px-4 py-4 text-[#203F30]">
                          <div>{lead.contact_name || "—"}</div>
                          <div className="text-[#4d6358]">{lead.company}</div>
                        </td>
                        <td className="px-4 py-4 text-[#4d6358]">
                          {lead.event_date ? when.format(new Date(lead.event_date)) : "—"}
                          {lead.city ? <span className="block text-xs">{lead.city}</span> : null}
                        </td>
                        <td className="px-4 py-4 text-[#294937]">{stationsLabel(lead.services)}</td>
                        <td className="px-4 py-4">
                          <span className="rounded-full border-2 border-[#203F30] bg-[#F4F0DF] px-2.5 py-1 text-[10px] uppercase tracking-wider text-[#203F30]">
                            {lead.status}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          {wa ? (
                            <a
                              href={wa}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#203F30] hover:bg-[#DCE8DF]"
                            >
                              <MessageCircle className="h-3.5 w-3.5 text-gold" aria-hidden />
                              WhatsApp
                            </a>
                          ) : (
                            <span className="text-xs text-[#4d6358]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-[#4d6358]">
                      No enquiries yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <AdminIntegrationsPanel />
      </div>
    </div>
  );
}