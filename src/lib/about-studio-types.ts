import { DEFAULT_HOME_CONTENT, mergeHomeTestimonials, type HomeTestimonials } from "@/lib/home-content-types";

function trim(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export type AboutSocialLink = {
  id: string;
  label: string;
  url: string;
};

export type AboutSocialHub = {
  kicker: string;
  title: string;
  title_accent: string;
  intro: string;
  instagram_handle: string;
  instagram_url: string;
  /** Optional Instagram profile/widget embed HTML */
  instagram_profile_embed: string;
  extra_links: AboutSocialLink[];
};

export type AboutVideoItem = {
  id: string;
  title: string;
  caption: string;
  /** Uploaded MP4/WebM URL or external file URL */
  video_url: string;
  poster_url: string;
  /** YouTube / Vimeo / Instagram iframe HTML (sanitized on render) */
  embed_html: string;
  order: number;
};

export type AboutTextTestimonial = {
  id: string;
  quote: string;
  author: string;
  role: string;
  image_url: string;
  order: number;
};

export type AboutEmbedBlockKind = "text" | "link" | "iframe";

export type AboutEmbedBlock = {
  id: string;
  kind: AboutEmbedBlockKind;
  title: string;
  body: string;
  url: string;
  link_label: string;
  embed_html: string;
  order: number;
  visible: boolean;
};

export type AboutPageStudio = {
  social: AboutSocialHub;
  reels: HomeTestimonials;
  videos: AboutVideoItem[];
  quotes: AboutTextTestimonial[];
  blocks: AboutEmbedBlock[];
};

export const DEFAULT_ABOUT_STUDIO: AboutPageStudio = {
  social: {
    kicker: "On social",
    title: "Follow the floor",
    title_accent: "in real time.",
    intro: "Reels, load-ins, and guest reactions — add Instagram, links, and embeds here. This block is edited only in Admin → About page studio.",
    instagram_handle: "@visriva.co",
    instagram_url: "https://www.instagram.com/visriva.co/",
    instagram_profile_embed: "",
    extra_links: [],
  },
  reels: structuredClone(DEFAULT_HOME_CONTENT.testimonials),
  videos: [],
  quotes: [],
  blocks: [],
};

function mergeSocialLinks(raw: unknown, max = 12): AboutSocialLink[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, max).map((item, i) => {
    const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
    return {
      id: trim(row.id, 80) || `social-${i + 1}`,
      label: trim(row.label, 120),
      url: trim(row.url, 2000),
    };
  }).filter((l) => l.label && l.url);
}

function mergeVideos(raw: unknown, max = 16): AboutVideoItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, max)
    .map((item, i) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      return {
        id: trim(row.id, 80) || `video-${i + 1}`,
        title: trim(row.title, 200),
        caption: trim(row.caption, 800),
        video_url: trim(row.video_url, 2000),
        poster_url: trim(row.poster_url, 2000),
        embed_html: typeof row.embed_html === "string" ? row.embed_html.slice(0, 12_000) : "",
        order: typeof row.order === "number" ? row.order : i,
      };
    })
    .filter((v) => v.video_url || v.embed_html)
    .sort((a, b) => a.order - b.order);
}

function mergeQuotes(raw: unknown, max = 24): AboutTextTestimonial[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, max)
    .map((item, i) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const quote = trim(row.quote, 2000);
      if (!quote) return null;
      return {
        id: trim(row.id, 80) || `quote-${i + 1}`,
        quote,
        author: trim(row.author, 120),
        role: trim(row.role, 200),
        image_url: trim(row.image_url, 2000),
        order: typeof row.order === "number" ? row.order : i,
      };
    })
    .filter((q): q is AboutTextTestimonial => q !== null)
    .sort((a, b) => a.order - b.order);
}

function mergeBlocks(raw: unknown, max = 32): AboutEmbedBlock[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, max)
    .map((item, i) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const kind: AboutEmbedBlockKind = row.kind === "link" || row.kind === "iframe" ? row.kind : "text";
      return {
        id: trim(row.id, 80) || `block-${i + 1}`,
        kind,
        title: trim(row.title, 200),
        body: trim(row.body, 8000),
        url: trim(row.url, 2000),
        link_label: trim(row.link_label, 120),
        embed_html: typeof row.embed_html === "string" ? row.embed_html.slice(0, 12_000) : "",
        order: typeof row.order === "number" ? row.order : i,
        visible: row.visible !== false,
      };
    })
    .sort((a, b) => a.order - b.order);
}

export function mergeAboutStudio(partial: unknown): AboutPageStudio {
  const d = DEFAULT_ABOUT_STUDIO;
  if (!partial || typeof partial !== "object") return structuredClone(d);
  const p = partial as Partial<AboutPageStudio>;
  const social = p.social ?? {};

  return {
    social: {
      kicker: trim((social as AboutSocialHub).kicker, 120) || d.social.kicker,
      title: trim((social as AboutSocialHub).title, 200) || d.social.title,
      title_accent: trim((social as AboutSocialHub).title_accent, 200) || d.social.title_accent,
      intro: trim((social as AboutSocialHub).intro, 1200) || d.social.intro,
      instagram_handle: trim((social as AboutSocialHub).instagram_handle, 120) || d.social.instagram_handle,
      instagram_url: trim((social as AboutSocialHub).instagram_url, 2000) || d.social.instagram_url,
      instagram_profile_embed:
        typeof (social as AboutSocialHub).instagram_profile_embed === "string"
          ? (social as AboutSocialHub).instagram_profile_embed.slice(0, 12_000)
          : d.social.instagram_profile_embed,
      extra_links: mergeSocialLinks((social as AboutSocialHub).extra_links),
    },
    reels: mergeHomeTestimonials(p.reels),
    videos: mergeVideos(p.videos),
    quotes: mergeQuotes(p.quotes),
    blocks: mergeBlocks(p.blocks),
  };
}