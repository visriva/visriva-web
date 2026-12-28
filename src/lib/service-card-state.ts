import type { Service } from "@/lib/services-types";

export function serviceAvailability(service: Service) {
  const onRequest = Boolean(service.comingSoon && service.publishStatus === "published");
  const bookable = service.bookable !== false && !service.comingSoon;
  const statusLabel = bookable ? "Available" : onRequest ? "On request" : "Coming soon";
  return { bookable, onRequest, statusLabel };
}