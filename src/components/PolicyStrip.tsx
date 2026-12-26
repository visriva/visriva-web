import { policies } from "@/lib/site";

export function PolicyStrip() {
  return (
    <aside
      className="grid overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_8px_0_0_#203F30] sm:grid-cols-3"
      aria-label="Booking terms"
    >
      {policies.map((policy) => (
        <div key={policy.title} className="border-b border-[#D5E0D1] px-6 py-7 last:border-b-0 sm:border-b-0 sm:border-l sm:border-[#D5E0D1] first:sm:border-l-0">
          <p className="font-royal text-[0.6rem] uppercase tracking-[0.26em] text-[#9A843A]">{policy.kicker}</p>
          <p className="mt-3 font-display text-3xl italic text-[#244936]">{policy.title}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#617768]">{policy.body}</p>
        </div>
      ))}
    </aside>
  );
}
