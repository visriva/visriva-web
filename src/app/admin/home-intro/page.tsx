import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminHomeIntro } from "@/components/admin/AdminHomeIntro";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";
import { getSiteGlobalsAdmin } from "@/lib/site-globals";

export const metadata: Metadata = { title: "Home reload intro", robots: { index: false, follow: false } };

async function HomeIntroContent() {
  const globals = await getSiteGlobalsAdmin();
  return (
    <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
      <div className="mx-auto max-w-[900px]">
        <AdminHomeIntro initial={globals} />
      </div>
    </main>
  );
}

export default function AdminHomeIntroPage() {
  return (
    <Suspense fallback={<AdminModuleLoading title="Loading home intro" />}>
      <AdminGate requireSupabase>
        <HomeIntroContent />
      </AdminGate>
    </Suspense>
  );
}