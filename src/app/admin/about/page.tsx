import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminAboutHub } from "@/components/admin/AdminAboutHub";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";
import { getSiteGlobalsAdmin } from "@/lib/site-globals";

export const metadata: Metadata = { title: "About page", robots: { index: false, follow: false } };

async function AboutStudioContent() {
  const globals = await getSiteGlobalsAdmin();
  return (
    <main className="px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pt-8">
      <div className="mx-auto max-w-[1500px]">
        <AdminAboutHub initial={globals} />
      </div>
    </main>
  );
}

export default function AdminAboutPage() {
  return (
    <Suspense fallback={<AdminModuleLoading title="Loading about studio" />}>
      <AdminGate requireSupabase>
        <AboutStudioContent />
      </AdminGate>
    </Suspense>
  );
}