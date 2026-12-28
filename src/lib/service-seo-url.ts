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
  "keychains-station": "/services/keychain-station",
};

/** Relative path for in-app links (every catalogue item gets a dedicated page). */
export function servicePagePath(service: { id: string; category: ServiceCategory }): string {
  const silo = SILO_PATH_BY_ID[service.id];
  if (silo) return silo;
  return `/services/${service.id}`;
}

export function servicePublicUrl(service: { id: string; category: ServiceCategory }): string {
  return `${siteUrl}${servicePagePath(service)}`;
}