"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useMemo } from "react";
import type { HomeTestimonials } from "@/lib/home-content-types";
import { normalizeInstagramUrl } from "@/lib/instagram-embed";
import { InstagramReelEmbed } from "@/components/testimonials/InstagramReelEmbed";

export function InstagramReelsSection({ content }: { content: HomeTestimonials }) {
  const reels = useMemo(
    () => content.reels.filter((r) => r.embed_html.trim() || normalizeInstagramUrl(r.instagram_url)),
    [content.reels],
  );

  const loop = reels.length > 1 ? [...reels, ...reels] : reels;
  const duration = Math.max(18, Math.min(120, content.autoplay_speed_sec || 36));

  return (
    <section id="testimonials" className="bg-[#F5F0DF] px-5 py-20 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-6 border-b-2 border-[#203F30]/12 pb-10 md:flex-row md:items-end">
          <div>
            <p className="section-kicker">{content.kicker}</p>
            <h2 className="display-heading mt-4 text-[clamp(2.25rem,6vw,4rem)] leading-[.92] text-[#203F30]">
              {content.title}
              <br />
              <em className="gold-gradient">{content.title_accent}</em>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-[#617768]">{content.sidebar}</p>
        </div>

        {reels.length === 0 ? (
          <p className="mt-10 rounded-2xl border-2 border-dashed border-[#203F30]/25 bg-[#F8F7EF] p-10 text-center text-sm text-[#617768]">
            Reels will appear here once you add them in Admin → Website CMS → Instagram testimonials (/gallery).
          </p>
        ) : (
          <div className="relative mt-10">
            <p className="mb-4 text-right font-display text-sm italic text-[#947D34]">Swipe · reels loop automatically →</p>
            <div className="group relative -mx-5 sm:-mx-8 lg:-mx-12">
              <div
                className={`reels-marquee-track flex w-max gap-5 px-5 pb-4 sm:px-8 lg:px-12 motion-reduce:transform-none ${reels.length > 1 ? "reels-marquee-animate" : ""}`}
                style={reels.length > 1 ? ({ ["--reels-duration" as string]: `${duration}s` } as React.CSSProperties) : undefined}
              >
                {loop.map((reel, index) => (
                  <article
                    key={`${reel.id}-${index}`}
                    className="w-[min(72vw,280px)] shrink-0 snap-center sm:w-[300px]"
                  >
                    <div className="rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-3 shadow-[6px_6px_0_0_#203F30]">
                      {reel.title ? (
                        <p className="mb-2 truncate text-[10px] font-bold uppercase tracking-[.14em] text-[#9A843A]">
                          {reel.title}
                        </p>
                      ) : null}
                      <InstagramReelEmbed
                        instagram_url={reel.instagram_url}
                        embed_html={reel.embed_html}
                        title={reel.title}
                      />
                      {reel.caption ? (
                        <p className="mt-3 line-clamp-2 text-xs leading-5 text-[#617768]">{reel.caption}</p>
                      ) : null}
                      {reel.instagram_url ? (
                        <Link
                          href={normalizeInstagramUrl(reel.instagram_url) || reel.instagram_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[.12em] text-[#947D34] hover:text-[#5C4A1F]"
                        >
                          View on Instagram
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
              <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#F5F0DF] to-transparent sm:w-16" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-r from-transparent to-[#F5F0DF] sm:w-16" />
            </div>
          </div>
        )}

        {content.instagram_profile_url ? (
          <div className="mt-10 flex justify-center">
            <Link
              href={content.instagram_profile_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-6 py-3 text-[10px] font-bold uppercase tracking-[.14em] text-[#203F30] shadow-[4px_4px_0_0_#203F30] transition hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              Follow @visriva on Instagram
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}