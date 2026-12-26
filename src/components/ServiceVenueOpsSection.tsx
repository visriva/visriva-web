import { SERVICE_VENUE_OPS, type VenueOpsSpec } from "@/lib/service-venue-ops";
import type { ServiceStationKey } from "@/lib/service-pair-links";

type ServiceVenueOpsSectionProps = {
  station: ServiceStationKey;
  /** Optional override when testing copy */
  spec?: VenueOpsSpec;
};

export function ServiceVenueOpsSection({ station, spec }: ServiceVenueOpsSectionProps) {
  const data = spec ?? SERVICE_VENUE_OPS[station];

  return (
    <section
      aria-labelledby={`venue-ops-${station}`}
      className="border-t border-[#CBDCC7] bg-[#E7EFE3] px-5 py-14 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[900px]">
        <p className="section-kicker">Venue &amp; operations</p>
        <h2 id={`venue-ops-${station}`} className="display-heading mt-4 text-3xl text-[#244936] sm:text-4xl">
          {data.heading}
        </h2>
        <p className="mt-5 text-base leading-8 text-[#617768] sm:text-lg">{data.intro}</p>
        <dl className="mt-8 grid gap-4 sm:grid-cols-2">
          {data.specs.map((row) => (
            <div key={row.label} className="rounded-2xl border border-[#C9A227]/25 bg-[#F8F7EF] px-5 py-4">
              <dt className="text-[10px] font-bold uppercase tracking-[.2em] text-[#8A9A55]">{row.label}</dt>
              <dd className="mt-2 text-sm font-medium leading-6 text-[#294937] sm:text-base">{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-sm leading-7 text-[#617768] sm:text-base">
          <strong className="font-semibold text-[#244936]">Bengaluru coverage:</strong> {data.venues}
        </p>
      </div>
    </section>
  );
}