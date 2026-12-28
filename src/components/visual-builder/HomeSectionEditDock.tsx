"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Trash2 } from "lucide-react";
import Link from "next/link";
import { HOME_SECTION_LABELS, type HomeSectionId } from "@/lib/site-globals-types";
import { sortSections } from "@/lib/page-section-layout";
import { useVisualBuilder } from "@/components/visual-builder/VisualBuilderProvider";

export function HomeSectionEditDock() {
  const vb = useVisualBuilder();
  if (!vb.isEditMode || vb.pageKey !== "home" || !vb.state.home_layout) return null;

  const ordered = sortSections(vb.state.home_layout.sections);

  return (
    <aside className="fixed bottom-4 right-4 z-[10001] flex max-h-[min(70svh,520px)] w-[min(100vw-2rem,320px)] flex-col overflow-hidden rounded-2xl border border-[#C9A227]/55 bg-[#04150F]/97 shadow-2xl backdrop-blur-xl">
      <div className="border-b border-[#C9A227]/35 px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#E5C158]">Homepage sections</p>
        <p className="mt-1 text-[11px] leading-5 text-[#B9C4B3]">
          Reorder, hide, or delete. Press <strong className="text-[#E6DEC8]">Publish live</strong> in the top bar to save.
        </p>
        <Link href="/admin/website#admin-home-sections" className="mt-2 inline-block text-[10px] font-semibold text-[#2EE6D6] underline">
          Full section editor in admin →
        </Link>
      </div>
      <ul className="flex-1 overflow-y-auto p-2">
        {ordered.map((slot, index) => {
          const id = slot.id as HomeSectionId;
          const label = HOME_SECTION_LABELS[id] ?? id;
          return (
            <li key={id} className="mb-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-2">
              <button
                type="button"
                className="w-full text-left text-xs font-semibold text-[#E6DEC8]"
                onClick={() => document.getElementById(`home-section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
              >
                {label}
                {!slot.visible ? <span className="ml-1 text-[10px] text-mist">(hidden)</span> : null}
              </button>
              <div className="mt-2 flex flex-wrap gap-1">
                <DockBtn label={slot.visible ? "Hide" : "Show"} onClick={() => vb.toggleSection(id)}>
                  {slot.visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </DockBtn>
                <DockBtn label="Move up" disabled={index === 0} onClick={() => vb.moveSectionUp(id)}>
                  <ArrowUp className="h-3.5 w-3.5" />
                </DockBtn>
                <DockBtn label="Move down" disabled={index === ordered.length - 1} onClick={() => vb.moveSectionDown(id)}>
                  <ArrowDown className="h-3.5 w-3.5" />
                </DockBtn>
                <DockBtn label="Delete" onClick={() => vb.deleteSectionById(id)}>
                  <Trash2 className="h-3.5 w-3.5 text-red-300" />
                </DockBtn>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

function DockBtn({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#C9A227]/30 text-[#E6DEC8] hover:bg-white/10 disabled:opacity-30"
    >
      {children}
    </button>
  );
}