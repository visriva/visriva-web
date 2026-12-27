"use client";

import { useEffect, useId, useRef } from "react";
import { reelEmbedMarkup } from "@/lib/instagram-embed";

declare global {
  interface Window {
    instgrm?: { Embeds?: { process: () => void } };
  }
}

function loadInstagramEmbedScript() {
  if (typeof window === "undefined") return;
  const existing = document.querySelector('script[src*="instagram.com/embed.js"]');
  if (existing) {
    window.instgrm?.Embeds?.process();
    return;
  }
  const script = document.createElement("script");
  script.src = "https://www.instagram.com/embed.js";
  script.async = true;
  script.onload = () => window.instgrm?.Embeds?.process();
  document.body.appendChild(script);
}

export function InstagramReelEmbed({
  instagram_url,
  embed_html,
  title,
}: {
  instagram_url: string;
  embed_html: string;
  title: string;
}) {
  const hostId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const markup = reelEmbedMarkup({ instagram_url, embed_html });

  useEffect(() => {
    if (!markup) return;
    loadInstagramEmbedScript();
    const t = window.setTimeout(() => window.instgrm?.Embeds?.process(), 120);
    return () => window.clearTimeout(t);
  }, [markup, hostId]);

  if (!markup) {
    return (
      <div className="flex aspect-[9/16] w-full items-center justify-center rounded-xl border border-dashed border-[#203F30]/30 bg-[#E8EDE4] p-4 text-center text-xs text-[#617768]">
        Add a reel URL or embed in admin.
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className="instagram-reel-host min-h-[380px] w-full overflow-hidden rounded-xl [&_.instagram-media]:!m-0 [&_.instagram-media]:!max-w-full [&_.instagram-media]:!min-w-0 [&_.instagram-media]:!w-full [&_iframe]:pointer-events-none [&_iframe]:!h-full [&_iframe]:!min-h-[380px] [&_iframe]:!w-full [&_iframe]:touch-none"
      dangerouslySetInnerHTML={{ __html: markup }}
      aria-label={title || "Instagram reel"}
    />
  );
}