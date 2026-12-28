import type { Service } from "@/lib/services-types";

const ON_REQUEST = "Price on request";

export function servicePriceDisplay(service: Service): string {
  const mode = service.priceDisplay ?? "show";
  if (mode === "on_request") {
    const label = service.priceLabel?.trim();
    if (label && label.toLowerCase() !== "price on request") return label;
    return ON_REQUEST;
  }
  if (service.priceLabel?.trim()) return service.priceLabel.trim();
  if (service.fromPrice != null) {
    return `From ₹${service.fromPrice.toLocaleString("en-IN")}`;
  }
  return ON_REQUEST;
}