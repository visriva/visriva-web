/** Ref-counted body scroll lock — prevents stuck overflow after menus/modals close. */
let lockCount = 0;
let savedOverflow = "";

export function acquireBodyScrollLock(): () => void {
  if (typeof document === "undefined") return () => undefined;
  if (lockCount === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.scrollLock = "1";
  }
  lockCount += 1;
  return () => {
    if (typeof document === "undefined") return;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      document.body.style.overflow = savedOverflow;
      delete document.body.dataset.scrollLock;
    }
  };
}

export function releaseAllBodyScrollLocks() {
  if (typeof document === "undefined") return;
  lockCount = 0;
  document.body.style.overflow = "";
  delete document.body.dataset.scrollLock;
}