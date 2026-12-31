import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";
import { SalesAssistant } from "@/components/admin/SalesAssistant";
import { WhatsAppStudio } from "@/components/admin/WhatsAppStudio";

export const metadata: Metadata = { title: "WhatsApp Studio", robots: { index: false, follow: false } };
export default function Page() {
  return <Suspense fallback={<AdminModuleLoading title="Loading WhatsApp Studio" />}><AdminGate requireSupabase><main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8"><SalesAssistant /><details className="mt-8 rounded-2xl border border-[#203F30]/15 bg-white p-4"><summary className="cursor-pointer text-sm font-semibold text-[#203F30]">Advanced booking menus and message templates</summary><div className="mt-4"><WhatsAppStudio /></div></details></main></AdminGate></Suspense>;
}

