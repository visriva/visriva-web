import type { ServiceStationKey } from "@/lib/service-pair-links";

export type VenueOpsSpec = {
  heading: string;
  intro: string;
  specs: { label: string; value: string }[];
  venues: string;
};

const BENGALURU_CORRIDORS =
  "Whitefield tech parks, Outer Ring Road (ORR) campuses, Electronic City convention floors, Indiranagar social venues, and North Bengaluru wedding lawns";

const PAN_INDIA_MARKETS =
  "Bengaluru hub plus Mumbai, Delhi NCR, Hyderabad, Chennai, Pune, and Goa destination weddings & corporates";

export const SERVICE_VENUE_OPS: Record<ServiceStationKey, VenueOpsSpec> = {
  "photo-booth": {
    heading: "On-ground specs for Bengaluru venues",
    intro:
      "Visriva Live Station operators arrive with printers, backdrop, and queue management ready for corporate ballrooms and wedding receptions across Bangalore.",
    specs: [
      { label: "Setup time", value: "45–60 minutes load-in; booth live before guest arrival" },
      { label: "Footprint", value: "≈ 8×8 ft (≈ 64 sq ft) plus a short queue lane" },
      { label: "Per-guest speed", value: "~11 seconds per 2×6 photo strip print" },
      { label: "Crew on site", value: "2 hosted operators (flow, templates, reprints)" },
      { label: "Power", value: "2 dedicated 5A sockets on separate lines" },
    ],
    venues: `Regular deployments in ${BENGALURU_CORRIDORS} — hotel ballrooms, factory atriums, and outdoor marquees with covered power.`,
  },
  "ai-photo-booth": {
    heading: "AI photo booth — venue & connectivity",
    intro:
      "AI style generation needs stable capture lighting, print handoff space, and reliable connectivity — delivered by Visriva operators on corporates and weddings across India.",
    specs: [
      { label: "Setup time", value: "45–75 minutes — prompts, printers, QR gallery, and QA" },
      { label: "Footprint", value: "≈ 8×8 ft capture + print desk plus queue lane" },
      { label: "Per-guest speed", value: "≈ 15–45s AI transform + ~11s physical print + instant QR download" },
      { label: "Crew on site", value: "2–3 operators (AI queue, capture, print handoff)" },
      { label: "Power & data", value: "2× 5A sockets; venue Wi‑Fi or bonded 4G/5G for AI pipeline" },
    ],
    venues: `${PAN_INDIA_MARKETS}. Primary Bengaluru corridors: ${BENGALURU_CORRIDORS}.`,
  },
  "magnet-station": {
    heading: "Live fridge magnet stall — venue readiness",
    intro:
      "Our live magnet stall combines DSLR capture, print, trim, and a pickup wall — sized for wedding sangeets and corporate mixers in Bengaluru.",
    specs: [
      { label: "Setup time", value: "60–75 minutes including display wall and branding frames" },
      { label: "Footprint", value: "≈ 8×8 ft capture + 8×4 ft print and pickup zone" },
      { label: "Per-guest speed", value: "≈ 3–5 minutes from photo to finished magnet" },
      { label: "Crew on site", value: "2–3 operators (photographer, printer, queue host)" },
      { label: "Power", value: "2× 5A sockets for printers and lighting" },
    ],
    venues: `Trusted at ${BENGALURU_CORRIDORS} and ${PAN_INDIA_MARKETS}; we coordinate pickup-wall placement with venue teams nationwide.`,
  },
  "tote-tshirt-station": {
    heading: "Live tote bag & T-shirt printing — floor plan",
    intro:
      "Block-print and DTF apparel lines need flat tables, ventilation, and brand-safe staging — standard for tech summits and gifting days in Bangalore.",
    specs: [
      { label: "Setup time", value: "60–90 minutes for screens, stamps, or DTF pre-heat" },
      { label: "Footprint", value: "≈ 8×8 ft production table + 6×6 ft drying / handoff area" },
      { label: "Per-guest speed", value: "≈ 4–8 minutes per tote; DTF tees ≈ 6–10 minutes" },
      { label: "Crew on site", value: "2–3 artisans plus a queue manager" },
      { label: "Power", value: "1–2× 5A sockets for heat press / curing" },
    ],
    venues: `Sized for ${BENGALURU_CORRIDORS} — we bring floor mats and line tape for ORR campus atriums and hotel pre-function areas.`,
  },
  "mug-printing": {
    heading: "Live mug printing station — operational brief",
    intro:
      "Sublimation print and heat-press stations run best on stable tables near power — ideal for leadership offsites and wedding favor bars in Bengaluru.",
    specs: [
      { label: "Setup time", value: "45–60 minutes for presses, blanks, and QA station" },
      { label: "Footprint", value: "≈ 8×8 ft print + press table with guest queue" },
      { label: "Per-guest speed", value: "≈ 5–7 minutes design, print, press, and cool" },
      { label: "Crew on site", value: "2 operators (design desk + press lead)" },
      { label: "Power", value: "Dedicated 15A line recommended for commercial presses" },
    ],
    venues: `We load into ${BENGALURU_CORRIDORS} — including Electronic City expo halls and North Bengaluru villa lawns with generator tie-in when needed.`,
  },
  "keychain-station": {
    heading: "Live keychain station — Bengaluru deployment",
    intro:
      "High-throughput acrylic and metal keychain lines need compact tables, sharp trim, and assembly — built for 200–1,000 guest corporate evenings in Bangalore.",
    specs: [
      { label: "Setup time", value: "45–60 minutes for printers, cutter, and assembly bench" },
      { label: "Footprint", value: "≈ 8×8 ft capture + print/assemble zone" },
      { label: "Per-guest speed", value: "≈ 3–6 minutes print, seal, and hardware attach" },
      { label: "Crew on site", value: "2 operators minimum; 3 for peak wedding hours" },
      { label: "Power", value: "2× 5A sockets for printer and accent lighting" },
    ],
    venues: `Regular setups across ${BENGALURU_CORRIDORS} — we align with security and carpet protection rules at ORR and Whitefield venues.`,
  },
};