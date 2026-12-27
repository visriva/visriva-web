const IG = /^https?:\/\/(www\.)?instagram\.com\//i;
const YT = /^https?:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com)\//i;
const VIMEO = /^https?:\/\/(www\.)?(player\.)?vimeo\.com\//i;

function escapeAttr(value: string) {
  return value.replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** Instagram oEmbed / iframe only — see instagram-embed.ts for reels. */
export function sanitizeIframeEmbed(html: string): string {
  const input = html.trim();
  if (!input || !input.includes("<iframe")) return "";

  const srcMatch = input.match(/src=["']([^"']+)["']/i);
  const src = srcMatch?.[1] ?? "";
  if (!src) return "";
  if (!IG.test(src) && !YT.test(src) && !VIMEO.test(src)) return "";

  return `<iframe src="${escapeAttr(src)}" class="visriva-embed-iframe" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
}

export function isAllowedMediaUrl(url: string): boolean {
  try {
    const href = new URL(url.startsWith("http") ? url : `https://${url}`).href;
    return IG.test(href) || YT.test(href) || VIMEO.test(href);
  } catch {
    return false;
  }
}