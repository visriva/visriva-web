export function releaseVisrivaHomeChrome() {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  html.classList.add("visriva-page-ready");
  html.classList.remove("visriva-chrome-deferred", "visriva-intro-pending");
}

export function resetVisrivaHomeChromeClasses() {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  html.classList.remove(
    "visriva-home",
    "visriva-chrome-deferred",
    "visriva-intro-pending",
    "visriva-page-ready",
  );
}

export function beginVisrivaHomeIntro() {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  html.classList.add("visriva-home", "visriva-intro-pending");
  html.classList.remove("visriva-page-ready", "visriva-chrome-deferred");
}