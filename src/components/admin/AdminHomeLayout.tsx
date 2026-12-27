"use client";

import type { SiteGlobals } from "@/lib/site-globals-types";
import { HOME_SECTION_LABELS, type HomeSectionId } from "@/lib/site-globals-types";
import { AdminHomeSectionEditor } from "@/components/admin/AdminHomeSectionEditor";
import { AdminRestoreSectionsDrawer } from "@/components/admin/AdminRestoreSectionsDrawer";
import { AdminSectionShell } from "@/components/admin/AdminSectionShell";
import { deleteSection, moveSection, restoreSection, sortSections, toggleSectionVisibility } from "@/lib/page-section-layout";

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
    <div className="mt-10 space-y-4 rounded-2xl border border-gold/20 bg-[#F8F7EF] p-5 sm:p-7">
      <p className="section-kicker">Homepage section order</p>
      <p className="text-sm text-mist">Use ↑ ↓ on each block to reorder homepage sections. Hide, delete, or restore from the drawer. Save footer & stats below to publish.</p>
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
      <AdminRestoreSectionsDrawer archived={archived} onRestore={(id) => setLayout(restoreSection(globals.home_layout, id))} />
    </div>
  );
}