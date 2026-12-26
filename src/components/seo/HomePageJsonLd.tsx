import { safeJsonLdStringify, visrivaAreaServed, visrivaBusinessProviderRef } from "@/lib/schema-business";
import { siteUrl } from "@/lib/site";

const HOME_FAQS = [
  {
    question: "What event stations does Visriva offer in Bengaluru?",
    answer:
      "Visriva operates instant photo booths with 11-second prints, AI photo experience stations, live fridge magnet stations, live mug and keychain printing, tote and t-shirt printing, VR engagement stations, and interactive games for weddings and corporate events across Bengaluru and pan-India.",
  },
  {
    question: "How much does a Visriva event station cost in Bengaluru?",
    answer:
      "Live station pricing in Bengaluru starts around ₹15,000 for a compact instant photo booth and scales from ₹20,000–₹40,000 for hosted AI, magnet, mug, and apparel stations depending on hours, guest count, and print volume. VR and engagement packages are quoted per event brief.",
  },
  {
    question: "Does Visriva provide crew and setup for live event stations?",
    answer:
      "Yes. Every station package includes on-site crew, load-in and setup, and a hosted operator managing guest flow. Typical setup is 45–75 minutes for an 8×8 ft station, with power and footprint requirements listed per service.",
  },
  {
    question: "Can Visriva travel outside Bengaluru for weddings and corporate events?",
    answer:
      "Yes. Visriva serves Bengaluru as its primary hub and also operates across Karnataka, Goa, Mumbai, Delhi NCR, Hyderabad, Chennai, and Pune for destination weddings and pan-India corporate activations.",
  },
  {
    question: "What is included in a Visriva booking?",
    answer:
      "Packages include professional crew, print hardware, custom event branding where applicable, instant physical prints and/or QR digital gallery access, and on-ground management during the booked hours. GST and advance-payment terms are confirmed before contract.",
  },
] as const;

export function HomePageJsonLd() {
  const businessId = visrivaBusinessProviderRef();

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: HOME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
      {
        "@type": "Service",
        "@id": `${siteUrl}/#services`,
        name: "Visriva Event Experience Stations",
        description:
          "Rental and hosted activation of photo booths, AI photo experiences, live merchandise stations, VR, and interactive games for events in Bengaluru and India.",
        provider: businessId,
        areaServed: visrivaAreaServed(),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Visriva Live Stations",
          itemListElement: [
            { "@type": "Offer", position: 1, name: "Instant Photo Booth", description: "11-second photo strips for events.", priceCurrency: "INR", price: "15000" },
            { "@type": "Offer", position: 2, name: "AI Photo Experience", description: "Custom AI style transforms with physical prints and QR download.", priceCurrency: "INR", price: "25000" },
            { "@type": "Offer", position: 3, name: "Live Fridge Magnet Station", description: "Instant photo magnets on a display wall.", priceCurrency: "INR", price: "18000" },
            { "@type": "Offer", position: 4, name: "Live Mug & Keychain Printing", description: "Mugs and keychains printed live at the venue.", priceCurrency: "INR", price: "20000" },
            { "@type": "Offer", position: 5, name: "Tote & T-Shirt Printing", description: "Live apparel and canvas printing.", priceCurrency: "INR", price: "22000" },
            { "@type": "Offer", position: 6, name: "VR Engagement Station", description: "Hosted VR experiences for event guests.", priceCurrency: "INR", price: "20000" },
          ],
        },
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(data) }} />;
}