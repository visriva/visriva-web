/** Instant intro paint before React hydrates (shown via html.visriva-intro-pending CSS). */
export function VisrivaIntroStaticShell() {
  return (
    <div
      id="visriva-intro-static"
      className="visriva-intro-root pointer-events-none fixed inset-0 z-[9985] flex flex-col items-center justify-center px-6"
      aria-hidden
    >
      <div className="visriva-intro-logo flex flex-col items-center gap-4 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/visriva-logo.png"
          alt=""
          width={88}
          height={88}
          className="h-[4.5rem] w-[4.5rem] object-contain sm:h-20 sm:w-20"
          fetchPriority="high"
        />
        <div>
          <p className="font-royal text-[0.62rem] uppercase tracking-[0.32em] text-[#6d5710]">Visriva</p>
          <p className="mt-2 font-display text-2xl italic text-[#203F30] sm:text-3xl">moment memorable.</p>
        </div>
      </div>
    </div>
  );
}