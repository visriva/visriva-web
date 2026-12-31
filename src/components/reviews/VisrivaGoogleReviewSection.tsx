"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { LiquidButton } from "@/components/ui/LiquidButton";
import { Star } from "lucide-react";
import { useMemo, useState } from "react";
import { openGoogleReview } from "@/lib/open-google-review";
import type { GoogleReviewSettings } from "@/lib/google-review-types";
import { editorialShadowGutter } from "@/lib/editorial-ui";

type Variant = "page" | "home" | "qr";

type Props = {
  settings: GoogleReviewSettings;
  variant?: Variant;
};

export function VisrivaGoogleReviewSection({ settings, variant = "page" }: Props) {
  const reduce = useReducedMotion();
  const [activeChip, setActiveChip] = useState(settings.prompt_chips[0] ?? "");

  const shell = useMemo(() => {
    return "rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-7 shadow-[8px_8px_0_0_#203F30] sm:p-10";
  }, [variant]);

  if (!settings.enabled) return null;

  const onQr = variant === "qr";
  const editorial = variant === "home" || variant === "page" || variant === "qr";
  const textMain = editorial ? "text-[#244936]" : "text-white";
  const textMuted = editorial ? "text-[#617768]" : "text-white/85";
  const kickerClass = editorial ? "text-[#947D34]" : "text-[#E8D48A]";

  return (
    <section className={variant === "page" ? "w-full" : ""} aria-labelledby="visriva-google-review-title">
      <div className={shell}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xl">
            <p className={`font-royal text-[0.62rem] uppercase tracking-[0.28em] ${kickerClass}`}>{settings.kicker}</p>
            <h2 id="visriva-google-review-title" className={`mt-3 font-display text-4xl leading-tight sm:text-5xl ${textMain}`}>
              {settings.headline}
              <br />
              <em className={editorial ? "gold-gradient not-italic" : "text-[#E8D48A] not-italic"}>{settings.headline_accent}</em>
            </h2>
            <p className={`mt-4 text-base leading-relaxed ${textMuted}`}>{settings.subtitle}</p>

            <div className={`mt-6 inline-flex items-center gap-3 rounded-2xl border-2 px-4 py-3 ${editorial ? "border-[#203F30]/15 bg-white shadow-[4px_4px_0_0_#203F30]/20" : "border-[#C9A227]/40 bg-[#041912]"}`}>
              <GoogleGlyph />
              <div>
                <p className={`flex items-center gap-1 font-display text-3xl ${textMain}`}>
                  {settings.rating_value}
                  <StarRow rating={5} small className={editorial ? "text-[#C9A227]" : "text-[#E8D48A]"} />
                </p>
                <p className={`text-xs ${textMuted}`}>{settings.rating_label}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {onQr ? (
                <button
                  type="button"
                  onClick={() => openGoogleReview(settings.review_url)}
                  className="qr-gold-btn min-h-12 rounded-full px-7 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                >
                  {settings.cta_primary}
                </button>
              ) : (
                <LiquidButton
                  type="button"
                  onClick={() => openGoogleReview(settings.review_url)}
                  variant="gradient"
                  className="min-h-12 px-7 py-3.5 text-xs font-bold tracking-[0.14em]"
                >
                  {settings.cta_primary}
                </LiquidButton>
              )}
              {variant === "page" ? (
                <a
                  href="#review-wall"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#203F30] bg-[#E7EFE3] px-7 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#203F30] transition hover:bg-[#DCE9D8]"
                >
                  {settings.cta_secondary}
                </a>
              ) : !onQr ? (
                <Link
                  href="/reviews"
                  className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[#B8CBB4] px-7 py-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#355642] transition hover:bg-[#E8EFE4]"
                >
                  {settings.cta_secondary}
                </Link>
              ) : null}
            </div>

            <p className={`mt-4 text-[11px] leading-relaxed ${textMuted}`}>
              Opens Google in a secure window on desktop. We never embed Google&apos;s review form inside an iframe.
            </p>
          </div>

          <ReviewStudioPanel settings={settings} activeChip={activeChip} onChip={setActiveChip} variant={variant} onLaunch={() => openGoogleReview(settings.review_url)} />
        </div>

        <div id="review-wall" className={`mt-12 border-t-2 pt-12 ${editorial ? "border-[#203F30]/15" : "border-white/10"}`}>
          <div className="max-w-2xl">
            <p className={`font-royal text-[0.62rem] uppercase tracking-[0.28em] ${kickerClass}`}>Verified host feedback</p>
            <h3 className={`mt-2 font-display text-[clamp(1.75rem,3.5vw,2.25rem)] leading-tight ${textMain}`}>
              {settings.wall_title}
            </h3>
            <p className={`mt-2 text-sm leading-relaxed ${textMuted}`}>
              Real quotes from corporate galas, weddings, and brand activations across India.
            </p>
          </div>
          <ul className="mt-8 grid list-none grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {settings.cards.map((card, i) => (
              <motion.li
                key={card.id}
                initial={reduce ? undefined : { opacity: 0, y: 12 }}
                whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.05, duration: 0.45 }}
                className={`min-w-0 ${editorialShadowGutter}`}
              >
                <div
                  className={`relative h-full overflow-hidden rounded-2xl border-2 p-6 ${
                    editorial ? "border-[#203F30] bg-[#F8F7EF] shadow-[6px_6px_0_0_#203F30]" : "border-[#C9A227]/30 bg-[#041912]"
                  }`}
                >
                  <span
                    className={`absolute inset-y-0 left-0 w-1 ${editorial ? "bg-[#C9A227]" : "bg-[#E8D48A]"}`}
                    aria-hidden
                  />
                  <div className="flex items-center justify-between gap-2 pl-2">
                    <StarRow rating={card.rating} className={editorial ? "text-[#C9A227]" : "text-[#E8D48A]"} />
                    {editorial ? (
                      <span className="rounded-full border border-[#203F30]/20 bg-white px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#607768]">
                        Google
                      </span>
                    ) : null}
                  </div>
                  <blockquote className={`mt-4 break-words text-pretty pl-2 font-display text-[1.05rem] italic leading-relaxed ${editorial ? "text-[#244936]" : textMuted}`}>
                    &ldquo;{card.quote}&rdquo;
                  </blockquote>
                  <footer className="mt-5 border-t border-[#203F30]/10 pt-4 pl-2">
                    <p className={`font-semibold tracking-tight ${textMain}`}>{card.author}</p>
                    <p className={`mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] ${kickerClass}`}>
                      {card.event_label} · {card.date_label}
                    </p>
                  </footer>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ReviewStudioPanel({
  settings,
  activeChip,
  onChip,
  variant,
  onLaunch,
}: {
  settings: GoogleReviewSettings;
  activeChip: string;
  onChip: (v: string) => void;
  variant: Variant;
  onLaunch: () => void;
}) {
  const editorial = variant === "home" || variant === "page";
  const panel = editorial
    ? "border-[#203F30] bg-white shadow-[6px_6px_0_0_#203F30]"
    : "border-[#C9A227]/35 bg-[#041912]/90";

  return (
    <div className={`w-full max-w-md rounded-2xl border-2 p-6 ${panel}`}>
      <p className={`font-royal text-[0.55rem] uppercase tracking-[0.22em] ${editorial ? "text-[#947D34]" : "text-[#E8D48A]"}`}>
        Review studio
      </p>
      <p className={`mt-2 font-display text-2xl ${editorial ? "text-[#294937]" : "text-white"}`}>Tap a theme, then review on Google</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {settings.prompt_chips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onChip(chip)}
            className={`rounded-full border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition ${
              activeChip === chip
                ? editorial
                  ? "border-[#203F30] bg-[#F8F7EF] text-[#294937] shadow-[2px_2px_0_0_#203F30]"
                  : "border-[#C9A227] bg-[#C9A227]/15 text-[#F5E6B8]"
                : editorial
                  ? "border-[#B8CBB4] bg-white/80 text-[#607768]"
                  : "border-white/20 text-white/75"
            }`}
          >
            {chip}
          </button>
        ))}
      </div>
      <p className={`mt-4 text-sm leading-relaxed ${editorial ? "text-[#617768]" : "text-white/80"}`}>
        {activeChip
          ? `Mention “${activeChip}” in your review if it stood out — our team reads every one.`
          : "Choose what stood out most at your event."}
      </p>
      {editorial ? (
        <LiquidButton
          type="button"
          onClick={onLaunch}
          variant="solid"
          className="mt-6 w-full min-h-11 py-3 text-[10px] font-bold tracking-[0.14em]"
        >
          Continue on Google
        </LiquidButton>
      ) : (
        <button type="button" onClick={onLaunch} className="qr-gold-btn mt-6 w-full min-h-11 rounded-full text-[10px] font-bold uppercase tracking-[0.14em]">
          Continue on Google
        </button>
      )}
    </div>
  );
}

function StarRow({ rating, small, className = "" }: { rating: number; small?: boolean; className?: string }) {
  const size = small ? "h-4 w-4" : "h-5 w-5";
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span className={`inline-flex gap-0.5 ${className}`} aria-label={`${filled} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`${size} ${i < filled ? "fill-current" : "fill-none opacity-35"}`}
          strokeWidth={1.5}
          aria-hidden
        />
      ))}
    </span>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-10 w-10" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}