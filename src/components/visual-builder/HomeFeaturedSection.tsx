"use client";

import { LiquidButton } from "@/components/ui/LiquidButton";
import type { HomeFeatured } from "@/lib/home-content-types";
import type { Service } from "@/lib/services";
import { EditableText } from "@/components/visual-builder/EditableText";
import { RateList } from "@/components/RateList";
import { useVisualBuilderOptional } from "@/components/visual-builder/VisualBuilderProvider";

export function HomeFeaturedSection({ featured, services }: { featured: HomeFeatured; services: Service[] }) {
  const vb = useVisualBuilderOptional();
  const ctaHref = vb?.text("featured_cta_href", featured.cta_href) ?? featured.cta_href;

  return (
    <section className="bg-[#E8EDE4] px-5 py-24 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-6 border-b-2 border-[#203F30]/12 pb-10 md:flex-row md:items-end">
          <div>
            <EditableText
              fieldKey="featured_kicker"
              defaultValue={featured.kicker}
              as="p"
              className="font-sans text-[10px] font-bold uppercase tracking-[.28em] text-[#9A843A]"
            />
            <h2 className="display-heading mt-4 text-[clamp(2.75rem,7vw,4.5rem)] leading-[.92] text-[#203F30]">
              <EditableText fieldKey="featured_title" defaultValue={featured.title} as="span" />
              <br />
              <em className="gold-gradient">
                <EditableText fieldKey="featured_title_accent" defaultValue={featured.title_accent} as="span" />
              </em>
            </h2>
          </div>
          <EditableText fieldKey="featured_sidebar" defaultValue={featured.sidebar} as="p" className="max-w-sm text-sm leading-7 text-[#617768]" />
        </div>
        <div className="mt-10">
          <RateList services={services} liveEdit variant="editorial" />
        </div>
        <div className="mt-8 flex justify-end rounded-2xl border-2 border-[#203F30]/20 bg-[#F8F7EF] p-4 shadow-[4px_4px_0_0_#203F30]/25">
          <LiquidButton href={ctaHref} variant="gradient" className="px-7 py-4 text-xs font-semibold tracking-[0.15em]">
            <EditableText fieldKey="featured_cta_text" defaultValue={featured.cta_text} as="span" />
          </LiquidButton>
        </div>
      </div>
    </section>
  );
}