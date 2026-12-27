import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminGoogleMapsScraper } from "@/components/admin/AdminGoogleMapsScraper";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";

export const metadata: Metadata = {
  title: "Maps Scraper",
  robots: { index: false, follow: false },
};

export default function AdminScraperPage() {
  return (
    <Suspense fallback={<AdminModuleLoading title="Loading scraper" />}>
      <AdminGate>
        <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
          <div className="mx-auto max-w-[1500px]">
            <AdminGoogleMapsScraper />
          </div>
        </main>
      </AdminGate>
    </Suspense>
  );
}