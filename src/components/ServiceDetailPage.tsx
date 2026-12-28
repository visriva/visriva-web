import Link from "next/link";
import { CmsImage } from "@/components/CmsImage";
import { ArrowUpRightIcon } from "@/components/ArrowUpRightIcon";
import { SwipeLettersLink } from "@/components/ui";
import { categoryMeta } from "@/lib/services";
import type { Service } from "@/lib/services-types";
import { servicePriceDisplay } from "@/lib/format-service-price";

export function ServiceDetailPage({ service }: { service: Service }) {
  const category = categoryMeta[service.category];
  const unavailable = service.comingSoon || service.bookable === false;

  return (
    <div className="bg-[#E6EFE3]">
      <section className="relative overflow-hidden bg-gradient-to-b from-[#DCE8DF] to-[#E6EFE3] px-5 pb-16 pt-10 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1500px] gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div>
            <p className="section-kicker !text-[#9A843A]">
              Visriva · {category.label}
            </p>
            <h1 className="display-heading mt-4 text-[clamp(2.5rem,6vw,4.5rem)] leading-[.92] text-[#244936]">{service.name}</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-[#617768]">{service.summary}</p>
            <p className="mt-4 text-sm font-semibold text-[#294937]">{servicePriceDisplay(service)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              {unavailable ? (
                <span className="rounded-full border border-[#203F30]/30 bg-[#F8F7EF] px-6 py-3 text-xs font-semibold uppercase tracking-[.12em] text-[#607768]">
                  Ask the studio about availability
                </span>
              ) : (
                <SwipeLettersLink href={`/quote?services=${service.id}`} label="Add to event brief" className="text-sm" />
              )}
              <Link
                href={category.href}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-6 py-3 text-xs font-semibold uppercase tracking-[.12em] text-[#203F30] shadow-[4px_4px_0_0_#203F30] transition hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                All {category.label}
                <ArrowUpRightIcon className="h-4 w-4 text-[#947D34]" />
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#DCE9D8] shadow-[10px_10px_0_0_#203F30]">
            <CmsImage src={service.image} alt={service.name} fill sizes="(min-width:1024px) 44vw, 92vw" className="object-cover" priority />
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1500px] gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-7 shadow-[6px_6px_0_0_#203F30]">
            <p className="section-kicker">Included</p>
            <ul className="mt-4 space-y-3 text-sm text-[#506A57]">
              {service.includes.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="text-[#A88F3E]">✳</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border-2 border-[#203F30]/20 bg-white p-7">
            <p className="section-kicker">On the floor</p>
            <dl className="mt-4 space-y-4 text-sm text-[#617768]">
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9A843A]">Footprint</dt>
                <dd className="mt-1 text-[#294937]">{service.footprint || "Sized with your venue"}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9A843A]">Guest moment</dt>
                <dd className="mt-1 leading-7">{service.guestMoment || service.summary}</dd>
              </div>
              {service.description ? (
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[.14em] text-[#9A843A]">Details</dt>
                  <dd className="mt-1 leading-7">{service.description}</dd>
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}