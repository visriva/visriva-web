import type { ServiceCategory } from "@/lib/services-types";
import { siteUrl } from "@/lib/site";

/** Maps catalogue ids to dedicated `/services/*` URLs when they exist. */
const SILO_PATH_BY_ID: Record<string, string> = {
  "fridge-magnets": "/services/magnet-station",
  "dtf-tees": "/services/tote-tshirt-station",
  "tote-100": "/services/tote-tshirt-station",
  "tote-200": "/services/tote-tshirt-station",
  "ai-photo-booth": "/services/ai-photo-booth",
  "ai-station": "/services/ai-photo-booth",
};

export function servicePublicUrl(service: { id: string; category: ServiceCategory }): string {
  const silo = SILO_PATH_BY_ID[service.id];
  if (silo) return `${siteUrl}${silo}`;
  if (service.category === "photo-booths") {
    return `${siteUrl}/services/photo-booth`;
  }
  if (service.category === "games") {
    return `${siteUrl}/games-vr`;
  }
  return `${siteUrl}/ai-merchandise`;
}