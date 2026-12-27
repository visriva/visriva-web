export type HomeIntroConfig = {
  enabled: boolean;
  kicker: string;
  line: string;
  skip_label: string;
  /** Shown on each homepage reload before main content (ms). */
  duration_ms: number;
};

export const DEFAULT_HOME_INTRO: HomeIntroConfig = {
  enabled: true,
  kicker: "Visriva",
  line: "moment memorable.",
  skip_label: "Skip",
  duration_ms: 1400,
};

export function mergeHomeIntro(partial: unknown): HomeIntroConfig {
  const d = DEFAULT_HOME_INTRO;
  if (!partial || typeof partial !== "object") return { ...d };
  const p = partial as Partial<HomeIntroConfig>;
  const duration = Number(p.duration_ms);
  const safeDuration = Number.isFinite(duration) ? Math.min(8000, Math.max(400, Math.round(duration))) : d.duration_ms;
  return {
    enabled: p.enabled !== false,
    kicker: typeof p.kicker === "string" && p.kicker.trim() ? p.kicker.trim().slice(0, 80) : d.kicker,
    line: typeof p.line === "string" && p.line.trim() ? p.line.trim().slice(0, 160) : d.line,
    skip_label: typeof p.skip_label === "string" && p.skip_label.trim() ? p.skip_label.trim().slice(0, 40) : d.skip_label,
    duration_ms: safeDuration,
  };
}