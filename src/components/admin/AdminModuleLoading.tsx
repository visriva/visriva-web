import { adminSageKpi, adminSagePanel } from "@/lib/admin-editorial-ui";

export function AdminModuleLoading({ title = "Loading module" }: { title?: string }) {
  return (
    <div className="mx-auto max-w-[1500px] animate-pulse space-y-6 px-4 py-8 sm:px-6 lg:px-10" aria-busy aria-label={title}>
      <div className="h-24 rounded-2xl border-2 border-[#203F30]/20 bg-[#F8F7EF]/80" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${adminSageKpi} h-28 opacity-60`} />
        ))}
      </div>
      <div className={`${adminSagePanel} h-96 opacity-50`} />
    </div>
  );
}