export type SiteFontKey = "outfit" | "cormorant" | "cinzel" | "playfair" | "dm_sans";

export type SiteTheme = {
  font_body: SiteFontKey;
  font_display: SiteFontKey;
  font_accent: SiteFontKey;
  color_gold: string;
  color_emerald: string;
  color_cream: string;
  color_hero_bg: string;
  color_page_mint: string;
};

export const SITE_FONT_LABELS: Record<SiteFontKey, string> = {
  outfit: "Outfit (clean sans)",
  cormorant: "Cormorant Garamond (editorial serif)",
  cinzel: "Cinzel (royal caps)",
  playfair: "Playfair Display (classic serif)",
  dm_sans: "DM Sans (modern sans)",
};

export const DEFAULT_SITE_THEME: SiteTheme = {
  font_body: "outfit",
  font_display: "cormorant",
  font_accent: "cinzel",
  color_gold: "#C9A227",
  color_emerald: "#0B5A3D",
  color_cream: "#F4F0DF",
  color_hero_bg: "#DCE8DF",
  color_page_mint: "#E6EFE3",
};

const HEX = /^#[0-9A-Fa-f]{6}$/;

export function mergeSiteTheme(partial: unknown): SiteTheme {
  if (!partial || typeof partial !== "object") return { ...DEFAULT_SITE_THEME };
  const p = partial as Partial<SiteTheme>;
  const fontKeys = new Set<SiteFontKey>(["outfit", "cormorant", "cinzel", "playfair", "dm_sans"]);
  const pickFont = (raw: unknown, fallback: SiteFontKey) =>
    typeof raw === "string" && fontKeys.has(raw as SiteFontKey) ? (raw as SiteFontKey) : fallback;
  const pickColor = (raw: unknown, fallback: string) =>
    typeof raw === "string" && HEX.test(raw.trim()) ? raw.trim() : fallback;
  return {
    font_body: pickFont(p.font_body, DEFAULT_SITE_THEME.font_body),
    font_display: pickFont(p.font_display, DEFAULT_SITE_THEME.font_display),
    font_accent: pickFont(p.font_accent, DEFAULT_SITE_THEME.font_accent),
    color_gold: pickColor(p.color_gold, DEFAULT_SITE_THEME.color_gold),
    color_emerald: pickColor(p.color_emerald, DEFAULT_SITE_THEME.color_emerald),
    color_cream: pickColor(p.color_cream, DEFAULT_SITE_THEME.color_cream),
    color_hero_bg: pickColor(p.color_hero_bg, DEFAULT_SITE_THEME.color_hero_bg),
    color_page_mint: pickColor(p.color_page_mint, DEFAULT_SITE_THEME.color_page_mint),
  };
}

export function siteFontVar(key: SiteFontKey): string {
  const map: Record<SiteFontKey, string> = {
    outfit: "var(--font-outfit)",
    cormorant: "var(--font-cormorant)",
    cinzel: "var(--font-cinzel)",
    playfair: "var(--font-playfair)",
    dm_sans: "var(--font-dm-sans)",
  };
  return map[key];
}