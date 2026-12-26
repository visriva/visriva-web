import { PageHero } from "@/components/PageHero";
import { PolicyStrip } from "@/components/PolicyStrip";
import { RateList } from "@/components/RateList";
import { WaveRevealButton } from "@/components/FramerSuite";
import { LiquidButton } from "@/components/ui/LiquidButton";
import PricingEstimator from "@/components/PricingEstimator";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getWebsitePage } from "@/lib/website-pages";
import { getPublishedCatalog } from "@/lib/services-catalog";
import { getSiteGlobals } from "@/lib/site-globals";
import { resolveRateCardGroups } from "@/lib/rate-card-resolve";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWebsitePage("rate-card");
  return pageMeta(page?.seo_title || "Visriva event station prices and rate card Bengaluru", page?.seo_description || "Compare starting prices for Visriva photo booths, AI photo booth experiences, live tote and T-shirt merchandise, VR engagement and interactive event games. Request a tailored event quote.", "/rate-card");
}

export default async function RateCardPage() {
  const [catalog, globals] = await Promise.all([getPublishedCatalog(), getSiteGlobals()]);
  const rateGroups = resolveRateCardGroups(globals.rate_card_layout, catalog.list);
  return (
    <main className="bg-[#E8EDE4] text-[#203F30]">
      <div className="bg-gradient-to-b from-[#DCE9D8] to-[#E8EDE4]">
      <PageHero
        kicker="The rate card"
        title="A clear starting point for every experience."
        lede="Browse the current station inventory and starting rates. Final pricing is confirmed around your event date, duration, guest count, venue and setup."
        image="/images/workshop.jpg"
        alt="A live merchandise and event customisation station"
      />
      </div>
      <section className="px-4 py-12 sm:px-6 sm:py-14 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <RateList services={catalog.list} variant="pro" groups={rateGroups.length ? rateGroups : undefined} />
        </div>
      </section>
      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-10">
        <PricingEstimator embedded />
      </section>
      <section className="px-4 py-10 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1500px]">
          <PolicyStrip />
        </div>
      </section>
      <section className="px-4 pb-20 pt-2 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-8 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] px-7 py-12 shadow-[8px_8px_0_0_#203F30] sm:flex-row sm:items-end sm:px-10">
          <div>
            <p className="section-kicker">Ready to plan?</p>
            <h2 className="display-heading mt-3 text-4xl text-[#244936] sm:text-5xl">Build your event brief.</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <LiquidButton href="/quote" variant="solid" className="px-7 py-4 text-[10px] font-bold tracking-[.14em]">
              Start booking brief
            </LiquidButton>
            <WaveRevealButton href="/quote" label="Plan your event" />
          </div>
        </div>
      </section>
    </main>
  );
}
