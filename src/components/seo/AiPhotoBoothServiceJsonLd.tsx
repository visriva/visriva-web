import { safeJsonLdStringify, visrivaAreaServed, visrivaBusinessProviderRef } from "@/lib/schema-business";
import { siteUrl } from "@/lib/site";

const FAQ = [
  {
    question: "How much does AI photo booth rental cost in India?",
    answer:
      "Visriva AI photo booth packages typically start from ₹25,000–₹35,000 for a hosted Bengaluru activation, scaling with guest count, hours, number of AI style themes, custom brand prompt design, and physical print formats (strip, magnet, or card). Destination weddings and pan-India corporate tours include travel and crew logistics in the quote.",
  },
  {
    question: "Can Visriva design custom AI brand themes and prompts for our event?",
    answer:
      "Yes. Our team builds brand-safe AI style packs — superhero, editorial, festive, heritage, and campaign-specific looks — with approval rounds before go-live so outputs match your brand book and guest demographics.",
  },
  {
    question: "How fast is AI generation plus physical print at the booth?",
    answer:
      "Real-time AI style transforms run on DSLR or iPad capture in roughly 15–45 seconds depending on the theme queue, followed by ~11-second dye-sub strip or magnet/card print when a physical keepsake is selected, plus instant QR digital gallery download for every guest.",
  },
  {
    question: "What venue space and power does an AI photo booth need?",
    answer:
      "Plan an 8×8 ft footprint plus a short queue lane, 45–75 minutes setup, two dedicated 5A power lines, and stable venue Wi‑Fi or a bonded 4G/5G link for AI processing. Visriva operators manage load-in for hotel ballrooms, lawns, and expo halls.",
  },
  {
    question: "Does Visriva travel outside Bengaluru for AI photo booths?",
    answer:
      "Yes. Visriva Live Station operates across India — Bengaluru (primary hub), Mumbai, Delhi NCR, Hyderabad, Chennai, Pune, and Goa — for destination weddings and pan-India corporate activations with the same hosted crew model.",
  },
] as const;

const PAGE_PATH = "/services/ai-photo-booth";

export function AiPhotoBoothServiceJsonLd() {
  const pageUrl = `${siteUrl}${PAGE_PATH}`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: "AI Photo Booth Rental",
        url: pageUrl,
        description:
          "AI photo booth rental in India and Bengaluru with custom brand themes, DSLR/iPad capture, instant physical prints, QR digital download, and hosted operators.",
        provider: visrivaBusinessProviderRef(),
        areaServed: visrivaAreaServed(),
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

export { FAQ as AI_PHOTO_BOOTH_FAQ };