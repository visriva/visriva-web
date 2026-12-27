/** Shared neo-brutalist frame tokens (Visriva sage/cream/gold). */
export const editorialFrame =
  "rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_8px_0_0_#203F30]";
export const editorialFrameSm =
  "rounded-xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[4px_4px_0_0_#203F30]";
export const editorialBadge =
  "rounded-sm border-2 border-[#203F30] bg-[#F8F7EF] text-[#203F30]";
/** Reserve space so offset shadows are not clipped by scroll parents. */
export const editorialShadowGutter = "pb-2.5 pr-2.5 sm:pb-3 sm:pr-3";
/** Horizontal rail: room for brutalist shadow + no vertical clip of card copy. */
/** Horizontal rail — avoid touch-pan-x so vertical page scroll is not blocked on mobile. */
export const editorialScrollRail =
  "flex gap-5 overflow-x-auto overflow-y-visible overscroll-x-contain scroll-smooth pb-3 pr-3 scrollbar-none";