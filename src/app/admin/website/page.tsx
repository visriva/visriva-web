import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminGate } from "@/components/admin/AdminGate";
import { AdminSiteGlobals } from "@/components/admin/AdminSiteGlobals";
import { AdminWebsitePages } from "@/components/admin/AdminWebsitePages";
import { getSiteGlobalsAdmin } from "@/lib/site-globals";
import { AdminCmsQuickNav } from "@/components/admin/AdminCmsQuickNav";
import { AdminModuleLoading } from "@/components/admin/AdminModuleLoading";
import { getWebsitePagesAdmin } from "@/lib/website-pages";

export const metadata: Metadata = { title: "Website CMS", robots: { index: false, follow: false } };

async function WebsitePagesContent() {
  const [pagesResult, globals] = await Promise.all([getWebsitePagesAdmin(), getSiteGlobalsAdmin()]);
  return (
    <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10 lg:pt-8">
      <div className="mx-auto max-w-[1500px]">
        <AdminCmsQuickNav />
        <div id="admin-pages-editor" className="scroll-mt-28">
          <AdminWebsitePages
            pages={pagesResult.pages}
            dbError={pagesResult.dbError}
            configured={pagesResult.configured}
          />
        </div>
        <AdminSiteGlobals initial={globals} />
      </div>
    </main>
  );
}

export default function AdminWebsitePage() {
  return (
    <Suspense fallback={<AdminModuleLoading title="Loading website CMS" />}>
      <AdminGate requireSupabase>
        <WebsitePagesContent />
      </AdminGate>
    </Suspense>
  );
}
