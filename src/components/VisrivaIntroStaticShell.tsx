import type { HomeIntroView } from "@/lib/home-intro-config";
import { DEFAULT_HOME_INTRO } from "@/lib/home-intro-types";

/** Instant intro paint before React hydrates (shown via html.visriva-intro-pending CSS). */
export function VisrivaIntroStaticShell({ config }: { config?: HomeIntroView }) {
  const intro = config ?? DEFAULT_HOME_INTRO;
  if (!intro.enabled) return null;

  return (
    <div
      id="visriva-intro-static"
      className="visriva-intro-root pointer-events-none fixed inset-0 z-[9985] flex flex-col items-center justify-center px-6"
      aria-hidden
    >
      <div className="visriva-intro-logo flex flex-col items-center gap-5 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/visriva-logo.png"
          alt=""
          width={96}
          height={96}
          className="h-20 w-20 object-contain sm:h-24 sm:w-24"
          fetchPriority="high"
        />
        <div>
          <p className="font-royal text-[0.7rem] uppercase tracking-[0.36em] text-[#6d5710] sm:text-xs">{intro.kicker}</p>
          <p className="mt-3 font-display text-3xl italic text-[#203F30] sm:text-4xl">{intro.line}</p>
        </div>
      </div>
    </div>
  );
}