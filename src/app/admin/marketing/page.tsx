import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";
import { AdminMarketingDashboard } from "@/components/admin/AdminMarketingDashboard";

export const metadata: Metadata = {
  title: "Marketing Intelligence",
  robots: { index: false, follow: false },
};

export default function AdminMarketingPage() {
  return (
    <Suspense fallback={<AdminModuleLoading title="Loading marketing intelligence" />}>
      <AdminGate requireSupabase>
        <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          <div className="mx-auto max-w-[1500px]">
            <AdminMarketingDashboard />
          </div>
        </main>
      </AdminGate>
    </Suspense>
  );
}
