/** Short blurbs for admin dashboard module cards (keys match `adminNav` hrefs). */
export const adminModuleBlurbs: Record<string, string> = {
  "/admin": "KPIs, pipeline, and studio launchpad",
  "/admin/marketing": "Organic search KPIs, keyword rankings, and opportunities from Google Search Console",
  "/admin/social": "Instagram, Facebook and WhatsApp channel metrics",
  "/admin/whatsapp": "Edit bot menus, prompts and quick replies with preview",
  "/admin/leads": "Enquiry inbox with WhatsApp reply",
  "/admin/website": "Hero, globals, home layout, team & about",
  "/admin/home-intro": "Sage splash on every homepage reload",
  "/admin/about": "Team, founder, Instagram, video & embeds for /about",
  "/admin/services": "Service stations, media, categories",
  "/admin/pricing": "Rate card groups and package pricing",
  "/admin/inventory": "Gear, stations, and stock counts",
  "/admin/bookings": "Confirmed events and schedules",
  "/admin/customers": "Client roster and repeat hosts",
  "/admin/qr": "Giveaway rules, form, and entries",
  "/admin/event-images": "Gallery uploads for showcases",
  "/admin/google-reviews": "Curate live Google review wall",
  "/admin/scraper": "Docker Google Maps lead export (local dev)",
};

export type AdminStudioExtra = {
  href: string;
  label: string;
  blurb: string;
  external?: boolean;
  highlight?: boolean;
};

export const adminStudioExtras: AdminStudioExtra[] = [
  {
    href: "/?studio=true",
    label: "Pro visual studio",
    blurb: "Full-screen homepage builder with live preview",
    external: true,
    highlight: true,
  },
  {
    href: "/?edit=1",
    label: "Live inline editor",
    blurb: "Click text and images on the public site",
    external: true,
  },
];