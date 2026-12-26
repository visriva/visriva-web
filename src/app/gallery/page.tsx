import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { GalleryView } from "@/components/GalleryView";
import { GalleryMotionStrip } from "@/components/gallery/GalleryMotionStrip";
import { InstagramReelsSection } from "@/components/testimonials/InstagramReelsSection";
import { pageMeta } from "@/lib/seo";
import { getSiteGlobals } from "@/lib/site-globals";
import { getWebsitePage } from "@/lib/website-pages";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWebsitePage("gallery");
  return pageMeta(
    page?.seo_title || "Corporate event gallery Bangalore",
    page?.seo_description || "A gallery structure for Visriva corporate event photography and film in Bengaluru. Replace the stand-in frames with the house archive.",
    "/gallery",
  );
}

export default async function GalleryPage() {
  const [pageContent, globals] = await Promise.all([getWebsitePage("gallery"), getSiteGlobals()]);
  const films = fs.existsSync(path.join(process.cwd(), "public/films/booth.mp4"));
  const testimonials = globals.home_content.testimonials;

  return (
    <main className="bg-[#E8EDE4] text-[#203F30]">
      <div className="bg-gradient-to-b from-[#DCE9D8] to-[#E8EDE4] px-4 pb-8 pt-28 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1500px]">
          <p className="section-kicker">{pageContent?.eyebrow || "Gallery"}</p>
          <h1 className="display-heading mt-6 max-w-3xl text-[clamp(2.75rem,6vw,4.5rem)] leading-[.92] text-[#244936]">
            {pageContent?.hero_title || "Rooms we have already stood in."}
            {pageContent?.hero_accent ? (
              <>
                <br />
                <em className="gold-gradient not-italic">{pageContent.hero_accent}</em>
              </>
            ) : null}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-[#617768]">
            {pageContent?.hero_description ||
              "Stand-in frames graded to the Visriva palette. Swap in your event coverage without changing the layout."}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1500px] px-4 pb-10 sm:px-6 lg:px-10">
        <GalleryMotionStrip />
        <div className="mt-12">
          <GalleryView films={films} />
        </div>
      </div>

      <InstagramReelsSection content={testimonials} />

      <section className="border-t border-[#CBDAC6] px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-6 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] px-7 py-10 shadow-[8px_8px_0_0_#203F30] sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="section-kicker">Plan from the gallery</p>
            <h2 className="display-heading mt-2 text-3xl text-[#244936] sm:text-4xl">Ready to fill these frames?</h2>
            <p className="mt-2 max-w-md text-sm leading-7 text-[#617768]">Tell us your venue and guest count — we&apos;ll match stations to the mood.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/quote"
              className="inline-flex rounded-full border-2 border-[#203F30] bg-[#294937] px-7 py-3.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#F8F7EF] transition hover:bg-[#163D2C]"
            >
              Plan event
            </Link>
            <Link
              href="/rate-card"
              className="inline-flex rounded-full border-2 border-[#203F30] bg-[#E7EFE3] px-7 py-3.5 text-[10px] font-bold uppercase tracking-[.14em] text-[#203F30] transition hover:bg-[#DCE9D8]"
            >
              View rate card
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}