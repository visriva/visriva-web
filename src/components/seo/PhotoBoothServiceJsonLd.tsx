import { siteUrl } from "@/lib/site";
import { safeJsonLdStringify, visrivaBusinessProviderRef } from "@/lib/schema-business";

const AI_OVERVIEW_FAQ = [
  {
    question: "What is the print speed of Visriva's instant photo booth?",
    answer:
      "The dye-sublimation printer cycle is approximately 11 seconds for a photo strip. Full guest-session throughput also depends on capture, posing, templates and handoff.",
  },
  {
    question: "Is the photo booth suitable for large corporate events in Bangalore?",
    answer:
      "Yes. Visriva can scope a hosted booth or multi-station setup for corporate events and brand activations. Share guest count, event duration and peak participation so the team can plan capacity.",
  },
  {
    question: "What is included in Visriva's photo booth rental package?",
    answer:
      "Hosted packages vary by capture type, booked duration, print allowance, digital delivery and customisation. Some packages have a fixed print quota, and others include unlimited prints during confirmed hours. Check the selected package and written quote.",
  },
] as const;

const SUPPLEMENTAL_FAQ = [
  {
    question: "What types of photo booth setups do you offer in Bangalore?",
    answer:
      "We offer instant iPad photo booth setups, remote DSLR triggers, and custom physical/digital templates tailored for corporate events, weddings, and trade shows across Bengaluru.",
  },
  {
    question: "Do you travel outside Bengaluru for photo booth activations?",
    answer:
      "Yes. While we primarily operate across Bengaluru, we regularly travel for destination weddings and corporate retreats, including Chikmagalur and surrounding regions.",
  },
] as const;

const FAQ = [...AI_OVERVIEW_FAQ, ...SUPPLEMENTAL_FAQ,
  { question: "How much does photo booth rental cost in Bangalore?", answer: "Pricing depends on the booth type, event duration, guest count, print allowance and branding. See the current packages and rate card for starting prices. GST on business invoices and transport are additional; the team confirms the exact quote." },
  { question: "How do I choose the right photo booth for my event?", answer: "Compare DSLR, iPad and AI booths according to capture style, print and digital outputs, guest flow and branding. Confirm package inclusions and venue requirements with Visriva before booking." },
] as const;

type PhotoBoothServiceJsonLdProps = {
  /** Canonical service URL, shared by the legacy photo-booths landing. */
  canonicalPath?: string;
};

export function PhotoBoothServiceJsonLd({ canonicalPath = "/services/photo-booth" }: PhotoBoothServiceJsonLdProps) {
  const pageUrl = `${siteUrl}${canonicalPath}`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: "Instant Photo Booth Rental Service",
        url: pageUrl,
        description:
          "Premium instant photo booth rental with 11-second photo strip prints for weddings and corporate events in Bengaluru.",
        provider: visrivaBusinessProviderRef(),
        areaServed: { "@type": "City", name: "Bengaluru" },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }}
    />
  );
}

export { FAQ as PHOTO_BOOTH_FAQ };