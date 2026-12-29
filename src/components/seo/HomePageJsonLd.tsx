import { safeJsonLdStringify, visrivaAreaServed, visrivaBusinessProviderRef } from "@/lib/schema-business";
import { servicePublicUrl } from "@/lib/service-seo-url";
import type { Service } from "@/lib/services-types";
import { siteUrl } from "@/lib/site";

export function HomePageJsonLd({ services }: { services: Service[] }) {
  const businessId = visrivaBusinessProviderRef();

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${siteUrl}/#services`,
        name: "Visriva Event Experience Stations",
        description:
          "Rental and hosted activation of photo booths, AI photo experiences, live merchandise stations, VR, and interactive games for events in Bengaluru and India.",
        provider: businessId,
        areaServed: visrivaAreaServed(),
        url: siteUrl,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Visriva Live Stations",
          itemListElement: services
            .filter((service) => service.bookable !== false && !service.comingSoon)
            .map((service) => ({
              "@type": "Offer",
              name: service.name,
              description: service.summary,
              url: servicePublicUrl(service),
            })),
        },
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }} />;
}
