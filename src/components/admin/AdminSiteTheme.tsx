"use client";

import type { SiteGlobals } from "@/lib/site-globals-types";
import {
  DEFAULT_SITE_THEME,
  SITE_FONT_LABELS,
  type SiteFontKey,
  type SiteTheme,
} from "@/lib/site-theme-types";

const input = "field mt-2";

const FONT_KEYS = Object.keys(SITE_FONT_LABELS) as SiteFontKey[];

const COLOR_FIELDS: { key: keyof SiteTheme; label: string }[] = [
  { key: "color_gold", label: "Gold accent" },
  { key: "color_emerald", label: "Emerald brand" },
  { key: "color_cream", label: "Cream surface" },
  { key: "color_hero_bg", label: "Hero sage background" },
  { key: "color_page_mint", label: "Page mint background" },
];

export function AdminSiteTheme({
  theme,
  onChange,
}: {
  theme: SiteTheme;
  onChange: (next: SiteTheme) => void;
}) {
  function patch<K extends keyof SiteTheme>(key: K, value: SiteTheme[K]) {
    onChange({ ...theme, [key]: value });
  }

  return (
    <div
      id="admin-site-theme"
      className="mt-8 scroll-mt-28 space-y-5 rounded-2xl border-2 border-[#C9A227]/50 bg-[#F8F7EF] p-5 sm:p-7"
    >
      <p className="section-kicker">Brand · Fonts & colors</p>
      <p className="text-sm text-mist">
        Controls public-site typography and key palette tokens. Save with <strong>Save all site globals</strong> below.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-sm text-mist">
          Body font
          <select className={input} value={theme.font_body} onChange={(e) => patch("font_body", e.target.value as SiteFontKey)}>
            {FONT_KEYS.map((key) => (
              <option key={key} value={key}>
                {SITE_FONT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-mist">
          Headline font
          <select
            className={input}
            value={theme.font_display}
            onChange={(e) => patch("font_display", e.target.value as SiteFontKey)}
          >
            {FONT_KEYS.map((key) => (
              <option key={key} value={key}>
                {SITE_FONT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-mist">
          Caps / label font
          <select
            className={input}
            value={theme.font_accent}
            onChange={(e) => patch("font_accent", e.target.value as SiteFontKey)}
          >
            {FONT_KEYS.map((key) => (
              <option key={key} value={key}>
                {SITE_FONT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COLOR_FIELDS.map(({ key, label }) => (
          <label key={key} className="text-sm text-mist">
            {label}
            <div className="mt-2 flex gap-2">
              <input
                type="color"
                className="h-11 w-14 cursor-pointer rounded-lg border-2 border-[#203F30] bg-transparent"
                value={theme[key]}
                onChange={(e) => patch(key, e.target.value)}
              />
              <input
                className={input}
                value={theme[key]}
                onChange={(e) => patch(key, e.target.value)}
                pattern="^#[0-9A-Fa-f]{6}$"
                placeholder="#C9A227"
              />
            </div>
          </label>
        ))}
      </div>
      <button
        type="button"
        className="rounded-full border-2 border-[#203F30] px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
        onClick={() => onChange({ ...DEFAULT_SITE_THEME })}
      >
        Reset theme to defaults
      </button>
    </div>
  );
}

export function pickSiteThemeFromGlobals(globals: SiteGlobals): SiteTheme {
  return globals.site_theme;
}