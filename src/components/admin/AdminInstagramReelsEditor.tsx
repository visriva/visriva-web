"use client";

import { moveListItem } from "@/lib/page-section-layout";
import type { HomeReelItem, HomeTestimonials } from "@/lib/home-content-types";
import { AdminListItemToolbar } from "@/components/admin/AdminListItemToolbar";

const input = "field mt-2";

export function AdminInstagramReelsEditor({
  value,
  onChange,
  hint = "Paste reel URLs or Instagram embed HTML (Share → Embed).",
}: {
  value: HomeTestimonials;
  onChange: (v: HomeTestimonials) => void;
  hint?: string;
}) {
  const reels = value.reels;

  const updateReel = (index: number, patch: Partial<HomeReelItem>) => {
    const next = [...reels];
    next[index] = { ...next[index], ...patch };
    onChange({ ...value, reels: next });
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <label className="text-sm text-mist">
        Section kicker
        <input className={input} value={value.kicker} onChange={(e) => onChange({ ...value, kicker: e.target.value })} />
      </label>
      <label className="text-sm text-mist">
        Title
        <input className={input} value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} />
      </label>
      <label className="text-sm text-mist">
        Title accent
        <input className={input} value={value.title_accent} onChange={(e) => onChange({ ...value, title_accent: e.target.value })} />
      </label>
      <label className="text-sm text-mist">
        Marquee speed (seconds)
        <input
          type="number"
          className={input}
          min={12}
          max={120}
          value={value.autoplay_speed_sec}
          onChange={(e) => onChange({ ...value, autoplay_speed_sec: Number(e.target.value) || 40 })}
        />
      </label>
      <label className="text-sm text-mist md:col-span-2">
        Intro beside reels
        <textarea className={`${input} min-h-20`} value={value.sidebar} onChange={(e) => onChange({ ...value, sidebar: e.target.value })} />
      </label>
      <label className="text-sm text-mist md:col-span-2">
        Instagram profile URL (CTA button)
        <input
          className={input}
          value={value.instagram_profile_url}
          onChange={(e) => onChange({ ...value, instagram_profile_url: e.target.value })}
          placeholder="https://www.instagram.com/visriva.co/"
        />
      </label>
      <div className="md:col-span-2 rounded-xl border-2 border-[#C9A227]/40 bg-[#F4F0DF] p-4 text-xs leading-6 text-[#4d6358]">
        <p className="font-royal text-[10px] uppercase tracking-wider text-[#6d5710]">Instagram reels</p>
        <p className="mt-2">{hint}</p>
      </div>
      <ul className="md:col-span-2 space-y-3">
        {reels.map((reel, i) => (
          <li key={reel.id} className="flex gap-2 rounded-xl border border-gold/15 p-3">
            <AdminListItemToolbar
              index={i}
              total={reels.length}
              onMoveUp={() => onChange({ ...value, reels: moveListItem(reels, i, "up") })}
              onMoveDown={() => onChange({ ...value, reels: moveListItem(reels, i, "down") })}
              onRemove={() => onChange({ ...value, reels: reels.filter((_, idx) => idx !== i) })}
            />
            <div className="grid flex-1 gap-2">
              <input className="field" placeholder="Internal title (optional)" value={reel.title} onChange={(e) => updateReel(i, { title: e.target.value })} />
              <input className="field" placeholder="Instagram reel URL" value={reel.instagram_url} onChange={(e) => updateReel(i, { instagram_url: e.target.value })} />
              <input className="field" placeholder="Caption under card (optional)" value={reel.caption} onChange={(e) => updateReel(i, { caption: e.target.value })} />
              <textarea
                className="field min-h-28 font-mono text-[11px]"
                placeholder="Embed HTML (optional)"
                value={reel.embed_html}
                onChange={(e) => updateReel(i, { embed_html: e.target.value })}
              />
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="md:col-span-2 text-xs text-gold-2 underline"
        onClick={() =>
          onChange({
            ...value,
            reels: [
              ...reels,
              { id: `reel-${Date.now()}`, title: "", instagram_url: "", embed_html: "", caption: "" },
            ],
          })
        }
      >
        + Add Instagram reel
      </button>
    </div>
  );
}