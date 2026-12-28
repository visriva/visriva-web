import type { SiteTheme } from "@/lib/site-theme-types";
import { siteFontVar } from "@/lib/site-theme-types";

export function SiteThemeVars({ theme }: { theme: SiteTheme }) {
  const css = `:root{
--font-sans:${siteFontVar(theme.font_body)};
--font-display:${siteFontVar(theme.font_display)};
--font-royal:${siteFontVar(theme.font_accent)};
--color-gold:${theme.color_gold};
--color-gold-2:${theme.color_gold};
--color-emerald:${theme.color_emerald};
--color-cream:${theme.color_cream};
--visriva-hero-bg:${theme.color_hero_bg};
--visriva-page-mint:${theme.color_page_mint};
}`;
  return <style id="site-theme-vars" dangerouslySetInnerHTML={{ __html: css }} />;
}