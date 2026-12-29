import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CmsImage } from "@/components/CmsImage";
import Link from "next/link";
import { ExperienceDeck } from "@/components/ExperienceDeck";
import { Hero } from "@/components/Hero";
import { Reveal } from "@/components/Reveal";
import { PricingEstimatorSection } from "@/components/PricingEstimatorSection";
import { getPublishedCatalog } from "@/lib/services-catalog";
import { getSiteGlobals } from "@/lib/site-globals";
import { HomeOrderedSections } from "@/components/home/HomeOrderedSections";
import type { HomeSectionId } from "@/lib/site-globals-types";
import { getWebsitePage } from "@/lib/website-pages";
import { siteUrl } from "@/lib/site";
import { WaveRevealButton } from "@/components/FramerSuite";
import { VisrivaGoogleReviewSection } from "@/components/reviews/VisrivaGoogleReviewSection";
import { getGoogleReviewSettings } from "@/lib/google-review";
import { HomeFeaturedSection } from "@/components/visual-builder/HomeFeaturedSection";
import { HomeLayoutSeed } from "@/components/visual-builder/HomeLayoutSeed";
import { VisualSection } from "@/components/visual-builder/VisualSection";
import { HomeContextualServiceIntro } from "@/components/HomeContextualServiceIntro";
import { HomePageJsonLd } from "@/components/seo/HomePageJsonLd";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWebsitePage("home");
  const title = page?.seo_title || "Visriva | Experiential stations for events in Bengaluru";
  const description = page?.seo_description || "Create unforgettable event moments with photo experiences, AI-powered keepsakes, live merchandise, VR and interactive games. One team, end to end.";
  return { title, description, alternates: { canonical: siteUrl }, openGraph: { title, description, url: siteUrl, siteName: "Visriva", images: page?.og_image ? [page.og_image] : ["/brand/visriva-logo.png"] }, twitter: { card: "summary_large_image", title, description, images: page?.og_image ? [page.og_image] : ["/brand/visriva-logo.png"] } };
}

function splitTitleLines(text: string) {
  return text.split("\n").map((line, i, arr) => (
    <span key={i}>
      {line}
      {i < arr.length - 1 ? <br /> : null}
    </span>
  ));
}

