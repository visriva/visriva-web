"use client";

import Link from "next/link";
import { UniversalImageUploader } from "@/components/admin/UniversalImageUploader";
import { AdminRestoreSectionsDrawer } from "@/components/admin/AdminRestoreSectionsDrawer";
import { AdminSectionShell } from "@/components/admin/AdminSectionShell";
import {
  ABOUT_SECTION_LABELS,
  type AboutPageContent,
  type AboutSectionId,
  type AboutTeamMember,
  type AboutWorkLogEntry,
} from "@/lib/about-content-types";
import {
  deleteSection,
  purgeSection,
  moveListItem,
  moveSection,
  restoreSection,
  sortSections,
  toggleSectionVisibility,
} from "@/lib/page-section-layout";
import { AdminGuideCallout } from "@/components/admin/AdminGuideCallout";
import type { SiteGlobals } from "@/lib/site-globals-types";

const field = "field mt-2";

function newId(prefix: string) {
  return `${prefix}-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;
}

function ListMoveButtons({
  canUp,
  canDown,
  onUp,
  onDown,
}: {
  canUp: boolean;
  canDown: boolean;
  onUp: () => void;
  onDown: () => void;
}) {
  return (
    <div className="flex gap-1">
      <button type="button" disabled={!canUp} onClick={onUp} className="rounded border border-gold/25 px-2 py-1 text-[10px] disabled:opacity-30">
        ↑
      </button>
      <button type="button" disabled={!canDown} onClick={onDown} className="rounded border border-gold/25 px-2 py-1 text-[10px] disabled:opacity-30">
        ↓
      </button>
    </div>
  );
}

export function AdminAboutLayout({
  globals,
  onChange,
}: {
  globals: SiteGlobals;
  onChange: (next: SiteGlobals) => void;
}) {
  const about = globals.about_content;
  const ordered = sortSections(globals.about_layout.sections);
  const archived = globals.about_layout.archived.map((s) => ({
    id: s.id,
    label: ABOUT_SECTION_LABELS[s.id as AboutSectionId] ?? s.id,
  }));

  function setLayout(next: SiteGlobals["about_layout"]) {
    onChange({ ...globals, about_layout: next });
  }

  function patchAbout(partial: Partial<AboutPageContent>) {
    onChange({ ...globals, about_content: { ...about, ...partial } });
  }

  function updateTeam(index: number, partial: Partial<AboutTeamMember>) {
    const team = [...about.team];
    team[index] = { ...team[index], ...partial };
    patchAbout({ team });
  }

  function moveTeam(index: number, direction: "up" | "down") {
    const team = moveListItem(about.team, index, direction).map((m, i) => ({ ...m, order: i }));
    patchAbout({ team });
  }

  function addTeamMember() {
    patchAbout({
      team: [
        ...about.team,
        {
          id: newId("member"),
          name: "",
          designation: "",
          bio: "",
          image_url: "",
          image_alt: "",
          is_founder: false,
          order: about.team.length,
        },
      ],
    });
  }

  function removeTeam(index: number) {
    patchAbout({ team: about.team.filter((_, i) => i !== index) });
  }

  function updateWork(index: number, partial: Partial<AboutWorkLogEntry>) {
    const work_log = [...about.work_log];
    work_log[index] = { ...work_log[index], ...partial };
    patchAbout({ work_log });
  }

  function moveWork(index: number, direction: "up" | "down") {
    patchAbout({ work_log: moveListItem(about.work_log, index, direction) });
  }

  function addWorkEntry() {
    const today = new Date().toISOString().slice(0, 10);
    patchAbout({
      work_log: [
        {
          id: newId("work"),
          date_iso: today,
          title: "",
          body: "",
          image_url: "",
          image_alt: "",
        },
        ...about.work_log,
      ],
    });
  }

  function removeWork(index: number) {
    patchAbout({ work_log: about.work_log.filter((_, i) => i !== index) });
  }

  function updatePillar(index: number, key: "title" | "body", value: string) {
    const pillars = about.pillars.map((p, i) => (i === index ? { ...p, [key]: value } : p));
    patchAbout({ pillars });
  }

  function sectionEditor(id: AboutSectionId) {
    switch (id) {
      case "hero":
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-mist md:col-span-2">
              Hero kicker
              <input className={field} value={about.hero_kicker} onChange={(e) => patchAbout({ hero_kicker: e.target.value })} />
            </label>
            <label className="text-sm text-mist md:col-span-2">
              Hero title
              <input className={field} value={about.hero_title} onChange={(e) => patchAbout({ hero_title: e.target.value })} />
            </label>
            <label className="text-sm text-mist md:col-span-2">
              Hero lede
              <textarea className={`${field} min-h-24`} value={about.hero_lede} onChange={(e) => patchAbout({ hero_lede: e.target.value })} />
            </label>
            <div className="md:col-span-2">
              <UniversalImageUploader label="Hero image" preset="hero" slot="about_hero" value={about.hero_image} onChange={(url) => patchAbout({ hero_image: url })} />
            </div>
            <label className="text-sm text-mist md:col-span-2">
              Hero image alt
              <input className={field} value={about.hero_alt} onChange={(e) => patchAbout({ hero_alt: e.target.value })} />
            </label>
          </div>
        );
      case "pillars":
        return (
          <div className="space-y-4">
            <label className="text-sm text-mist">
              Section kicker
              <input className={field} value={about.pillars_kicker} onChange={(e) => patchAbout({ pillars_kicker: e.target.value })} />
            </label>
            {about.pillars.map((pillar, i) => (
              <div key={pillar.title} className="rounded-xl border border-gold/15 p-3">
                <input className={field} value={pillar.title} onChange={(e) => updatePillar(i, "title", e.target.value)} placeholder="Title" />
                <textarea className={`${field} min-h-20`} value={pillar.body} onChange={(e) => updatePillar(i, "body", e.target.value)} placeholder="Body" />
              </div>
            ))}
          </div>
        );
      case "team":
        return (
          <div className="space-y-3">
            <AdminGuideCallout title="Founder spotlight on /about">
              <p>
                Tick <strong>Founder spotlight</strong> on exactly one person for the large founder card. Use ↑ ↓ on each team
                member row to change order. Upload portrait, then save site globals at the bottom of this page.
              </p>
            </AdminGuideCallout>
            <label className="text-sm text-mist">
              Section kicker
              <input className={field} value={about.team_kicker} onChange={(e) => patchAbout({ team_kicker: e.target.value })} />
            </label>
            <label className="text-sm text-mist">
              Section title
              <input className={field} value={about.team_title} onChange={(e) => patchAbout({ team_title: e.target.value })} />
            </label>
            <label className="text-sm text-mist">
              Section intro
              <textarea className={`${field} min-h-20`} value={about.team_intro} onChange={(e) => patchAbout({ team_intro: e.target.value })} />
            </label>
            {about.team.map((member, i) => (
              <div key={member.id} className="space-y-3 rounded-xl border border-gold/15 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">{member.is_founder ? "Founder" : member.name || `Member ${i + 1}`}</p>
                  <ListMoveButtons canUp={i > 0} canDown={i < about.team.length - 1} onUp={() => moveTeam(i, "up")} onDown={() => moveTeam(i, "down")} />
                </div>
                <label className="flex items-center gap-2 text-xs text-mist">
                  <input type="checkbox" checked={Boolean(member.is_founder)} onChange={(e) => updateTeam(i, { is_founder: e.target.checked })} />
                  Founder spotlight (large card)
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="text-sm text-mist">
                    Name
                    <input className={field} value={member.name} onChange={(e) => updateTeam(i, { name: e.target.value })} />
                  </label>
                  <label className="text-sm text-mist">
                    Designation
                    <input className={field} value={member.designation} onChange={(e) => updateTeam(i, { designation: e.target.value })} />
                  </label>
                  <label className="text-sm text-mist md:col-span-2">
                    Bio
                    <textarea className={`${field} min-h-28`} value={member.bio} onChange={(e) => updateTeam(i, { bio: e.target.value })} />
                  </label>
                </div>
                <UniversalImageUploader label="Portrait" preset="square" slot={`about_team_${member.id}`} value={member.image_url} onChange={(url) => updateTeam(i, { image_url: url })} />
                <button type="button" className="text-xs text-red-300 underline" onClick={() => removeTeam(i)}>
                  Remove member
                </button>
              </div>
            ))}
            <button type="button" className="text-xs text-gold underline" onClick={addTeamMember}>
              + Add team member
            </button>
          </div>
        );
      case "work_log":
        return (
          <div className="space-y-3">
            <label className="text-sm text-mist">
              Section kicker
              <input className={field} value={about.work_kicker} onChange={(e) => patchAbout({ work_kicker: e.target.value })} />
            </label>
            <label className="text-sm text-mist">
              Section title
              <input className={field} value={about.work_title} onChange={(e) => patchAbout({ work_title: e.target.value })} />
            </label>
            <label className="text-sm text-mist">
              Section intro
              <textarea className={`${field} min-h-20`} value={about.work_intro} onChange={(e) => patchAbout({ work_intro: e.target.value })} />
            </label>
            <p className="text-xs text-mist/80">Use ↑ ↓ to control display order on /about (top = first).</p>
            {about.work_log.map((entry, i) => (
              <div key={entry.id} className="space-y-3 rounded-xl border border-gold/15 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold">{entry.title || "Log entry"}</p>
                  <ListMoveButtons canUp={i > 0} canDown={i < about.work_log.length - 1} onUp={() => moveWork(i, "up")} onDown={() => moveWork(i, "down")} />
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="text-sm text-mist">
                    Date
                    <input className={field} type="date" value={entry.date_iso} onChange={(e) => updateWork(i, { date_iso: e.target.value })} />
                  </label>
                  <label className="text-sm text-mist md:col-span-2">
                    Title
                    <input className={field} value={entry.title} onChange={(e) => updateWork(i, { title: e.target.value })} />
                  </label>
                  <label className="text-sm text-mist md:col-span-2">
                    Update
                    <textarea className={`${field} min-h-24`} value={entry.body} onChange={(e) => updateWork(i, { body: e.target.value })} />
                  </label>
                </div>
                <UniversalImageUploader label="Photo (optional)" preset="story" slot={`about_work_${entry.id}`} value={entry.image_url} onChange={(url) => updateWork(i, { image_url: url })} />
                <button type="button" className="text-xs text-red-300 underline" onClick={() => removeWork(i)}>
                  Remove entry
                </button>
              </div>
            ))}
            <button type="button" className="text-xs text-gold underline" onClick={addWorkEntry}>
              + Add today&apos;s update
            </button>
          </div>
        );
      case "media_studio":
        return (
          <div className="space-y-3 text-sm text-mist">
            <p>Instagram, reels, uploaded videos, written testimonials, and embed blocks are managed in the dedicated module.</p>
            <Link href="/admin/about" className="inline-flex min-h-11 items-center rounded-full border-2 border-[#C9A227] bg-[#F4F0DF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#6d5710]">
              Open About page (media tab)
            </Link>
          </div>
        );
      case "cta":
        return <p className="text-sm text-mist">Closing call-to-action copy is fixed on the live page. Hide or move this section with the controls above.</p>;
      default:
        return null;
    }
  }

  return (
    <div id="admin-about-sections" className="mt-10 scroll-mt-28 space-y-4 rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7">
      <div>
        <p className="section-kicker">About page · Section order</p>
        <p className="mt-2 text-sm text-mist">
          Reorder sections with ↑ ↓ on each block. Homepage sections are in <strong className="text-champagne">Homepage section order</strong> above. Save
          footer & stats to publish.
        </p>
      </div>
      {ordered.map((slot, index) => {
        const id = slot.id as AboutSectionId;
        const shell = (
          <AdminSectionShell
            key={id}
            title={ABOUT_SECTION_LABELS[id] ?? id}
            visible={slot.visible}
            canMoveUp={index > 0}
            canMoveDown={index < ordered.length - 1}
            onToggleVisible={() => setLayout(toggleSectionVisibility(globals.about_layout, id))}
            onMoveUp={() => setLayout(moveSection(globals.about_layout, id, "up"))}
            onMoveDown={() => setLayout(moveSection(globals.about_layout, id, "down"))}
            onDelete={() => setLayout(deleteSection(globals.about_layout, id))}
          >
            <div className="p-4 sm:p-5">{sectionEditor(id)}</div>
          </AdminSectionShell>
        );
        if (id === "team") {
          return (
            <div key={id} id="admin-about-team" className="scroll-mt-28">
              {shell}
            </div>
          );
        }
        return shell;
      })}
      <AdminRestoreSectionsDrawer
        archived={archived}
        onRestore={(id) => setLayout(restoreSection(globals.about_layout, id))}
        onPurge={(id) => setLayout(purgeSection(globals.about_layout, id))}
      />
    </div>
  );
}