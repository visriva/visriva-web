"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ExternalLink, Share2 } from "lucide-react";
import { AdminAboutLayout } from "@/components/admin/AdminAboutLayout";
import { AdminAboutStudio } from "@/components/admin/AdminAboutStudio";
import { AdminFloatingSaveBar } from "@/components/admin/AdminFloatingSaveBar";
import { AdminGuideCallout } from "@/components/admin/AdminGuideCallout";
import { clearAdminDraft, stashAdminDraft } from "@/lib/admin-draft-storage";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { adminSageHero, adminSageKicker, adminSageTitle } from "@/lib/admin-editorial-ui";

const SECTIONS = [
  { id: "page", label: "Story, team & founder" },
  { id: "media", label: "Instagram, video & embeds" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

export function AdminAboutHub({ initial }: { initial: SiteGlobals }) {
  const [globals, setGlobals] = useState(initial);
  const [section, setSection] = useState<SectionId>("page");
  const baseline = useRef(JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(globals) !== baseline.current, [globals]);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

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
    setNotice("About page saved — preview /about.");
  }

  return (
    <div className="space-y-8 pb-24">
      <div className={adminSageHero}>
        <p className={adminSageKicker}>Public /about</p>
        <h1 className={`mt-2 flex items-center gap-3 text-4xl sm:text-5xl ${adminSageTitle}`}>
          <Share2 className="h-9 w-9 text-[#6d5710]" aria-hidden />
          About page
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#4d6358]">
          All About content lives here — not in Website CMS. Team, founder, section order, Instagram, reels, videos, and
          embeds.
        </p>
        <Link
          href="/about"
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
        >
          Preview /about
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>

      <AdminGuideCallout title="Two areas">
        <p>
          <strong>Story & team</strong> — hero, pillars, founder checkbox, work log, section ↑ ↓.{" "}
          <strong>Instagram & media</strong> — social links, reels, uploads, written quotes, iframe blocks.
        </p>
      </AdminGuideCallout>

      <div className="grid gap-8 xl:grid-cols-[minmax(220px,260px)_minmax(0,1fr)]">
        <nav className="h-fit rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-3 shadow-[4px_4px_0_0_#203F30]">
          <p className="px-2 font-royal text-[0.58rem] uppercase tracking-[0.2em] text-[#6d5710]">Sections</p>
          <ul className="mt-2 grid gap-1">
            {SECTIONS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full rounded-xl px-3 py-3 text-left text-[11px] font-bold uppercase tracking-wide transition ${
                    section === item.id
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

        <div className="min-w-0">
          {section === "page" ? <AdminAboutLayout globals={globals} onChange={setGlobals} /> : null}
          {section === "media" ? (
            <AdminAboutStudio embedded initial={initial} globals={globals} onGlobalsChange={setGlobals} />
          ) : null}
        </div>
      </div>

      <AdminFloatingSaveBar dirty={dirty} pending={pending} notice={notice} error={error} previewHref="/about" onSave={() => void save()} />
    </div>
  );
}