export default async function HomePage() {
  const [catalog, pageContent, globals, googleReviewSettings] = await Promise.all([
    getPublishedCatalog(),
    getWebsitePage("home"),
    getSiteGlobals(),
    getGoogleReviewSettings(),
  ]);
  const { experience, brand_story, featured, process, closing } = globals.home_content;
  const ids = featured.service_ids.length ? featured.service_ids : ["unlimited-dslr", "ai-station", "vr-station"];
  const featuredServices = catalog.list.filter((service) => ids.includes(service.id) && service.bookable !== false);
  const homeSections: Partial<Record<HomeSectionId, ReactNode>> = {
    hero: (
      <VisualSection id="hero" label="Hero">
        <Hero pageContent={pageContent} />
      </VisualSection>
    ),
    stats: (
      <VisualSection id="stats" label="Stats bar">
        <section className="bg-[var(--visriva-page-mint,#E6EFE3)] px-5 py-12 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1500px] flex-wrap justify-center gap-10">
            {globals.stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-4xl text-[#244936]">
                  {stat.value}
                  {stat.suffix}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6d5710]">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
      </VisualSection>
    ),
    experience: (
      <VisualSection id="experience" label="Experiences">
        <ExperienceDeck services={catalog.list} content={experience} />
      </VisualSection>
    ),
    quote: (
      <VisualSection id="quote" label="Booking engine">
        <PricingEstimatorSection />
      </VisualSection>
    ),
    brand_story: (
      <VisualSection id="brand_story" label="Brand story">
        <section className="bg-[#F5F0DF] px-5 py-24 sm:px-8 lg:px-12">
          <div className="mx-auto grid max-w-[1500px] items-center gap-12 lg:grid-cols-[.95fr_1.05fr]">
            <Reveal className="relative">
              <div className="relative min-h-[420px] overflow-hidden rounded-2xl border-2 border-[#203F30] shadow-[8px_8px_0_0_#203F30] sm:min-h-[540px]">
                <CmsImage src={brand_story.image_url || "/images/party.jpg"} alt={brand_story.image_alt} fill sizes="(min-width:1024px) 48vw,100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#173d2b]/65 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 rounded-xl border-2 border-[#203F30] bg-[#f8f7ef] p-5 shadow-[4px_4px_0_0_#203F30] sm:right-auto sm:max-w-sm">
                  <p className="section-kicker">{brand_story.overlay_kicker}</p>
                  <p className="mt-2 font-display text-3xl leading-none text-[#294937]">{splitTitleLines(brand_story.overlay_title)}</p>
                </div>
              </div>
            </Reveal>
            <div className="flex flex-col justify-center">
              <Reveal>
                <p className="section-kicker">{brand_story.kicker}</p>
                <h2 className="display-heading mt-4 text-6xl text-[#244936] sm:text-7xl">
                  {brand_story.title}
                  <br />
                  <em className="gold-gradient">{brand_story.title_accent}</em>
                </h2>
                <p className="mt-6 max-w-xl text-base leading-8 text-[#617768]">{brand_story.body}</p>
              </Reveal>
              <div className="mt-8 divide-y divide-[#d5e0d1] border-y border-[#d5e0d1]">
                {brand_story.promises.map((item, index) => (
                  <Reveal key={`${item.n}-${item.title}`} delay={index * 80}>
                    <article className="grid grid-cols-[48px_1fr] gap-4 py-5">
                      <span className="pt-1 text-xs font-bold text-[#a88f3e]">{item.n}</span>
                      <div>
                        <h3 className="font-semibold text-[#294937]">{item.title}</h3>
                        <p className="mt-2 max-w-lg text-sm leading-7 text-[#617768]">{item.body}</p>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
        </VisualSection>
    ),
    featured: (
      <VisualSection id="featured" label="Featured stations">
        <HomeFeaturedSection featured={featured} services={featuredServices} />
      </VisualSection>
    ),
    process: (
      <VisualSection id="process" label="Process">
        <section className="bg-[#F5F0DF] px-5 py-24 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-[1500px]">
            <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div>
                <p className="section-kicker">{process.kicker}</p>
                <h2 className="display-heading mt-4 text-6xl text-[#244936] sm:text-7xl">
                  {process.title}
                  <br />
                  <em className="gold-gradient">{process.title_accent}</em>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-[#617768]">{process.sidebar}</p>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {process.steps.map((step, index) => (
                <Reveal key={`${step.n}-${step.title}`} delay={index * 90}>
                  <article className="h-full rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-7 shadow-[6px_6px_0_0_#203F30] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_#203F30]">
                    <span className="inline-grid h-10 w-10 place-items-center rounded-sm border-2 border-[#203F30] bg-[#e7efe3] text-xs font-bold text-[#947d34]">
                      {step.n}
                    </span>
                    <h3 className="mt-5 font-display text-4xl text-[#294937]">{step.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#617768]">{step.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        </VisualSection>
    ),
    testimonials:
      googleReviewSettings.enabled && googleReviewSettings.show_on_home ? (
        <VisualSection id="testimonials" label="Google reviews">
          <section className="bg-[var(--visriva-page-mint,#E6EFE3)] px-5 py-20 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-[1500px]">
              <VisrivaGoogleReviewSection settings={googleReviewSettings} variant="home" />
            </div>
          </section>
        </VisualSection>
      ) : null,
    closing: (
      <VisualSection id="closing" label="Closing CTA">
        <section className="bg-[#DCE9D8] px-5 py-20 sm:px-8 lg:px-12">
          <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-8 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] px-7 py-14 shadow-[10px_10px_0_0_#203F30] sm:px-12 lg:flex-row lg:items-end">
            <div>
              <p className="section-kicker">{closing.kicker}</p>
              <h2 className="display-heading mt-4 max-w-3xl text-6xl text-[#244936] sm:text-7xl">
                {closing.title}
                <br />
                <em className="gold-gradient">{closing.title_accent}</em>
              </h2>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#617768]">{closing.body}</p>
            </div>
            <WaveRevealButton href={closing.button_href} label={closing.button_label} />
          </div>
        </section>
        </VisualSection>
    ),
  };

  return (
    <>
      <HomePageJsonLd />
      <div className="w-full bg-[var(--visriva-page-mint,#E6EFE3)]">
        <HomeLayoutSeed layout={globals.home_layout} />
        <HomeOrderedSections layout={globals.home_layout} sections={homeSections} />
        <HomeContextualServiceIntro />
      </div>
    </>
  );
}