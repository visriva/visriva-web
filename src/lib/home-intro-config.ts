import type { HomeIntroConfig } from "@/lib/home-intro-types";

/** Shared by client intro + static shell (server props). */
export type HomeIntroView = Pick<HomeIntroConfig, "enabled" | "kicker" | "line" | "skip_label" | "duration_ms">;