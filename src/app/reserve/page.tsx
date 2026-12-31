import type { Metadata } from "next";
import Link from "next/link";
import PricingEstimator from "@/components/PricingEstimator";
import { PolicyStrip } from "@/components/PolicyStrip";
import { ReserveConsultationScheduler } from "@/components/booking/ReserveConsultationScheduler";
import { ReserveEventDetailsForm } from "@/components/ReserveEventDetailsForm";
import { ReservePageChrome } from "@/components/reserve/ReservePageChrome";
import { pageMeta } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

const DEFAULT_TITLE = "Reserve Your Live Station | Visriva Bengaluru";
const DEFAULT_DESCRIPTION =
  "Book Visriva's live photo booth, magnet, keychain, mug, or tote printing stations for weddings and corporate events in Bengaluru. Instant estimate + WhatsApp confirmation.";

export function generateMetadata(): Metadata {
  const base = pageMeta(DEFAULT_TITLE, DEFAULT_DESCRIPTION, "/reserve");

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      title: "Reserve Visriva Live Station | Bengaluru",
      description: "Secure your live station for weddings and corporate events. Get an instant package estimate.",
      url: `${siteUrl}/reserve`,
      siteName: "Visriva Live Station",
    },
  };
}

export default function ReservePage() {
  return (
    <ReservePageChrome>
    <main className="bg-[linear-gradient(180deg,#DCE8DF_0%,#E8EDE4_42%,#E4EFE7_100%)] text-[#203F30]">
      <section className="mx-auto max-w-4xl px-5 pb-4 pt-6 text-center sm:px-8 lg:px-12">
        <p className="section-kicker">Reserve</p>
        <h1 className="display-heading mt-4 text-4xl text-[#244936] sm:text-5xl md:text-6xl">Reserve your live station</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-[#617768] sm:text-lg">
          One path: build your package estimate below, then confirm on WhatsApp. Optional planning call or short message if you prefer.
        </p>
        <p className="mt-5 flex flex-wrap items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#617768]">
          <a
            href="#reserve-estimator"
            className="inline-flex min-h-11 items-center rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 py-2 text-[#203F30] shadow-[3px_3px_0_0_#203F30] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]"
          >
            1 · Build estimate
          </a>
          <a
            href="#reserve-call"
            className="inline-flex min-h-11 items-center rounded-full border border-[#CBDCC7] bg-white/80 px-4 py-2 hover:border-[#203F30]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]"
          >
            2 · Planning call
          </a>
          <a
            href="#reserve-quick-message"
            className="inline-flex min-h-11 items-center rounded-full border border-[#CBDCC7] bg-white/80 px-4 py-2 hover:border-[#203F30]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]"
          >
            3 · Quick message
          </a>
        </p>
      </section>

      <section id="reserve-estimator" className="scroll-mt-28 mx-auto max-w-4xl px-5 pb-12 sm:px-8 lg:px-12">
        <PricingEstimator />
      </section>

      <section
        id="reserve-call"
        className="scroll-mt-28 border-t border-[#CBDCC7]/80 bg-[#F5F0DF]/60 px-5 py-14 sm:px-8 lg:px-12"
      >
        <div className="mx-auto max-w-4xl text-center">
          <p className="section-kicker">Optional</p>
          <h2 className="display-heading mt-2 text-3xl text-[#294937] sm:text-4xl">Book a planning call</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[#617768]">
            Not ready to pick a station? Choose a slot and we&apos;ll confirm on WhatsApp. Your package estimate stays in step 1 above.
          </p>
        </div>
        <div className="mt-8">
          <ReserveConsultationScheduler />
        </div>
      </section>

      <section id="reserve-quick-message" className="scroll-mt-28 border-t border-[#CBDCC7] bg-[#F5F0DF] px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-center section-kicker">Quick path</p>
          <h2 className="text-center font-display text-3xl text-[#294937] sm:text-4xl">Or send event details</h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-sm leading-7 text-[#617768]">
            Event type and venue only — we&apos;ll continue on WhatsApp.{" "}
            <Link href="/quote" className="font-semibold text-[#947D34] underline underline-offset-2 hover:text-[#203F30]">
              Full event brief
            </Link>{" "}
            available anytime.
          </p>
          <div className="mt-10">
            <ReserveEventDetailsForm />
          </div>
        </div>
      </section>

      <section className="bg-[#DCE9D8] px-5 pb-16 sm:px-8 lg:px-12">
        <PolicyStrip />
      </section>
    </main>
    </ReservePageChrome>
  );
}