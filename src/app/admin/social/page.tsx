import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";
import { AdminMarketingChannels } from "@/components/admin/AdminMarketingChannels";

export const metadata: Metadata = { title: "Social Insights", robots: { index: false, follow: false } };
export default function Page() {
  return <Suspense fallback={<AdminModuleLoading title="Loading Social Insights" />}><AdminGate requireSupabase><main className="mx-auto max-w-[1500px] space-y-6 px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8"><header><p className="text-xs font-semibold uppercase tracking-widest text-[#6d5710]">Marketing intelligence</p><h1 className="mt-2 font-display text-4xl text-[#203F30]">Social insights</h1><p className="mt-2 text-sm text-[#4d6358]">Instagram, Facebook and WhatsApp reports collected by your n8n workflow. A dash means the metric has not been collected.</p></header><AdminMarketingChannels onlySocial /></main></AdminGate></Suspense>;
}
