export type AdminPlaybookTask = {
  id: string;
  title: string;
  summary: string;
  steps: string[];
  href: string;
  hash?: string;
  keywords: string[];
};

export const ADMIN_PLAYBOOK: AdminPlaybookTask[] = [
  {
    id: "home-intro",
    title: "Edit homepage reload splash",
    summary: "Home reload intro — kicker, line, duration, on/off.",
    steps: [
      "Open Home reload intro in the sidebar",
      "Edit kicker and main line",
      "Adjust milliseconds or disable intro",
      "Save and hard-refresh /",
    ],
    href: "/admin/home-intro",
    keywords: ["intro", "splash", "reload", "home", "moment memorable"],
  },
  {
    id: "about-studio",
    title: "Instagram, videos & testimonials on About",
    summary: "About page studio → social, reels, uploads, embeds.",
    steps: [
      "Sidebar: About page studio",
      "Instagram & social — handle, links, profile embed",
      "Reels — paste URLs or embed HTML",
      "Videos — upload MP4 or YouTube/Vimeo iframe",
      "Written testimonials & custom embed blocks",
      "Save about studio",
    ],
    href: "/admin/about",
    keywords: ["instagram", "video", "testimonial", "embed", "about", "reel"],
  },
  {
    id: "founder",
    title: "Change founder name, photo, or bio",
    summary: "Website CMS → About → Team section → tick Founder.",
    steps: [
      "Sidebar: open Website CMS",
      "Jump link: About · Team & founder (or scroll to ABOUT PAGE)",
      "Open the Team & founder block (use ↑ ↓ on the grey bar to move the whole section on /about)",
      "On the right person, tick Founder spotlight",
      "Fill name, designation, bio, upload portrait",
      "Scroll down → Save site globals",
    ],
    href: "/admin/about",
    hash: "#admin-about-team",
    keywords: ["founder", "jeevan", "about", "team", "photo", "bio"],
  },
  {
    id: "home-order",
    title: "Reorder homepage sections (hero, experiences, reviews…)",
    summary: "Website CMS → Homepage section order → ↑ ↓ on each block.",
    steps: [
      "Open Website CMS",
      "Use jump link Homepage section order",
      "Each block has ↑ ↓ Hide Show and Delete on the right",
      "Edit copy inside an expanded block",
      "Save site globals when done",
    ],
    href: "/admin/website",
    hash: "#admin-home-sections",
    keywords: ["home", "section", "order", "move", "hero", "reorder"],
  },
  {
    id: "about-order",
    title: "Reorder About page sections",
    summary: "Website CMS → About page section order → ↑ ↓ on each block.",
    steps: [
      "Open Website CMS",
      "Scroll to About page · Section order",
      "Use ↑ ↓ on pillars, team, work log, etc.",
      "Eye icon hides a section without deleting copy",
      "Save site globals",
    ],
    href: "/admin/about",
    hash: "#admin-about-sections",
    keywords: ["about", "section", "order", "move"],
  },
  {
    id: "page-hero",
    title: "Edit homepage hero headline & image",
    summary: "Website CMS → Pages → Home → section 01 Hero OR live ?edit=1.",
    steps: [
      "Website CMS → left list → Home",
      "Edit 01 · Hero section fields",
      "Save page changes",
      "Or open Live inline editor from the gold button",
    ],
    href: "/admin/website",
    hash: "#admin-pages-editor",
    keywords: ["hero", "headline", "home", "banner"],
  },
  {
    id: "footer",
    title: "Update footer, WhatsApp, Instagram links",
    summary: "Website CMS → Site-wide · Footer & social proof.",
    steps: [
      "Open Website CMS",
      "Scroll to Site-wide · Footer & social proof",
      "Edit blurb, phone, email, social URLs, stat counters",
      "Save site globals",
    ],
    href: "/admin/website",
    hash: "#admin-site-footer",
    keywords: ["footer", "whatsapp", "instagram", "contact", "stats"],
  },
  {
    id: "leads",
    title: "Reply to a new enquiry",
    summary: "Enquiries & leads → filter New → WhatsApp or status.",
    steps: [
      "Open Enquiries & leads",
      "Filter status or search name / phone",
      "Change status dropdown (New → Contacted → Quoted)",
      "Tap WhatsApp for quick reply",
      "Export CSV if you need a spreadsheet",
    ],
    href: "/admin/leads",
    keywords: ["lead", "enquiry", "whatsapp", "crm"],
  },
  {
    id: "services",
    title: "Publish or hide a service station",
    summary: "Services → catalog tab → Edit row or bulk-select status.",
    steps: [
      "Open Services & categories",
      "Search or filter by publish status",
      "Tick rows → Published / Draft",
      "Or Edit one service for photos and pricing fields",
    ],
    href: "/admin/services",
    keywords: ["service", "publish", "catalog", "station"],
  },
  {
    id: "rate-card",
    title: "Change rate card groups on /rate-card",
    summary: "Services → Rate card layout tab.",
    steps: [
      "Open Services",
      "Tab: Rate card layout",
      "Reorder groups with ↑ ↓",
      "Save globals from Website CMS if layout is stored there",
    ],
    href: "/admin/services",
    keywords: ["rate", "pricing", "card"],
  },
  {
    id: "gallery",
    title: "Add event gallery photos",
    summary: "Event images module.",
    steps: ["Open Event images", "Upload for each showcase", "Images appear on /gallery when linked on site"],
    href: "/admin/event-images",
    keywords: ["gallery", "photo", "event", "image"],
  },
  {
    id: "reviews",
    title: "Curate Google reviews wall",
    summary: "Google reviews module.",
    steps: ["Open Google reviews", "Sync or pick reviews to feature", "Check live /reviews"],
    href: "/admin/google-reviews",
    keywords: ["review", "google", "testimonial"],
  },
  {
    id: "qr",
    title: "Edit /qr giveaway copy & entries",
    summary: "QR giveaway module.",
    steps: ["Open QR giveaway", "Visual CMS tab for headlines", "Form settings for native vs external form", "Export entries CSV"],
    href: "/admin/qr",
    keywords: ["qr", "giveaway", "form"],
  },
  {
    id: "live-edit",
    title: "Click-to-edit on the live site",
    summary: "Website CMS → Live inline editor or Pro visual studio.",
    steps: [
      "Website CMS sidebar → Live inline editor (/?edit=1)",
      "Or Pro visual studio for drag layout",
      "Changes publish through admin save flows",
    ],
    href: "/admin/website",
    keywords: ["live", "edit", "studio", "preview"],
  },
];

export const ADMIN_CMS_JUMPS = [
  { href: "#admin-pages-editor", label: "Page text & SEO", hint: "Home, About page hero fields" },
  { href: "#admin-home-sections", label: "Homepage section order", hint: "↑ ↓ move hero, experiences, etc." },
  { href: "/?edit=1", label: "Live homepage editor", hint: "Section dock + publish on site" },
  { href: "#admin-site-theme", label: "Fonts & colors", hint: "Brand palette & typography" },
  { href: "/admin/home-intro", label: "Home reload intro", hint: "Splash on every / reload" },
  { href: "/admin/about", label: "About page", hint: "Team, founder, Instagram, video" },
  { href: "#admin-site-footer", label: "Footer & social", hint: "Phone, links, stats" },
] as const;