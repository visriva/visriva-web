"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { AdminFloatingSaveBar } from "@/components/admin/AdminFloatingSaveBar";
import { AdminGuideCallout } from "@/components/admin/AdminGuideCallout";
import { AdminInstagramReelsEditor } from "@/components/admin/AdminInstagramReelsEditor";
import { AdminListItemToolbar } from "@/components/admin/AdminListItemToolbar";
import { UniversalImageUploader } from "@/components/admin/UniversalImageUploader";
import { UniversalVideoUploader } from "@/components/admin/UniversalVideoUploader";
import { clearAdminDraft, stashAdminDraft } from "@/lib/admin-draft-storage";
import type { AboutEmbedBlock, AboutPageStudio, AboutTextTestimonial, AboutVideoItem } from "@/lib/about-studio-types";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { moveListItem } from "@/lib/page-section-layout";
import { adminSageHero, adminSageKicker, adminSagePanelFlat, adminSageTitle } from "@/lib/admin-editorial-ui";

const TABS = [
  { id: "social", label: "Instagram & social" },
  { id: "reels", label: "Reels & video testimonials" },
  { id: "videos", label: "Uploaded & embedded videos" },
  { id: "quotes", label: "Written testimonials" },
  { id: "blocks", label: "Embed blocks & text" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const input = "field mt-2";

function newId(prefix: string) {
  return `${prefix}-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
}

export function AdminAboutStudio({
  initial,
  embedded,
  globals: controlledGlobals,
  onGlobalsChange,
}: {
  initial: SiteGlobals;
  embedded?: boolean;
  globals?: SiteGlobals;
  onGlobalsChange?: (next: SiteGlobals) => void;
}) {
  const [internalGlobals, setInternalGlobals] = useState(initial);
  const globals = controlledGlobals ?? internalGlobals;
  const setGlobals = onGlobalsChange ?? setInternalGlobals;

  const [tab, setTab] = useState<TabId>("social");
  const baseline = useRef(JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(globals) !== baseline.current, [globals]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const studio = globals.about_content.studio;

  function patchStudio(next: AboutPageStudio) {
    setGlobals({ ...globals, about_content: { ...globals.about_content, studio: next } });
  }

  async function save() {
    if (embedded) return;
    setPending(true);
    setError("");
    setNotice("");
    const response = await fetch("/api/admin/site-globals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ globals }),
    });
    const body = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      stashAdminDraft("site_globals", globals);
      setError(typeof body.error === "string" ? `${body.error} (draft kept locally.)` : "Could not save.");
      return;
    }
    if (body.globals) {
      const saved = body.globals as SiteGlobals;
      setGlobals(saved);
      baseline.current = JSON.stringify(saved);
      clearAdminDraft("site_globals");
    }
    setNotice("About page studio saved — open /about to preview.");
  }

  return (
  <div className={embedded ? "space-y-6" : "space-y-8"}>
    {!embedded ? (
    <div className={adminSageHero}>
      <p className={adminSageKicker}>About page only</p>
      <h1 className={`mt-2 text-4xl sm:text-5xl ${adminSageTitle}`}>About page studio</h1>
      <p className="mt-3 max-w-2xl text-sm text-[#4d6358]">
        Instagram, social links, reel embeds, video uploads, written quotes, and custom embed HTML — all for{" "}
        <strong className="text-[#203F30]">/about</strong>. Team & founder cards stay in Website CMS.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href="/about"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
        >
          Preview /about
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </Link>
        <Link href="/admin/about" className="inline-flex min-h-11 items-center gap-1 text-xs font-semibold text-[#0B5A3D] underline">
          Team & copy tab on About page
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
    ) : null}

  {!embedded ? (
    <AdminGuideCallout title="Everything for social & media lives here">
      <p>
        Use the left column to switch topics. Paste Instagram embed code, YouTube/Vimeo iframes, upload MP4s, or add plain
        text blocks. Press <strong>Save about studio</strong> when done. Hide the whole section on /about via Website CMS →
        About section order → eye icon on &ldquo;Instagram, video & embeds&rdquo;.
      </p>
    </AdminGuideCallout>
  ) : null}

    <div className="grid gap-8 xl:grid-cols-[minmax(220px,260px)_minmax(0,1fr)]">
      <nav className={`${adminSagePanelFlat} h-fit p-3 shadow-[4px_4px_0_0_#203F30]`} aria-label="About studio sections">
        <p className="px-2 font-royal text-[0.58rem] uppercase tracking-[0.2em] text-[#6d5710]">Sections</p>
        <ul className="mt-2 grid gap-1">
          {TABS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full rounded-xl px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wide transition ${
                  tab === item.id
                    ? "border-2 border-[#203F30] bg-[#DCE8DF] text-[#203F30] shadow-[2px_2px_0_0_#203F30]"
                    : "text-[#4d6358] hover:bg-[#DCE8DF]/60"
                }`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className={`${adminSagePanelFlat} p-5 sm:p-7 shadow-[6px_6px_0_0_#203F30]`}>
        {tab === "social" ? (
          <SocialEditor studio={studio} onChange={patchStudio} />
        ) : null}
        {tab === "reels" ? (
          <AdminInstagramReelsEditor
            value={studio.reels}
            onChange={(reels) => patchStudio({ ...studio, reels })}
            hint="These reels show on the About page (not the homepage gallery unless you also add them there)."
          />
        ) : null}
        {tab === "videos" ? <VideosEditor studio={studio} onChange={patchStudio} /> : null}
        {tab === "quotes" ? <QuotesEditor studio={studio} onChange={patchStudio} /> : null}
        {tab === "blocks" ? <BlocksEditor studio={studio} onChange={patchStudio} /> : null}
      </div>
    </div>

    {!embedded ? (
      <AdminFloatingSaveBar dirty={dirty} pending={pending} notice={notice} error={error} previewHref="/about" onSave={() => void save()} />
    ) : null}
  </div>
  );
}

function SocialEditor({ studio, onChange }: { studio: AboutPageStudio; onChange: (s: AboutPageStudio) => void }) {
  const social = studio.social;
  const links = social.extra_links;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="text-sm text-mist">
        Kicker
        <input className={input} value={social.kicker} onChange={(e) => onChange({ ...studio, social: { ...social, kicker: e.target.value } })} />
      </label>
      <label className="text-sm text-mist">
        Title
        <input className={input} value={social.title} onChange={(e) => onChange({ ...studio, social: { ...social, title: e.target.value } })} />
      </label>
      <label className="text-sm text-mist md:col-span-2">
        Title accent (italic)
        <input className={input} value={social.title_accent} onChange={(e) => onChange({ ...studio, social: { ...social, title_accent: e.target.value } })} />
      </label>
      <label className="text-sm text-mist md:col-span-2">
        Intro
        <textarea className={`${input} min-h-24`} value={social.intro} onChange={(e) => onChange({ ...studio, social: { ...social, intro: e.target.value } })} />
      </label>
      <label className="text-sm text-mist">
        Instagram handle
        <input className={input} value={social.instagram_handle} onChange={(e) => onChange({ ...studio, social: { ...social, instagram_handle: e.target.value } })} />
      </label>
      <label className="text-sm text-mist">
        Instagram profile URL
        <input className={input} value={social.instagram_url} onChange={(e) => onChange({ ...studio, social: { ...social, instagram_url: e.target.value } })} />
      </label>
      <label className="text-sm text-mist md:col-span-2">
        Instagram profile embed HTML (optional)
        <textarea
          className={`${input} min-h-28 font-mono text-[11px]`}
          value={social.instagram_profile_embed}
          onChange={(e) => onChange({ ...studio, social: { ...social, instagram_profile_embed: e.target.value } })}
          placeholder="Paste embed from Instagram Share → Embed"
        />
      </label>
      <div className="md:col-span-2 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-gold">More social links</p>
        {links.map((link, i) => (
          <div key={link.id} className="flex gap-2 rounded-xl border border-gold/15 p-3">
            <AdminListItemToolbar
              index={i}
              total={links.length}
              onMoveUp={() => onChange({ ...studio, social: { ...social, extra_links: moveListItem(links, i, "up") } })}
              onMoveDown={() => onChange({ ...studio, social: { ...social, extra_links: moveListItem(links, i, "down") } })}
              onRemove={() => onChange({ ...studio, social: { ...social, extra_links: links.filter((_, idx) => idx !== i) } })}
            />
            <div className="grid flex-1 gap-2 md:grid-cols-2">
              <input className="field" placeholder="Label (YouTube, LinkedIn…)" value={link.label} onChange={(e) => {
                const next = [...links];
                next[i] = { ...link, label: e.target.value };
                onChange({ ...studio, social: { ...social, extra_links: next } });
              }} />
              <input className="field md:col-span-2" placeholder="https://…" value={link.url} onChange={(e) => {
                const next = [...links];
                next[i] = { ...link, url: e.target.value };
                onChange({ ...studio, social: { ...social, extra_links: next } });
              }} />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="text-xs text-gold underline"
          onClick={() =>
            onChange({
              ...studio,
              social: { ...social, extra_links: [...links, { id: newId("social"), label: "", url: "" }] },
            })
          }
        >
          + Add social link
        </button>
      </div>
    </div>
  );
}

function VideosEditor({ studio, onChange }: { studio: AboutPageStudio; onChange: (s: AboutPageStudio) => void }) {
  const videos = studio.videos;

  const update = (index: number, patch: Partial<AboutVideoItem>) => {
    const next = [...videos];
    next[index] = { ...next[index], ...patch };
    onChange({ ...studio, videos: next });
  };

  return (
    <RouteInner>
      <p className="text-sm text-mist">
        Upload MP4/WebM or paste YouTube/Vimeo iframe HTML. Poster image optional for uploads.
      </p>
      <ul className="mt-4 space-y-4">
        {videos.map((video, i) => (
          <li key={video.id} className="rounded-xl border border-gold/20 p-4">
            <div className="flex gap-2">
              <AdminListItemToolbar
                index={i}
                total={videos.length}
                onMoveUp={() => onChange({ ...studio, videos: moveListItem(videos, i, "up") })}
                onMoveDown={() => onChange({ ...studio, videos: moveListItem(videos, i, "down") })}
                onRemove={() => onChange({ ...studio, videos: videos.filter((_, idx) => idx !== i) })}
              />
              <div className="grid flex-1 gap-3">
                <input className="field" placeholder="Title" value={video.title} onChange={(e) => update(i, { title: e.target.value })} />
                <textarea className="field min-h-16" placeholder="Caption" value={video.caption} onChange={(e) => update(i, { caption: e.target.value })} />
                <UniversalVideoUploader label="Video file" value={video.video_url} onChange={(url) => update(i, { video_url: url })} slot={`about_vid_${video.id}`} />
                <UniversalImageUploader label="Poster image (optional)" preset="story" slot={`about_vid_poster_${video.id}`} value={video.poster_url} onChange={(url) => update(i, { poster_url: url })} />
                <label className="text-sm text-mist">
                  Or embed iframe (YouTube / Vimeo)
                  <textarea className={`${input} min-h-24 font-mono text-[11px]`} value={video.embed_html} onChange={(e) => update(i, { embed_html: e.target.value })} />
                </label>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 text-xs text-gold underline"
        onClick={() =>
          onChange({
            ...studio,
            videos: [...videos, { id: newId("video"), title: "", caption: "", video_url: "", poster_url: "", embed_html: "", order: videos.length }],
          })
        }
      >
        + Add video
      </button>
    </RouteInner>
  );
}

function QuotesEditor({ studio, onChange }: { studio: AboutPageStudio; onChange: (s: AboutPageStudio) => void }) {
  const quotes = studio.quotes;
  const update = (index: number, patch: Partial<AboutTextTestimonial>) => {
    const next = [...quotes];
    next[index] = { ...next[index], ...patch };
    onChange({ ...studio, quotes: next });
  };

  return (
    <RouteInner>
      <ul className="space-y-4">
        {quotes.map((q, i) => (
          <li key={q.id} className="rounded-xl border border-gold/15 p-4">
            <div className="flex gap-2">
              <AdminListItemToolbar
                index={i}
                total={quotes.length}
                onMoveUp={() => onChange({ ...studio, quotes: moveListItem(quotes, i, "up") })}
                onMoveDown={() => onChange({ ...studio, quotes: moveListItem(quotes, i, "down") })}
                onRemove={() => onChange({ ...studio, quotes: quotes.filter((_, idx) => idx !== i) })}
              />
              <div className="grid flex-1 gap-2">
                <textarea className="field min-h-24" placeholder="Quote" value={q.quote} onChange={(e) => update(i, { quote: e.target.value })} />
                <input className="field" placeholder="Name" value={q.author} onChange={(e) => update(i, { author: e.target.value })} />
                <input className="field" placeholder="Role / company" value={q.role} onChange={(e) => update(i, { role: e.target.value })} />
                <UniversalImageUploader label="Photo (optional)" preset="square" slot={`about_quote_${q.id}`} value={q.image_url} onChange={(url) => update(i, { image_url: url })} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 text-xs text-gold underline"
        onClick={() =>
          onChange({
            ...studio,
            quotes: [...quotes, { id: newId("quote"), quote: "", author: "", role: "", image_url: "", order: quotes.length }],
          })
        }
      >
        + Add written testimonial
      </button>
    </RouteInner>
  );
}

function BlocksEditor({ studio, onChange }: { studio: AboutPageStudio; onChange: (s: AboutPageStudio) => void }) {
  const blocks = studio.blocks;
  const update = (index: number, patch: Partial<AboutEmbedBlock>) => {
    const next = [...blocks];
    next[index] = { ...next[index], ...patch };
    onChange({ ...studio, blocks: next });
  };

  return (
    <RouteInner>
      <p className="text-sm text-mist">Mix rich text, outbound links, or iframe embeds (YouTube, Vimeo, Instagram).</p>
      <ul className="mt-4 space-y-4">
        {blocks.map((block, i) => (
          <li key={block.id} className="rounded-xl border border-gold/15 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs text-mist">
                <input type="checkbox" checked={block.visible} onChange={(e) => update(i, { visible: e.target.checked })} />
                Visible on /about
              </label>
              <AdminListItemToolbar
                index={i}
                total={blocks.length}
                onMoveUp={() => onChange({ ...studio, blocks: moveListItem(blocks, i, "up") })}
                onMoveDown={() => onChange({ ...studio, blocks: moveListItem(blocks, i, "down") })}
                onRemove={() => onChange({ ...studio, blocks: blocks.filter((_, idx) => idx !== i) })}
              />
            </div>
            <label className="mt-3 block text-sm text-mist">
              Block type
              <select
                className={input}
                value={block.kind}
                onChange={(e) => update(i, { kind: e.target.value as AboutEmbedBlock["kind"] })}
              >
                <option value="text">Text</option>
                <option value="link">Link</option>
                <option value="iframe">Embed iframe</option>
              </select>
            </label>
            <input className="field mt-2" placeholder="Heading (optional)" value={block.title} onChange={(e) => update(i, { title: e.target.value })} />
            {block.kind === "text" ? (
              <textarea className="field mt-2 min-h-32" placeholder="Body copy" value={block.body} onChange={(e) => update(i, { body: e.target.value })} />
            ) : null}
            {block.kind === "link" ? (
              <>
                <input className="field mt-2" placeholder="URL" value={block.url} onChange={(e) => update(i, { url: e.target.value })} />
                <input className="field mt-2" placeholder="Link label" value={block.link_label} onChange={(e) => update(i, { link_label: e.target.value })} />
                <textarea className="field mt-2 min-h-16" placeholder="Supporting text" value={block.body} onChange={(e) => update(i, { body: e.target.value })} />
              </>
            ) : null}
            {block.kind === "iframe" ? (
              <textarea className="field mt-2 min-h-28 font-mono text-[11px]" placeholder="<iframe …>" value={block.embed_html} onChange={(e) => update(i, { embed_html: e.target.value })} />
            ) : null}
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="mt-4 text-xs text-gold underline"
        onClick={() =>
          onChange({
            ...studio,
            blocks: [
              ...blocks,
              { id: newId("block"), kind: "text", title: "", body: "", url: "", link_label: "", embed_html: "", order: blocks.length, visible: true },
            ],
          })
        }
      >
        + Add block
      </button>
    </RouteInner>
  );
}

function RouteInner({ children }: { children: React.ReactNode }) {
  return <div className="space-y-2">{children}</div>;
}