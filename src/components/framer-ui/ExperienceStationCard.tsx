"use client";

import Link from "next/link";
import { CmsImage } from "@/components/CmsImage";
import type { Service } from "@/lib/services";
import { categoryMeta } from "@/lib/services";
import { serviceAvailability } from "@/lib/service-card-state";
import { servicePagePath } from "@/lib/service-seo-url";
import { servicePriceDisplay } from "@/lib/format-service-price";
import { SwipeLettersLink } from "@/components/ui";

export function ExperienceStationCard({
  service,
  index,
  expanded,
  onToggleExpand,
  compareSlot,
  className = "",
}: {
  service: Service;
  index: number;
  expanded: boolean;
  onToggleExpand: () => void;
  compareSlot?: React.ReactNode;
  className?: string;
}) {
  const { bookable, onRequest, statusLabel } = serviceAvailability(service);
  const footprint = service.footprint?.trim() || "";
  const detailItems =
    service.includes.length > 0
      ? service.includes.slice(0, 4)
      : ["Hosted crew", "Sized to your guest list", "Confirmed in your event brief"];

  return (
      <div
        className={`flex min-h-[32rem] flex-col overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_8px_0_0_#203F30] ${className}`}
      >
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden border-b-2 border-[#203F30] bg-[#DCE9D8]">
          <CmsImage
            src={service.image}
            alt={service.name}
            fill
            sizes="(max-width:640px) 86vw, 360px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#173D2B]/55 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 rounded-sm border-2 border-[#203F30] bg-[#F8F7EF] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#203F30]">
            {categoryMeta[service.category].label}
          </span>
          <span
            className={`absolute right-4 top-4 rounded-sm border-2 border-[#203F30] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider ${
              bookable ? "bg-[#F8F7EF] text-[#203F30]" : onRequest ? "bg-[#C9A227] text-[#203F30]" : "bg-[#294937] text-white"
            }`}
          >
            {statusLabel}
          </span>
          {footprint ? (
            <span className="absolute bottom-4 left-4 rounded-sm border border-[#203F30]/80 bg-[#173D2B]/75 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[.14em] text-white backdrop-blur-sm">
              {footprint}
            </span>
          ) : null}
        </div>

        <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="section-kicker !text-[#9A843A]">Visriva · {String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-display text-[clamp(1.25rem,3.8vw,1.75rem)] leading-[.95] tracking-[-.02em] text-[#244936]">
                {service.name}
              </h3>
            </div>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C9D9C4] bg-[#E7EFE3] text-sm text-[#947D34]">
              ✳
            </span>
          </div>

          <p className="mt-3 line-clamp-2 min-h-[3rem] text-sm leading-6 text-[#617768]">{service.summary}</p>

          <div className="mt-4 flex min-h-[4.25rem] items-end justify-between gap-3 border-t-2 border-[#203F30]/15 pt-4">
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[.16em] text-[#8B9A8B]">Starting investment</p>
              <p className="display-heading mt-1 text-[clamp(1.25rem,4vw,1.65rem)] leading-none text-[#294937]">
                {servicePriceDisplay(service)}
              </p>
            </div>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={onToggleExpand}
              className="shrink-0 border-b-[3px] border-[#203F30] px-1 pb-0.5 text-[9px] font-bold uppercase tracking-[.13em] text-[#203F30] transition hover:border-[#A88F3E] hover:text-[#5C4A1F]"
            >
              {expanded ? "Less" : "Details +"}
            </button>
          </div>

          <div className={`grid transition-all duration-300 ${expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
            <div className="overflow-hidden">
              <div className="mt-4 border-t border-[#E3EBE0] pt-4">
                <ul className="space-y-2 text-xs text-[#506A57]">
                  {detailItems.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="text-[#A88F3E]">✳</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-auto flex min-h-[7.25rem] flex-col justify-end gap-3 pt-4">
            <div className="flex min-h-12 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <SwipeLettersLink
                href={`/quote?services=${service.id}`}
                label={bookable ? "Add to brief" : "Enquire on availability"}
                className="w-full min-h-12 justify-center px-5 py-3 text-[10px] sm:w-auto"
              />
              {compareSlot ? <div className="flex shrink-0 justify-center sm:justify-end">{compareSlot}</div> : null}
            </div>

            <Link
              href={servicePagePath(service)}
              className="text-center text-[10px] font-semibold uppercase tracking-[.12em] text-[#947D34] underline decoration-[#C9A227]/50 underline-offset-4 hover:text-[#5C4A1F] sm:text-left"
            >
              Explore {service.name}
            </Link>
          </div>
        </div>
      </div>
  );
}