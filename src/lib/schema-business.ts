import { contactEmail, phoneDisplay, siteUrl } from "@/lib/site";

/** Single LocalBusiness node — referenced from global and page-level Service schema. */
export const VISRIVA_BUSINESS_ID = `${siteUrl}/#business`;
export const VISRIVA_LIVE_STATION_NAME = "Visriva Live Station";

const DEFAULT_WHATSAPP_DIGITS = "918884484828";

/** Primary hub + pan-India destination markets for GEO / REO. */
export function visrivaAreaServed() {
  return [
    { "@type": "City" as const, name: "Bengaluru" },
    { "@type": "AdministrativeArea" as const, name: "Karnataka" },
    { "@type": "Country" as const, name: "India" },
    { "@type": "City" as const, name: "Mumbai" },
    { "@type": "City" as const, name: "Delhi" },
    { "@type": "City" as const, name: "Hyderabad" },
    { "@type": "City" as const, name: "Chennai" },
    { "@type": "City" as const, name: "Pune" },
    { "@type": "City" as const, name: "Goa" },
  ];
}

export function visrivaTelephoneE164(): string {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_DIGITS).replace(/\D/g, "");
  return digits ? `+${digits}` : phoneDisplay.replace(/\s/g, "");
}

export function visrivaContactEmail(): string {
  return contactEmail;
}

export function visrivaPostalAddress() {
  return {
    "@type": "PostalAddress" as const,
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  };
}

/** Reference the canonical LocalBusiness defined in root JSON-LD (no duplicate nested entities). */
export function visrivaBusinessProviderRef() {
  return { "@id": VISRIVA_BUSINESS_ID };
}

export function visrivaLocalBusinessNode() {
  const instagram = process.env.NEXT_PUBLIC_INSTAGRAM_URL;
  const linkedin = process.env.NEXT_PUBLIC_LINKEDIN_URL;
  return {
    "@type": ["Organization", "LocalBusiness"],
    "@id": VISRIVA_BUSINESS_ID,
    name: VISRIVA_LIVE_STATION_NAME,
    alternateName: "Visriva",
    url: siteUrl,
    logo: `${siteUrl}/brand/visriva-logo.png`,
    image: `${siteUrl}/brand/visriva-logo.png`,
    telephone: visrivaTelephoneE164(),
    email: visrivaContactEmail(),
    address: visrivaPostalAddress(),
    areaServed: visrivaAreaServed(),
    ...(instagram || linkedin ? { sameAs: [instagram, linkedin].filter(Boolean) } : {}),
  };
}

export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}