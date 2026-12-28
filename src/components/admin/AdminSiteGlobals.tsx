"use client";

import { useMemo, useRef, useState } from "react";
import { AdminFloatingSaveBar } from "@/components/admin/AdminFloatingSaveBar";
import { AdminHomeLayout } from "@/components/admin/AdminHomeLayout";
import { AdminSiteTheme } from "@/components/admin/AdminSiteTheme";
import { clearAdminDraft, stashAdminDraft } from "@/lib/admin-draft-storage";
import type { SiteGlobals, SiteStat } from "@/lib/site-globals-types";

const input = "field mt-2";

export function AdminSiteGlobals({ initial }: { initial: SiteGlobals }) {
  const [globals, setGlobals] = useState(initial);
  const baseline = useRef(JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(globals) !== baseline.current, [globals]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  function patch<K extends keyof SiteGlobals>(key: K, value: SiteGlobals[K]) {
    setGlobals((g) => ({ ...g, [key]: value }));
  }

  function patchStat(index: number, field: keyof SiteStat, value: string | number) {
    setGlobals((g) => {
      const stats = [...g.stats];
      stats[index] = { ...stats[index], [field]: value };
      return { ...g, stats };
    });
  }

  function removeStat(index: number) {
    setGlobals((g) => ({ ...g, stats: g.stats.filter((_, i) => i !== index) }));
  }

  function addStat() {
    setGlobals((g) => ({ ...g, stats: [...g.stats, { label: "New stat", value: 0, suffix: "" }] }));
  }

  async function save() {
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
      setError(typeof body.error === "string" ? `${body.error} (draft kept locally.)` : "Could not save globals.");
      return;
    }
    if (body.globals) {
      const saved = body.globals as SiteGlobals;
      setGlobals(saved);
      baseline.current = JSON.stringify(saved);
      clearAdminDraft("site_globals");
    }
    setNotice("Website globals saved — home, footer, about, and rate card updated on the live site.");
  }

  return (
    <>
    <AdminHomeLayout globals={globals} onChange={setGlobals} />
    <AdminSiteTheme theme={globals.site_theme} onChange={(site_theme) => setGlobals((g) => ({ ...g, site_theme }))} />
    <p className="mt-8 rounded-2xl border-2 border-[#C9A227]/40 bg-[#F4F0DF] px-4 py-3 text-sm text-[#4d6358]">
      About page (team, founder, Instagram, video) moved to{" "}
      <a href="/admin/about" className="font-semibold text-[#0B5A3D] underline">
        Admin → About page
      </a>
      . Home reload splash is in{" "}
      <a href="/admin/home-intro" className="font-semibold text-[#0B5A3D] underline">
        Home reload intro
      </a>
      .
    </p>
    <form
      id="admin-site-footer"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="mt-10 scroll-mt-28 space-y-6 rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7"
    >
      <p className="section-kicker">Site-wide · Footer & social proof</p>
      <p className="text-sm text-mist">Edits every footer block and homepage stat counter labels/values (when wired on the homepage).</p>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm text-mist md:col-span-2">
          Footer brand blurb
          <textarea className={`${input} min-h-24`} value={globals.footer_blurb} onChange={(e) => patch("footer_blurb", e.target.value)} />
        </label>
        <label className="text-sm text-mist">
          Tagline
          <input className={input} value={globals.footer_tagline} onChange={(e) => patch("footer_tagline", e.target.value)} />
        </label>
        <label className="text-sm text-mist">
          Location badge
          <input className={input} value={globals.footer_badge} onChange={(e) => patch("footer_badge", e.target.value)} />
        </label>
        <label className="text-sm text-mist md:col-span-2">
          Studio location
          <input className={input} value={globals.footer_location} onChange={(e) => patch("footer_location", e.target.value)} />
        </label>
        <label className="text-sm text-mist md:col-span-2">
          GST / billing note
          <textarea className={`${input} min-h-20`} value={globals.footer_gst_note} onChange={(e) => patch("footer_gst_note", e.target.value)} />
        </label>
        <label className="text-sm text-mist">
          Instagram handle
          <input className={input} placeholder="@visriva.co" value={globals.instagram_handle} onChange={(e) => patch("instagram_handle", e.target.value)} />
        </label>
        <label className="text-sm text-mist">
          Instagram URL
          <input className={input} value={globals.instagram_url} onChange={(e) => patch("instagram_url", e.target.value)} />
        </label>
        <label className="text-sm text-mist">
          LinkedIn URL
          <input className={input} value={globals.linkedin_url} onChange={(e) => patch("linkedin_url", e.target.value)} />
        </label>
        <label className="text-sm text-mist">
          Public email
          <input className={input} value={globals.email} onChange={(e) => patch("email", e.target.value)} />
        </label>
        <label className="text-sm text-mist md:col-span-2">
          Copyright line
          <input className={input} value={globals.footer_copyright} onChange={(e) => patch("footer_copyright", e.target.value)} />
        </label>
        <label className="text-sm text-mist md:col-span-2">
          Footer closing line
          <input className={input} value={globals.footer_rights_line} onChange={(e) => patch("footer_rights_line", e.target.value)} />
        </label>
      </div>

      <div className="space-y-3">
        <p className="font-royal text-[10px] uppercase tracking-wider text-gold">Stat counters</p>
        {globals.stats.map((stat, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-gold/15 p-3 md:grid-cols-[1fr_1fr_1fr_auto]">
            <input className="field" placeholder="Label" value={stat.label} onChange={(e) => patchStat(i, "label", e.target.value)} />
            <input className="field" type="number" placeholder="Value" value={stat.value} onChange={(e) => patchStat(i, "value", Number(e.target.value) || 0)} />
            <input className="field" placeholder="Suffix" value={stat.suffix} onChange={(e) => patchStat(i, "suffix", e.target.value)} />
            <button type="button" onClick={() => removeStat(i)} className="rounded-full border border-red-400/40 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-red-300">
              Delete
            </button>
          </div>
        ))}
        <button type="button" onClick={addStat} className="rounded-full border border-gold/30 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-gold">
          Add stat
        </button>
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-300">{notice}</p> : null}
      <button type="submit" disabled={pending} className="liquid-button rounded-full px-7 py-3 text-xs font-bold uppercase tracking-wider disabled:opacity-50">
        {pending ? "Saving…" : "Save all site globals"}
      </button>
    </form>
      <AdminFloatingSaveBar dirty={dirty} pending={pending} notice={notice} error={error} previewHref="/" onSave={() => void save()} />
    </>
  );
}