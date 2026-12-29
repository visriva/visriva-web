import { getPublishedServices } from "@/lib/services-catalog";
import { contactEmail, facebookUrl, instagramUrl, linkedinUrl, phoneTel, siteUrl, twitterUrl } from "@/lib/site";
import { whatsAppNumber } from "@/lib/whatsapp";

export async function JsonLd() {
  const services = await getPublishedServices();
  const number = whatsAppNumber();
  const email = contactEmail;
  const sameAs = [instagramUrl, twitterUrl, facebookUrl, linkedinUrl].filter(Boolean);
  const businessId = `${siteUrl}/#business`;

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": businessId,
        name: "Visriva",
        alternateName: "Visriva Live Station",
        url: siteUrl,
        logo: `${siteUrl}/brand/visriva-logo.png`,
        image: `${siteUrl}/brand/visriva-logo.png`,
        description: "Visriva plans and operates photo booth rentals, AI photo booth experiences, live event merchandise, VR engagement and interactive event stations for corporate events, weddings and celebrations in Bengaluru and across India.",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Bengaluru",
          addressRegion: "Karnataka",
          addressCountry: "IN"
        },
        areaServed: [
          { "@type": "City", name: "Bengaluru" },
          { "@type": "AdministrativeArea", name: "Karnataka" },
          { "@type": "Country", name: "India" },
          { "@type": "City", name: "Mumbai" },
          { "@type": "City", name: "Delhi" },
          { "@type": "City", name: "Hyderabad" },
          { "@type": "City", name: "Chennai" },
          { "@type": "City", name: "Pune" },
          { "@type": "City", name: "Goa" }
        ],
        priceRange: "₹₹₹",
        telephone: phoneTel || (number ? `+${number}` : undefined),
        email,
        sameAs,
        knowsAbout: [
          "Photo booth rental for events",
          "AI photo booth experiences",
          "Corporate event engagement",
          "Virtual reality event stations",
          "VR gaming for corporate events",
          "Live DTF t-shirt printing",
          "Custom tote bag stations",
          "Live event merchandise",
          "Photo magnet and keychain stations"
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Visriva Event Experiences",
          itemListElement: services
            .filter((service) => service.bookable !== false)
            .map((service, index) => ({
              "@type": "Offer",
              position: index + 1,
              name: service.name,
              description: service.summary,
              priceCurrency: "INR",
              ...(service.fromPrice != null ? { price: service.fromPrice } : {}),
              ...(service.unitPrice != null ? { price: service.unitPrice } : {}),
              url: `${siteUrl}${
                service.category === "photo-booths"
                  ? (service.id === "ai-photo-booth" || service.id === "ai-station" ? "/services/ai-photo-booth" : "/services/photo-booth")
                  : service.category === "games"
                    ? "/games-vr"
                    : "/ai-merchandise"
              }`
            }))
        }
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Visriva",
        publisher: { "@id": businessId },
        inLanguage: "en-IN",
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/rate-card?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/reviews`,
        url: `${siteUrl}/reviews`,
        name: "Visriva client reviews",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": businessId },
        ...(process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID
          ? {
              ...{
                potentialAction: {
                  "@type": "ReviewAction",
                  target: `https://search.google.com/local/writereview?placeid=${process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID}`,
                },
              },
            }
          : {}),
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl}/qr`,
        url: `${siteUrl}/qr`,
        name: "Visriva event photos and weekly giveaway",
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": businessId },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
