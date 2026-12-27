import Link from "next/link";
import { InstagramReelsSection } from "@/components/testimonials/InstagramReelsSection";
import { sanitizeInstagramEmbed } from "@/lib/instagram-embed";
import { sanitizeIframeEmbed } from "@/lib/embed-sanitize";
import type { AboutPageStudio } from "@/lib/about-studio-types";
import { editorialShadowGutter } from "@/lib/editorial-ui";

function EmbedHost({ html }: { html: string }) {
  if (!html) return null;
  return (
    <div
      className="visriva-embed-host min-h-[200px] w-full overflow-hidden rounded-xl [&_iframe]:!h-full [&_iframe]:!min-h-[280px] [&_iframe]:!w-full"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function AboutMediaStudioSection({ studio }: { studio: AboutPageStudio }) {
  const { social, reels, videos, quotes, blocks } = studio;
  const profileEmbed = sanitizeInstagramEmbed(social.instagram_profile_embed);
  const visibleBlocks = blocks.filter((b) => b.visible);

  return (
    <div className="space-y-16 bg-[#E8EDE4] py-14">
      <section className="px-4 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <p className="section-kicker">{social.kicker}</p>
          <h2 className="display-heading mt-2 text-4xl text-[#244936] sm:text-5xl">
            {social.title} <span className="italic text-[#6d5710]">{social.title_accent}</span>
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#617768]">{social.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {social.instagram_url ? (
              <Link
                href={social.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-5 text-[10px] font-bold uppercase tracking-wider text-[#203F30] shadow-[3px_3px_0_0_#203F30]"
              >
                Instagram {social.instagram_handle || ""}
              </Link>
            ) : null}
            {social.extra_links.map((link) => (
              <Link
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center rounded-full border-2 border-[#203F30]/50 bg-[#F8F7EF] px-5 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
              >
                {link.label}
              </Link>
            ))}
          </div>
          {profileEmbed ? (
            <div className="mt-8 max-w-md">
              <EmbedHost html={profileEmbed} />
            </div>
          ) : null}
        </div>
      </section>

      {reels.reels.length ? <InstagramReelsSection content={reels} /> : null}

      {videos.length ? (
        <section className="px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px]">
            <p className="section-kicker">Video</p>
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {videos.map((item) => {
                const iframe = sanitizeIframeEmbed(item.embed_html);
                return (
                  <li key={item.id} className={editorialShadowGutter}>
                    <article className="overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[6px_6px_0_0_#203F30]">
                      {iframe ? (
                        <EmbedHost html={iframe} />
                      ) : item.video_url ? (
                        <video className="aspect-video w-full bg-black" src={item.video_url} poster={item.poster_url || undefined} controls playsInline preload="metadata" />
                      ) : null}
                      <div className="p-5">
                        {item.title ? <h3 className="font-display text-xl text-[#244936]">{item.title}</h3> : null}
                        {item.caption ? <p className="mt-2 text-sm text-[#617768]">{item.caption}</p> : null}
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {quotes.length ? (
        <section className="px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px]">
            <p className="section-kicker">Testimonials</p>
            <ul className="mt-8 grid gap-5 lg:grid-cols-2">
              {quotes.map((q) => (
                <li key={q.id} className={editorialShadowGutter}>
                  <blockquote className="h-full rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-6 shadow-[6px_6px_0_0_#203F30]">
                    <p className="font-display text-xl italic leading-snug text-[#244936]">&ldquo;{q.quote}&rdquo;</p>
                    <footer className="mt-4 flex items-center gap-3">
                      {q.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={q.image_url} alt="" className="h-12 w-12 rounded-full border-2 border-[#203F30] object-cover" />
                      ) : null}
                      <div>
                        <p className="text-sm font-semibold text-[#203F30]">{q.author}</p>
                        {q.role ? <p className="text-xs text-[#617768]">{q.role}</p> : null}
                      </div>
                    </footer>
                  </blockquote>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {visibleBlocks.length ? (
        <section className="px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1280px] space-y-8">
            {visibleBlocks.map((block) => {
              if (block.kind === "link" && block.url) {
                return (
                  <div key={block.id}>
                    {block.title ? <p className="section-kicker">{block.title}</p> : null}
                    <Link
                      href={block.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex text-[#0B5A3D] underline underline-offset-4"
                    >
                      {block.link_label || block.url}
                    </Link>
                    {block.body ? <p className="mt-2 text-sm text-[#617768]">{block.body}</p> : null}
                  </div>
                );
              }
              if (block.kind === "iframe") {
                const html = sanitizeIframeEmbed(block.embed_html);
                return (
                  <div key={block.id}>
                    {block.title ? <p className="section-kicker">{block.title}</p> : null}
                    {html ? <div className="mt-4"><EmbedHost html={html} /></div> : null}
                    {block.body ? <p className="mt-3 text-sm text-[#617768]">{block.body}</p> : null}
                  </div>
                );
              }
              return (
                <article key={block.id} className={`rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-6 ${editorialShadowGutter}`}>
                  {block.title ? <h3 className="font-display text-2xl text-[#244936]">{block.title}</h3> : null}
                  {block.body ? <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[#617768]">{block.body}</p> : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}