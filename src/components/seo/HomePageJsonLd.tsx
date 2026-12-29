import { safeJsonLdStringify, visrivaAreaServed, visrivaBusinessProviderRef } from "@/lib/schema-business";
import { siteUrl } from "@/lib/site";

/** Describe the visible home-page services without duplicating dynamic catalogue prices or hidden FAQs. */
export function HomePageJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${siteUrl}/#services`,
    name: "Visriva Event Experience Stations",
    description: "Hosted photo booths, AI photo experiences, live merchandise stations, VR and interactive games for events in Bengaluru and India.",
    provider: visrivaBusinessProviderRef(),
    areaServed: visrivaAreaServed(),
    url: siteUrl,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }} />;
}
