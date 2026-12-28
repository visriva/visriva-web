"use client";

import type { ReactNode } from "react";
import { sortSections, type PageLayoutState } from "@/lib/page-section-layout";
import { HOME_SECTION_IDS, type HomeSectionId } from "@/lib/site-globals-types";
import { useVisualBuilderOptional } from "@/components/visual-builder/VisualBuilderProvider";

export function HomeOrderedSections({
  layout,
  sections,
}: {
  layout: PageLayoutState;
  sections: Partial<Record<HomeSectionId, ReactNode>>;
}) {
  const vb = useVisualBuilderOptional();
  const inLiveHomeEdit = Boolean(vb?.isEditMode && vb.pageKey === "home");
  const effectiveLayout =
    inLiveHomeEdit && vb?.state.home_layout ? vb.state.home_layout : layout;

  const ordered = sortSections(effectiveLayout.sections).filter((s) =>
    HOME_SECTION_IDS.includes(s.id as HomeSectionId),
  );

  const ids = inLiveHomeEdit ? ordered.map((s) => s.id) : ordered.filter((s) => s.visible).map((s) => s.id);

  return (
    <>
      {ids.map((id) => {
        const node = sections[id as HomeSectionId];
        if (!node) return null;
        const hidden = inLiveHomeEdit && effectiveLayout.sections.find((s) => s.id === id)?.visible === false;
        return (
          <div key={id} id={`home-section-${id}`} className={hidden ? "opacity-40" : undefined}>
            {node}
          </div>
        );
      })}
    </>
  );
}