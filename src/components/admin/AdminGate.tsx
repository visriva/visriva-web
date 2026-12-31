import { AdminLogin } from "@/components/AdminLogin";
import { isAdmin } from "@/lib/admin-auth";

export async function AdminGate({
  children,
  requireSupabase: _requireSupabase,
}: {
  children: React.ReactNode;
  /** Legacy prop — connectivity banner lives in AdminShell; UI always renders. */
  requireSupabase?: boolean;
}) {
  if (!process.env.ADMIN_PASSWORD) {
    return (
      <main className="mx-auto max-w-xl px-4 pb-24 pt-36 text-sm leading-relaxed text-[#4d6358]">
        <h1 className="font-display text-5xl italic text-[#203F30]">Admin is locked.</h1>
        <p className="mt-4 text-[#4d6358]">Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET, then open this page again.</p>
      </main>
    );
  }

  const allowed = await isAdmin();
  if (!allowed) {
    return <AdminLogin />;
  }

  return <>{children}</>;
}
