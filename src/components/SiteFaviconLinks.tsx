import { SITE_ICONS, siteIconHref } from "@/lib/site-icons";

/** Same favicon set for every HTML shell (public + bare routes). */
export function SiteFaviconLinks() {
  return (
    <>
      <link rel="icon" href={siteIconHref(SITE_ICONS.png32)} type="image/png" sizes="32x32" />
      <link rel="shortcut icon" href={siteIconHref(SITE_ICONS.ico)} />
      <link rel="apple-touch-icon" href={siteIconHref(SITE_ICONS.apple180)} sizes="180x180" />
    </>
  );
}