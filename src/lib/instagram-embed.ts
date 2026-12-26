const IG_HOST = /^https?:\/\/(www\.)?instagram\.com\//i;

export function normalizeInstagramUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
    if (!IG_HOST.test(url.href)) return "";
    url.search = "";
    return url.href.replace(/\/$/, "") + "/";
  } catch {
    return "";
  }
}

/** Allow only Instagram oEmbed markup or iframes — strips scripts and event handlers. */
export function sanitizeInstagramEmbed(html: string): string {
  const input = html.trim();
  if (!input) return "";

  if (input.includes("<iframe")) {
    const srcMatch = input.match(/src=["']([^"']+)["']/i);
    const src = srcMatch?.[1] ?? "";
    if (!IG_HOST.test(src)) return "";
    return `<iframe src="${src.replace(/"/g, "&quot;")}" class="instagram-reel-iframe" allowfullscreen scrolling="no" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  }

  if (input.includes("instagram-media")) {
    const permalink = input.match(/data-instgrm-permalink=["']([^"']+)["']/i)?.[1];
    if (permalink && IG_HOST.test(permalink)) {
      return `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${permalink.replace(/"/g, "&quot;")}" data-instgrm-version="14"></blockquote>`;
    }
  }

  return "";
}

export function reelEmbedMarkup(item: { instagram_url: string; embed_html: string }): string {
  const fromAdmin = sanitizeInstagramEmbed(item.embed_html);
  if (fromAdmin) return fromAdmin;
  const url = normalizeInstagramUrl(item.instagram_url);
  if (!url) return "";
  return `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="${url}" data-instgrm-version="14"></blockquote>`;
}