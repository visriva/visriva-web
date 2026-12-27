"use client";

import { ChevronDown, ChevronUp, Trash2 } from "lucide-react";

export function AdminListItemToolbar({
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
  layout = "column",
}: {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  layout?: "column" | "row";
}) {
  const btn =
    "grid h-8 w-8 place-items-center rounded-lg border-2 border-[#203F30]/35 bg-[#F8F7EF] text-[#203F30] transition hover:bg-[#DCE8DF] disabled:cursor-not-allowed disabled:opacity-30";

  if (layout === "row") {
    return (
      <div className="flex shrink-0 items-center gap-1">
        <button type="button" disabled={index === 0} onClick={onMoveUp} className={btn} aria-label="Move up">
          <ChevronUp className="h-4 w-4" aria-hidden />
        </button>
        <button type="button" disabled={index >= total - 1} onClick={onMoveDown} className={btn} aria-label="Move down">
          <ChevronDown className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onRemove}
          className={`${btn} text-[#9a3412] hover:bg-[#fef2f2]`}
          aria-label="Remove"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      </div>
    );
  }

  return (
    <div className="flex shrink-0 flex-col gap-1">
      <button type="button" disabled={index === 0} onClick={onMoveUp} className={btn} aria-label="Move up">
        <ChevronUp className="h-3.5 w-3.5" aria-hidden />
      </button>
      <button type="button" disabled={index >= total - 1} onClick={onMoveDown} className={btn} aria-label="Move down">
        <ChevronDown className="h-3.5 w-3.5" aria-hidden />
      </button>
      <button type="button" onClick={onRemove} className={`${btn} text-[#9a3412] hover:bg-[#fef2f2]`} aria-label="Remove">
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}