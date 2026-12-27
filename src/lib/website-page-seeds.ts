import type { WebsitePage } from "@/lib/website-pages";

type SeedRow = Pick<WebsitePage, "slug" | "name" | "status">;

export const WEBSITE_PAGE_SEEDS: SeedRow[] = [
  { slug: "home", name: "Home", status: "published" },
  { slug: "photo-booths", name: "Photo Booths", status: "published" },
  { slug: "ai-merchandise", name: "AI Merchandise", status: "published" },
  { slug: "games-vr", name: "Games & VR", status: "published" },
  { slug: "about", name: "About", status: "published" },
  { slug: "gallery", name: "Gallery", status: "published" },
  { slug: "rate-card", name: "Rate Card", status: "published" },
  { slug: "client-requirements", name: "Client Requirements", status: "published" },
  { slug: "quote", name: "Quote", status: "published" },
];