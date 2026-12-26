import { AboutPageView } from "@/components/about/AboutPageView";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getSiteGlobals } from "@/lib/site-globals";
import { getWebsitePage } from "@/lib/website-pages";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getWebsitePage("about");
  return pageMeta(
    page?.seo_title || "About Visriva, Bengaluru event experience team",
    page?.seo_description ||
      "Meet the Visriva team — founder-led experiential stations for corporate events and celebrations in Bengaluru.",
    "/about",
  );
}

export default async function AboutPage() {
  const [pageContent, globals] = await Promise.all([getWebsitePage("about"), getSiteGlobals()]);
  return <AboutPageView about={globals.about_content} layout={globals.about_layout} pageContent={pageContent} />;
}