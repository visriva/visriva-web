import type { Metadata } from "next";
import { InventoryPage } from "@/components/InventoryPage";
import { AiPhotoBoothFaq } from "@/components/AiPhotoBoothFaq";
import { AiPhotoBoothTopicalSeoSection } from "@/components/AiPhotoBoothTopicalSeoSection";
import { PricingEstimatorSection } from "@/components/PricingEstimatorSection";
import { ServiceSiloLinks } from "@/components/ServiceSiloLinks";
import { PolicyStrip } from "@/components/PolicyStrip";
import { AiPhotoBoothServiceJsonLd } from "@/components/seo/AiPhotoBoothServiceJsonLd";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { pageMeta } from "@/lib/seo";
import { getPublishedCatalog } from "@/lib/services-catalog";
import { siteUrl } from "@/lib/site";

const AI_PHOTO_BOOTH_KEYWORDS = [
  "ai photo booth rental bangalore",
  "ai photobooth for events bengaluru",
  "ai portrait station corporate event",
  "custom ai photo experience india",
  "ai photo booth cost bengaluru",
] as const;

const DEFAULT_TITLE = "AI Photo Booth Rental Bengaluru | Visriva Live Station";
const DEFAULT_DESCRIPTION =
  "AI photo booth with custom brand themes, DSLR/iPad capture, instant physical prints and QR download for weddings and corporate events in Bengaluru.";

const highlights = [
  { number: "01", title: "Custom AI style packs", body: "Brand-safe themes built for your event—editorial, festive, heritage—approved before go-live." },
  { number: "02", title: "Live print + QR", body: "11-second dye-sub strips or card prints on demand, plus instant QR gallery download for every guest." },
  { number: "03", title: "Hosted by Visriva", body: "Dedicated crew handles setup, guest flow, and power for hotel ballrooms, lawns, and expo halls." },
];

export function generateMetadata(): Metadata {
  const base = pageMeta(DEFAULT_TITLE, DEFAULT_DESCRIPTION, "/services/ai-photo-booth");

  return {
    ...base,
    keywords: [...AI_PHOTO_BOOTH_KEYWORDS, ...(Array.isArray(base.keywords) ? base.keywords : [])],
    openGraph: {
      ...base.openGraph,
      title: "AI Photo Booth Rental Bengaluru | Visriva Live Station",
      description:
        "Custom AI photo booth with brand themes, instant prints and QR download. Hosted for weddings and corporate events in Bengaluru.",
      url: `${siteUrl}/services/ai-photo-booth`,
      siteName: "Visriva Live Station",
    },
  };
}

export default async function AiPhotoBoothPage() {
  const catalog = await getPublishedCatalog();
  const services = catalog.servicesIn("photo-booths").filter((s) => s.id.includes("ai") || s.name.toLowerCase().includes("ai"));

  return (
    <>
      <AiPhotoBoothServiceJsonLd />
      <BreadcrumbJsonLd
        items={[
          { name: "Home", href: "/" },
          { name: "Services", href: "/#experiences" },
          { name: "AI Photo Booth", href: "/services/ai-photo-booth" },
        ]}
      />
      <InventoryPage
        eyebrow="AI photo experience · Bengaluru"
        title="AI Photo Booth in"
        accent="Bengaluru."
        description="Give guests a keepsake they did not know they were going to make. Visriva's AI photo booth captures DSLR or iPad frames, transforms them with your brand's visual language, and prints or sends the result instantly."
        heroImage="/images/workshop.jpg"
        heroAlt="Guests creating AI-photo keepsakes at a live station"
        introTitle="AI styling, human hospitality."
        intro="From corporate launches to destination weddings, Visriva pairs real-time AI style transforms with on-ground crew, physical prints, and QR gallery links. Every theme is approved against your brand book before the event."
        highlights={highlights}
        services={services.length ? services : catalog.servicesIn("photo-booths").slice(0, 2)}
        locationLine="Bengaluru based · Events across India"
        closingTitle="Bring the AI moment to your event."
        closingCopy="Share your event type, guest count, and brand mood. We'll recommend an AI photo booth package scoped to your venue and timeline."
      />
      <AiPhotoBoothTopicalSeoSection />
      <AiPhotoBoothFaq />
      <ServiceSiloLinks omitHref="/services/ai-photo-booth" />
      <PricingEstimatorSection defaultStation="photo-booth" />
      <section className="bg-[#DCE9D8] px-5 pb-16 sm:px-8 lg:px-12">
        <PolicyStrip />
      </section>
    </>
  );
}