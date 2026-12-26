/** Primary mobile drawer + desktop shortcuts (edit labels here; hero/CTA copy stays in Website CMS). */
export const mobileDrawerNav = [
  { href: "/", label: "Home" },
  { href: "/#experiences", label: "Experiences" },
  { href: "/rate-card", label: "Rate card" },
  { href: "/gallery", label: "Gallery" },
  { href: "/qr", label: "Event photos" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
] as const;

export const desktopQuickNav = [
  { href: "/#experiences", label: "Live stations" },
  { href: "/qr", label: "Event photos / QR" },
  { href: "/reviews", label: "Reviews" },
  { href: "/about", label: "About" },
] as const;