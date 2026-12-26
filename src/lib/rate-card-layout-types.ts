export type RateCardGroupConfig = {
  id: string;
  label: string;
  description: string;
  service_ids: string[];
};

export type RateCardLayout = {
  groups: RateCardGroupConfig[];
};

export const DEFAULT_RATE_CARD_LAYOUT: RateCardLayout = {
  groups: [
    {
      id: "photobooth",
      label: "Photo booth",
      description: "Instant iPad, DSLR and AI-led stations — prints on site.",
      service_ids: ["starter-ipad", "unlimited-ipad", "unlimited-dslr", "ai-photo-booth"],
    },
    {
      id: "roaming",
      label: "Roaming & mobile",
      description: "Attended capture that moves with your guests.",
      service_ids: ["roaming-booth", "mobile-capture"],
    },
    {
      id: "ai-merchandise",
      label: "AI & live merchandise",
      description: "AI keepsakes, totes, magnets, apparel and badges.",
      service_ids: ["ai-station", "tote-100", "tote-200", "fridge-magnets", "pvc-cards", "dtf-tees"],
    },
    {
      id: "games-vr",
      label: "Games & VR",
      description: "Interactive floor games and VR engagement.",
      service_ids: ["vr-station", "vr-engagement", "catch-baton", "buzz-wire"],
    },
  ],
};

function trim(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function slugId(raw: string, fallback: string): string {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return (s || fallback).slice(0, 48);
}

export function mergeRateCardLayout(partial: unknown): RateCardLayout {
  const base = structuredClone(DEFAULT_RATE_CARD_LAYOUT);
  if (!partial || typeof partial !== "object") return base;
  const p = partial as Partial<RateCardLayout>;
  if (!Array.isArray(p.groups) || !p.groups.length) return base;

  const groups: RateCardGroupConfig[] = p.groups.slice(0, 24).map((g, i) => {
    const row = g && typeof g === "object" ? (g as RateCardGroupConfig) : ({} as RateCardGroupConfig);
    const label = trim(row.label, 80) || base.groups[i]?.label || `Group ${i + 1}`;
    const id = slugId(trim(row.id, 48), slugId(label, `group-${i + 1}`));
    const ids = Array.isArray(row.service_ids)
      ? row.service_ids.filter((x) => typeof x === "string").map((x) => x.trim()).filter(Boolean).slice(0, 40)
      : [];
    return {
      id,
      label,
      description: trim(row.description, 400),
      service_ids: ids,
    };
  });

  return { groups: groups.length ? groups : base.groups };
}