/** Short press tick — mobile coarse pointer only; never throws. */
export function liquidButtonHapticPress(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      navigator.vibrate(12);
    }
  } catch {
    /* ignore */
  }
}

/** Success pattern after form submit — optional, coarse pointer only. */
export function liquidButtonHapticSuccess(): void {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator && window.matchMedia("(pointer: coarse)").matches) {
      navigator.vibrate([10, 40, 15]);
    }
  } catch {
    /* ignore */
  }
}