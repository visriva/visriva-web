"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ExternalLink, Sparkles } from "lucide-react";
import { AdminFloatingSaveBar } from "@/components/admin/AdminFloatingSaveBar";
import { AdminGuideCallout } from "@/components/admin/AdminGuideCallout";
import { clearAdminDraft, stashAdminDraft } from "@/lib/admin-draft-storage";
import type { HomeIntroConfig } from "@/lib/home-intro-types";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { adminSageHero, adminSageKicker, adminSagePanelFlat, adminSageTitle } from "@/lib/admin-editorial-ui";

const input = "field mt-2";

export function AdminHomeIntro({ initial }: { initial: SiteGlobals }) {
  const [globals, setGlobals] = useState(initial);
  const baseline = useRef(JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(globals) !== baseline.current, [globals]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const intro = globals.home_intro;

  function patchIntro(patch: Partial<HomeIntroConfig>) {
    setGlobals((g) => ({ ...g, home_intro: { ...g.home_intro, ...patch } }));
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
      setError(typeof body.error === "string" ? `${body.error} (draft kept locally.)` : "Could not save.");
      return;
    }
    if (body.globals) {
      const saved = body.globals as SiteGlobals;
      setGlobals(saved);
      baseline.current = JSON.stringify(saved);
      clearAdminDraft("site_globals");
    }
    setNotice("Home reload intro saved — open / and hard-refresh to preview.");
  }

  return (
    <div className="space-y-8 pb-24">
      <div className={adminSageHero}>
        <p className={adminSageKicker}>Homepage</p>
        <h1 className={`mt-2 flex items-center gap-3 text-4xl sm:text-5xl ${adminSageTitle}`}>
          <Sparkles className="h-9 w-9 text-[#6d5710]" aria-hidden />
          Reload intro splash
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#4d6358]">
          Sage full-screen card on every <strong className="text-[#203F30]">/</strong> reload (logo, kicker, line, Skip).
          Turn off to go straight to the homepage.
        </p>
        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
        >
          Preview homepage
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <AdminGuideCallout title="What visitors see">
        <p>
          Appears before the navbar on each reload. Edit text below, adjust duration (400–8000 ms), or disable the intro
          entirely. Logo stays <code className="text-[#203F30]">/brand/visriva-logo.png</code> for now.
        </p>
      </AdminGuideCallout>

      <div className={`${adminSagePanelFlat} grid gap-5 p-5 shadow-[6px_6px_0_0_#203F30] sm:p-7 md:grid-cols-2`}>
        <label className="flex items-center gap-3 text-sm text-mist md:col-span-2">
          <input type="checkbox" checked={intro.enabled} onChange={(e) => patchIntro({ enabled: e.target.checked })} />
          Show intro on every homepage reload
        </label>
        <label className="text-sm text-mist">
          Kicker (small caps)
          <input className={input} value={intro.kicker} onChange={(e) => patchIntro({ kicker: e.target.value })} />
        </label>
        <label className="text-sm text-mist">
          Main line (italic display)
          <input className={input} value={intro.line} onChange={(e) => patchIntro({ line: e.target.value })} />
        </label>
        <label className="text-sm text-mist">
          Skip button label
          <input className={input} value={intro.skip_label} onChange={(e) => patchIntro({ skip_label: e.target.value })} />
        </label>
        <label className="text-sm text-mist">
          Auto-dismiss (milliseconds)
          <input
            type="number"
            min={400}
            max={8000}
            step={100}
            className={input}
            value={intro.duration_ms}
            onChange={(e) => patchIntro({ duration_ms: Number(e.target.value) || 1400 })}
          />
        </label>
        <div className="md:col-span-2 rounded-2xl border-2 border-[#203F30]/20 bg-[linear-gradient(180deg,#DCE8DF_0%,#E4EFE7_100%)] p-10 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/visriva-logo.png" alt="" className="mx-auto h-20 w-20 object-contain" />
          <p className="mt-5 font-royal text-xs uppercase tracking-[0.36em] text-[#6d5710]">{intro.kicker || "…"}</p>
          <p className="mt-3 font-display text-3xl italic text-[#203F30]">{intro.line || "…"}</p>
        </div>
      </div>

      <AdminFloatingSaveBar dirty={dirty} pending={pending} notice={notice} error={error} previewHref="/" onSave={() => void save()} />
    </div>
  );
}