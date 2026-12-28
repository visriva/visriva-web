"use client";

import Link from "next/link";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { HOME_SECTION_LABELS, type HomeSectionId } from "@/lib/site-globals-types";
import { AdminHomeSectionEditor } from "@/components/admin/AdminHomeSectionEditor";
import { AdminRestoreSectionsDrawer } from "@/components/admin/AdminRestoreSectionsDrawer";
import { AdminSectionShell } from "@/components/admin/AdminSectionShell";
import { AdminGuideCallout } from "@/components/admin/AdminGuideCallout";
import { deleteSection, moveSection, purgeSection, restoreSection, sortSections, toggleSectionVisibility } from "@/lib/page-section-layout";

export function AdminHomeLayout({
  globals,
  onChange,
}: {
  globals: SiteGlobals;
  onChange: (next: SiteGlobals) => void;
}) {
  const ordered = sortSections(globals.home_layout.sections);
  const archived = globals.home_layout.archived.map((s) => ({
    id: s.id,
    label: HOME_SECTION_LABELS[s.id as HomeSectionId] ?? s.id,
  }));

  function setLayout(next: SiteGlobals["home_layout"]) {
    onChange({ ...globals, home_layout: next });
  }

  return (
    <div id="admin-home-sections" className="mt-10 scroll-mt-28 space-y-4 rounded-2xl border-2 border-[#C9A227]/50 bg-[#F8F7EF] p-5 sm:p-7">
      <AdminGuideCallout title="Move homepage sections">
        <p>
          Each grey bar is one block on the public homepage (hero, experiences, reviews…). Use <strong>↑ ↓</strong> on the
          right of the bar — not inside the text fields. When finished, scroll down and press <strong>Save site globals</strong>.
        </p>
      </AdminGuideCallout>
      <p className="section-kicker">Homepage section order</p>
      <p className="text-sm text-mist">
        Use ↑ ↓ on each block to reorder homepage sections. Hide, delete, or restore from the drawer. Then{" "}
        <strong className="text-champagne">Save all site globals</strong> below — or use{" "}
        <Link href="/?edit=1" target="_blank" className="font-semibold text-[#0B5A3D] underline">
          live homepage editor
        </Link>{" "}
        (drag dock on the right, then Publish live).
      </p>
      {ordered.map((slot, index) => {
        const id = slot.id as HomeSectionId;
        return (
          <AdminSectionShell
            key={id}
            title={HOME_SECTION_LABELS[id] ?? id}
            visible={slot.visible}
            canMoveUp={index > 0}
            canMoveDown={index < ordered.length - 1}
            onToggleVisible={() => setLayout(toggleSectionVisibility(globals.home_layout, id))}
            onMoveUp={() => setLayout(moveSection(globals.home_layout, id, "up"))}
            onMoveDown={() => setLayout(moveSection(globals.home_layout, id, "down"))}
            onDelete={() => setLayout(deleteSection(globals.home_layout, id))}
          >
            <AdminHomeSectionEditor
              sectionId={id}
              content={globals.home_content}
              onChange={(home_content) => onChange({ ...globals, home_content })}
            />
          </AdminSectionShell>
        );
      })}
      <AdminRestoreSectionsDrawer
        archived={archived}
        onRestore={(id) => setLayout(restoreSection(globals.home_layout, id))}
        onPurge={(id) => setLayout(purgeSection(globals.home_layout, id))}
      />
    </div>
  );
}