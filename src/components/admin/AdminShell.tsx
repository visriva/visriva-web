import { AdminConnectivityBanner } from "@/components/admin/AdminConnectivityBanner";
import { AdminMainColumn } from "@/components/admin/AdminLayoutClient";
import { AdminSidebar } from "@/components/admin/AdminNav";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { createAdminClient } from "@/lib/supabase-admin";
import { adminSageShell } from "@/lib/admin-editorial-ui";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const supabase = createAdminClient();
  const live = Boolean(
    supabase &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
  );

  return (
    <div className={adminSageShell}>
      <AdminSidebar />
      <AdminMainColumn live={live}>
        {!live ? <AdminConnectivityBanner live={live} /> : null}
        <AdminTopBar live={live} />
        {children}
      </AdminMainColumn>
    </div>
  );
}