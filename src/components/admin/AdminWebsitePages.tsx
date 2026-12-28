"use client";

import Link from "next/link";
import { useMemo, useRef, useState, useEffect } from "react";
import { ArrowUpDown, RefreshCcw } from "lucide-react";
import { AdminFloatingSaveBar } from "@/components/admin/AdminFloatingSaveBar";
import { UniversalImageUploader } from "@/components/admin/UniversalImageUploader";
import { clearAdminDraft, stashAdminDraft } from "@/lib/admin-draft-storage";
import type { WebsitePage } from "@/lib/website-pages";

export function AdminWebsitePages({
  pages,
  configured,
  dbError,
}: {
  pages: WebsitePage[];
  configured: boolean;
  dbError: string | null;
}) {
  const [selected,setSelected]=useState(pages[0]?.slug??"");
  const [form,setForm]=useState<WebsitePage|null>(pages[0]??null);
  const [query, setQuery] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const baseline=useRef(JSON.stringify(pages[0]??null));
  const dirty=useMemo(()=>JSON.stringify(form)!==baseline.current,[form]);
  const [pending,setPending]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(new Set());

  const filteredPages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pages;
    return pages.filter(p => p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q));
  }, [pages, query]);

  function choose(slug:string){
    const page=pages.find(item=>item.slug===slug);
    if(page){setSelected(slug);const next={...page};setForm(next);baseline.current=JSON.stringify(next);setNotice("");setError("");setSelectedSlugs(new Set());}
  }
  function field<K extends keyof WebsitePage>(key:K,value:WebsitePage[K]){
    setForm(current=>current?({...current,[key]:value}):current);
  }
  async function clearPageContent() {
    if (!form) return;
    if (!confirm(`Clear all content for “${form.name}” and set it to draft? The URL stays the same.`)) return;
    setPending(true);
    setNotice("");
    setError("");
    const response = await fetch("/api/admin/website-pages", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: form.slug }),
    });
    const body = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setError(typeof body.error === "string" ? body.error : "Could not clear page.");
      return;
    }
    setForm(body.page);
    baseline.current = JSON.stringify(body.page);
    setNotice("Page content cleared — status set to draft.");
  }

  async function save(event:React.FormEvent){
    event.preventDefault();
    if(!form)return;
    setPending(true);setNotice("");setError("");
    const response=await fetch("/api/admin/website-pages",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});
    const body=await response.json();
    setPending(false);
    if(!response.ok){stashAdminDraft(`website_page_${form.slug}`,form);setError((body.error??"Could not save page.")+" Draft kept locally.");return;}
    setForm(body.page);baseline.current=JSON.stringify(body.page);clearAdminDraft(`website_page_${form.slug}`);setNotice("Page saved. Published changes are now live.");
  }
  if (!form) {
    return (
      <section className="mb-10 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-6 shadow-[6px_6px_0_0_#203F30]">
        <p className="font-royal text-[0.62rem] uppercase tracking-[0.24em] text-[#6d5710]">Website CMS</p>
        <h1 className="mt-2 font-display text-3xl italic text-[#203F30]">Pages not available</h1>
        {!configured ? (
          <p className="mt-3 text-sm text-[#4d6358]">
            Add <code className="text-[#203F30]">SUPABASE_SERVICE_ROLE_KEY</code> to{" "}
            <code className="text-[#203F30]">.env.local</code> or Cloudflare Worker secrets, then reload. Yellow banner at top
            has copy-paste keys.
          </p>
        ) : dbError ? (
          <p className="mt-3 text-sm text-[#4d6358]">
            Database error: <span className="font-mono text-[#b42318]">{dbError}</span>. Run migration{" "}
            <code className="text-[#203F30]">20261111100000_website_pages_cms.sql</code> in Supabase SQL editor.
          </p>
        ) : (
          <p className="mt-3 text-sm text-[#4d6358]">No page rows yet — reload this tab; default pages seed automatically when Supabase is connected.</p>
        )}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 min-h-11 rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider text-[#203F30] shadow-[3px_3px_0_0_#203F30]"
        >
          Reload editor
        </button>
      </section>
    );
  }
  const input="field mt-2";
  return <div className="grid gap-8 xl:grid-cols-[260px_minmax(0,1fr)]">
    <aside className="rounded-2xl border border-gold/20 bg-emerald/20 p-4">
      <p className="font-royal text-[10px] uppercase tracking-[.24em] text-gold">Website content</p>
      <h1 className="mt-2 font-display text-3xl italic text-cream">Pages</h1>
      <div className="mt-4">
        <input
          type="search"
          className="field w-full text-sm"
          placeholder="Search pages…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <nav className="mt-5 grid gap-1">
        {filteredPages.map(page => (
          <button
            key={page.slug}
            type="button"
            onClick={() => choose(page.slug)}
            className={`flex items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${selected===page.slug?"border border-gold/40 bg-gold/10 text-cream":"text-mist hover:bg-white/5"}`}
          >
            <span>{page.name}</span>
            <span className="text-[9px] uppercase tracking-wider text-gold">{page.status}</span>
          </button>
        ))}
        {filteredPages.length === 0 && <p className="px-3 py-4 text-xs text-mist">No pages match.</p>}
      </nav>
      <Link href="/?edit=1" target="_blank" className="mt-6 inline-flex w-full items-center justify-center rounded-full border border-[#C9A227]/50 px-3 py-2.5 text-center text-[10px] font-bold uppercase tracking-wider text-[#E5C158]">
        ✏️ Live edit website (inline)
      </Link>
      <Link href="/?studio=true" target="_blank" className="mt-2 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-[#C9A227] to-[#E5C158] px-3 py-2.5 text-center text-[10px] font-bold uppercase tracking-wider text-[#041812]">
        🎨 Pro Visual Studio
      </Link>
      <Link href="/" target="_blank" className="mt-2 inline-block text-xs text-mist underline">View live website</Link>
    </aside>
    <form onSubmit={save} className="min-w-0 space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-royal text-[10px] uppercase tracking-[.24em] text-gold">Page editor · /{form.slug==="home"?"":form.slug}</p>
          <h2 className="mt-2 font-display text-4xl italic text-cream">{form.name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-gold"
          >
            {showPreview ? "Hide Preview" : "Live Preview"}
          </button>
          <select className="field max-w-44" value={form.status} onChange={e=>field("status",e.target.value as WebsitePage["status"])}><option value="draft">Draft</option><option value="published">Published</option></select>
        </div>
      </div>
      {showPreview && (
        <div className="mt-4 rounded-2xl border border-gold/20 bg-[#041812] p-4">
          <iframe
            src={`/${form.slug === "home" ? "" : form.slug}?preview=1`}
            className="h-[500px] w-full rounded-lg border-0"
            title="Live preview"
          />
        </div>
      )}
      <section className="rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7"><p className="section-kicker">01 · Hero section</p>{form.slug === "home" ? <p className="mt-3 text-xs text-mist">These fields power the homepage hero on mobile and desktop. Mobile menu labels live in code (`public-nav.ts`); footer &amp; WhatsApp use Site globals.</p> : null}<div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="text-sm text-mist">Page display name<input className={input} value={form.name} onChange={e=>field("name",e.target.value)}/></label>
        <label className="text-sm text-mist">Eyebrow<input className={input} value={form.eyebrow} onChange={e=>field("eyebrow",e.target.value)}/></label>
        <label className="text-sm text-mist">Main heading<input className={input} value={form.hero_title} onChange={e=>field("hero_title",e.target.value)}/></label>
        <label className="text-sm text-mist">Highlighted heading<input className={input} value={form.hero_accent} onChange={e=>field("hero_accent",e.target.value)}/></label>
        <label className="text-sm text-mist md:col-span-2">Hero description<textarea className={input+" min-h-28"} value={form.hero_description} onChange={e=>field("hero_description",e.target.value)}/></label>
        <div className="md:col-span-2"><UniversalImageUploader label="Hero background" preset="hero" slot={`page_${form.slug}_hero`} value={form.hero_image} onChange={v=>field("hero_image",v)}/></div>
        <label className="text-sm text-mist">Hero image alt text<input className={input} value={form.hero_alt} onChange={e=>field("hero_alt",e.target.value)}/></label>
      </div></section>
      <section className="rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7"><p className="section-kicker">02 · Intro section</p><div className="mt-5 grid gap-4"><label className="text-sm text-mist">Intro heading<input className={input} value={form.intro_title} onChange={e=>field("intro_title",e.target.value)}/></label><label className="text-sm text-mist">Intro content<textarea className={input+" min-h-32"} value={form.intro_copy} onChange={e=>field("intro_copy",e.target.value)}/></label></div></section>
      <section className="rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7"><p className="section-kicker">03 · Closing call to action</p><div className="mt-5 grid gap-4"><label className="text-sm text-mist">Closing heading<input className={input} value={form.closing_title} onChange={e=>field("closing_title",e.target.value)}/></label><label className="text-sm text-mist">Closing content<textarea className={input+" min-h-28"} value={form.closing_copy} onChange={e=>field("closing_copy",e.target.value)}/></label></div></section>
      <section className="rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7"><p className="section-kicker">04 · Search engine optimisation</p><div className="mt-5 grid gap-4"><label className="text-sm text-mist">SEO title<input className={input} maxLength={70} value={form.seo_title} onChange={e=>field("seo_title",e.target.value)}/><span className="mt-1 block text-xs text-mist/60">{form.seo_title.length}/70 characters</span></label><label className="text-sm text-mist">SEO description<textarea className={input+" min-h-24"} maxLength={160} value={form.seo_description} onChange={e=>field("seo_description",e.target.value)}/><span className="mt-1 block text-xs text-mist/60">{form.seo_description.length}/160 characters</span></label><UniversalImageUploader label="Social share (OG) image" preset="hero" slot={`page_${form.slug}_og`} value={form.og_image} onChange={v=>field("og_image",v)}/></div></section>
      {error?<p role="alert" className="text-sm text-red-300">{error}</p>:null}{notice?<p role="status" className="text-sm text-emerald-300">{notice}</p>:null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-mist">Drafts stay off the live site. Use clear to wipe hero, intro, SEO, and images for this URL.</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => void clearPageContent()}
            className="rounded-full border border-red-400/45 px-5 py-3 text-xs font-bold uppercase tracking-wider text-red-300 disabled:opacity-50"
          >
            Clear page content
          </button>
          <button disabled={pending} className="liquid-button rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider disabled:opacity-50">{pending?"Saving…":"Save page changes ↗"}</button>
        </div>
      </div>
    </form>
    <AdminFloatingSaveBar dirty={dirty} pending={pending} notice={notice} error={error} previewHref="/" onSave={()=>form&&save({preventDefault:()=>{}} as React.FormEvent)} />
  </div>;
}
