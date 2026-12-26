import { INSTANT_PHOTOBOOTH_FAQS } from "@/lib/instant-photobooth-content";
import { safeJsonLdStringify, visrivaBusinessProviderRef } from "@/lib/schema-business";
import { siteUrl } from "@/lib/site";

const PAGE_PATH = "/instant-photobooth-bengaluru";

export function InstantPhotoboothJsonLd() {
  const pageUrl = `${siteUrl}${PAGE_PATH}`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${pageUrl}#service`,
        name: "Instant Photobooth Bengaluru",
        url: pageUrl,
        description:
          "High-speed instant photobooth with 11-second prints for weddings and corporate events in Bengaluru.",
        provider: visrivaBusinessProviderRef(),
        areaServed: { "@type": "City", name: "Bengaluru" },
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: "15000",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "15000",
            priceCurrency: "INR",
            name: "Starting price",
          },
        },
      },
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: INSTANT_PHOTOBOOTH_FAQS.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Instant Photobooth Bengaluru", item: pageUrl },
        ],
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }} />;
}