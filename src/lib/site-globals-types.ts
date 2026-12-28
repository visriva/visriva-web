import {
  ABOUT_SECTION_IDS,
  DEFAULT_ABOUT_CONTENT,
  mergeAboutContent,
  type AboutPageContent,
} from "@/lib/about-content-types";
import { DEFAULT_HOME_CONTENT, mergeHomeContent, type HomeContent } from "@/lib/home-content-types";
import { DEFAULT_HOME_INTRO, mergeHomeIntro, type HomeIntroConfig } from "@/lib/home-intro-types";
import { DEFAULT_RATE_CARD_LAYOUT, mergeRateCardLayout, type RateCardLayout } from "@/lib/rate-card-layout-types";
import { ensureLayout, type PageLayoutState } from "@/lib/page-section-layout";
import { DEFAULT_SITE_THEME, mergeSiteTheme, type SiteTheme } from "@/lib/site-theme-types";

export const HOME_SECTION_IDS = [
  "hero",
  "stats",
  "experience",
  "quote",
  "brand_story",
  "featured",
  "testimonials",
  "process",
  "closing",
] as const;
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export const HOME_SECTION_LABELS: Record<HomeSectionId, string> = {
  hero: "Hero",
  stats: "Stats bar",
  experience: "Experience deck",
  quote: "Booking engine",
  brand_story: "Brand story",
  featured: "Featured services",
  testimonials: "Instagram testimonials (/gallery)",
  process: "Process steps",
  closing: "Closing CTA",
};

export type SiteStat = { label: string; value: number; suffix: string };

export type SiteGlobals = {
  home_intro: HomeIntroConfig;
  footer_blurb: string;
  footer_tagline: string;
  footer_badge: string;
  footer_location: string;
  footer_gst_note: string;
  footer_copyright: string;
  footer_rights_line: string;
  footer_cta_title: string;
  footer_cta_accent: string;
  footer_cta_copy: string;
  instagram_handle: string;
  instagram_url: string;
  linkedin_url: string;
  phone_display: string;
  email: string;
  stats: SiteStat[];
  home_layout: PageLayoutState;
  home_content: HomeContent;
  rate_card_layout: RateCardLayout;
  about_content: AboutPageContent;
  about_layout: PageLayoutState;
  site_theme: SiteTheme;
};

export const DEFAULT_SITE_GLOBALS: SiteGlobals = {
  home_intro: structuredClone(DEFAULT_HOME_INTRO),
  footer_blurb:
    "Experiential stations that bring people together—and give them something memorable to take home. One creative team, from set-up to the final keepsake.",
  footer_tagline: "Make the moment stay.",
  footer_badge: "Bengaluru event studio",
  footer_location: "Bengaluru, Karnataka, India",
  footer_gst_note: "18% GST on B2B invoices. 50% non-refundable advance to hold a date.",
  footer_copyright: "© 2026 Visriva. All rights reserved.",
  footer_rights_line: "Experiences designed to bring people together.",
  footer_cta_title: "Your next event",
  footer_cta_accent: "starts here.",
  footer_cta_copy: "Tell us what you are planning. We'll help you build the right mix of experiences.",
  instagram_handle: "@visriva.co",
  instagram_url: "https://www.instagram.com/visriva.co/",
  linkedin_url: "",
  phone_display: "+91 88844 84828",
  email: "reserve@visriva.com",
  stats: [
    { label: "Events executed", value: 120, suffix: "+" },
    { label: "Companies served", value: 40, suffix: "+" },
    { label: "Stations in inventory", value: 18, suffix: "" },
  ],
  home_layout: (() => {
    const hidden = new Set<HomeSectionId>(["stats", "brand_story", "process", "testimonials"]);
    return {
      sections: HOME_SECTION_IDS.map((id, order) => ({
        id,
        visible: !hidden.has(id),
        order,
      })),
      archived: [],
    };
  })(),
  home_content: structuredClone(DEFAULT_HOME_CONTENT),
  rate_card_layout: structuredClone(DEFAULT_RATE_CARD_LAYOUT),
  about_content: structuredClone(DEFAULT_ABOUT_CONTENT),
  about_layout: {
    sections: ABOUT_SECTION_IDS.map((id, order) => ({ id, visible: true, order })),
    archived: [],
  },
  site_theme: structuredClone(DEFAULT_SITE_THEME),
};

export function mergeSiteGlobals(partial: unknown): SiteGlobals {
  if (!partial || typeof partial !== "object") return { ...DEFAULT_SITE_GLOBALS };
  const p = partial as Partial<SiteGlobals>;
  return {
    ...DEFAULT_SITE_GLOBALS,
    ...p,
    home_intro: mergeHomeIntro(p.home_intro),
    stats: Array.isArray(p.stats) && p.stats.length ? p.stats : DEFAULT_SITE_GLOBALS.stats,
    home_layout: ensureLayout(HOME_SECTION_IDS, p.home_layout),
    home_content: mergeHomeContent(p.home_content),
    rate_card_layout: mergeRateCardLayout(p.rate_card_layout),
    about_content: mergeAboutContent(p.about_content),
    about_layout: ensureLayout(ABOUT_SECTION_IDS, p.about_layout),
    site_theme: mergeSiteTheme(p.site_theme),
  };
}