import type { Metadata } from "next";
import Link from "next/link";
import { VisrivaGoogleReviewSection } from "@/components/reviews/VisrivaGoogleReviewSection";
import { ReviewsPageChrome } from "@/components/reviews/ReviewsPageChrome";
import { getGoogleReviewSettings } from "@/lib/google-review";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta(
    "Leave a Google review",
    "Share your Visriva event experience on Google. Quick, secure review window — no app install.",
    "/reviews",
  );
}

export default async function ReviewsPage() {
  const settings = await getGoogleReviewSettings();

  return (
    <main className="bg-[#E8EDE4] text-[#203F30]">
      <ReviewsPageChrome>
        <div className="mx-auto max-w-[1100px] border-b border-[#203F30]/10 px-4 pb-8 pt-28 text-center sm:px-6 lg:px-10">
          <p className="section-kicker">Visriva · Client feedback</p>
          <h1 className="display-heading mt-4 text-[clamp(2.5rem,6vw,4rem)] leading-[.92] text-[#244936]">
            Share your experience
            <br />
            <em className="gold-gradient not-italic">on Google.</em>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#617768] sm:text-base">
            Quick, secure review window — no app install. Your feedback helps future hosts plan with confidence.
          </p>
        </div>
        <div className="mx-auto max-w-[1100px] px-4 pb-20 pt-8 sm:px-6 lg:px-10">
          <VisrivaGoogleReviewSection settings={{ ...settings, enabled: true }} variant="page" />
          <p className="mt-10 text-center text-sm text-[#617768]">
            Prefer email?{" "}
            <Link href="/quote" className="font-semibold text-[#947D34] underline underline-offset-4 hover:text-[#5C4A1F]">
              Tell us about your event
            </Link>
          </p>
        </div>
      </ReviewsPageChrome>
    </main>
  );
}