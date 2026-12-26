import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminRateCardLayout } from "@/components/admin/AdminRateCardLayout";
import { AdminServicesBrowser } from "@/components/admin/AdminServicesBrowser";
import { getAllServicesAdmin } from "@/lib/services-catalog";
import { getSiteGlobalsAdmin } from "@/lib/site-globals";

export const metadata: Metadata = {
  title: "Services",
  robots: { index: false, follow: false },
};

export default async function AdminServicesPage() {
  const [rows, globals] = await Promise.all([getAllServicesAdmin(), getSiteGlobalsAdmin()]);
  return (
    <Suspense fallback={<div className="min-h-[70svh]" />}>
      <AdminGate requireSupabase>
        <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          <div className="mx-auto max-w-[1500px]">
            <AdminServicesBrowser rows={rows} />
            <AdminRateCardLayout globals={globals} serviceRows={rows} />
          </div>
        </main>
      </AdminGate>
    </Suspense>
  );
}
