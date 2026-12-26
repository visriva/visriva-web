/** Shared Framer-style spring physics for Visriva motion UI. */
export const VISRIVA_SPRING = { type: "spring" as const, stiffness: 380, damping: 28 };

/** BouncyNavPill — Ys1t4g elastic glide */
export const BOUNCY_PILL_SPRING = { type: "spring" as const, stiffness: 460, damping: 24, mass: 0.8 };

/** Station catalog category filter — showcase elastic glide */
export const STATION_FILTER_SPRING = { type: "spring" as const, stiffness: 480, damping: 25, mass: 0.85 };

export const STATION_STAGGER = { staggerChildren: 0.08, delayChildren: 0.04 };

/** Dynamic Island / mobile drawer expansion */
export const ISLAND_SPRING = { type: "spring" as const, stiffness: 400, damping: 30 };

export const NAVBAR_GLASS_IDLE =
  "backdrop-blur-xl backdrop-saturate-150 bg-[#07261C]/80 border border-[#C9A227]/30";

export const NAVBAR_GLASS_SCROLLED =
  "backdrop-blur-xl backdrop-saturate-150 bg-[#041812]/88 border border-[#C9A227]/40 shadow-[0_8px_24px_rgba(0,0,0,0.22)]";

export const liquidGlassShell =
  "backdrop-blur-2xl backdrop-saturate-150 border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.25)]";

export const liquidGlassShellScrolled =
  "backdrop-blur-2xl backdrop-saturate-150 bg-[#041812]/80 border-[#C9A227]/40 shadow-[0_12px_40px_rgba(0,0,0,0.35)]";

/** Mobile nav drawer — liquid glass (content behind should read through). */
export const MOBILE_DRAWER_GLASS =
  "backdrop-blur-2xl backdrop-saturate-[180%] bg-[#041A13]/38 border border-[#C9A227]/32 shadow-[0_24px_70px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.28)]";