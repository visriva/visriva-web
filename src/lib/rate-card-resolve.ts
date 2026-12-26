import { mergeRateCardLayout, type RateCardGroupConfig, type RateCardLayout } from "@/lib/rate-card-layout-types";
import type { Service } from "@/lib/services-types";

export type ResolvedRateCardGroup = {
  id: string;
  label: string;
  description: string;
  services: Service[];
};

export function resolveRateCardGroups(layout: unknown, services: Service[]): ResolvedRateCardGroup[] {
  const merged = mergeRateCardLayout(layout);
  const byId = new Map(services.map((s) => [s.id, s]));
  const used = new Set<string>();

  const groups: ResolvedRateCardGroup[] = merged.groups.map((group: RateCardGroupConfig) => {
    const list: Service[] = [];
    for (const id of group.service_ids) {
      const service = byId.get(id);
      if (service && !used.has(id)) {
        used.add(id);
        list.push(service);
      }
    }
    return {
      id: group.id,
      label: group.label,
      description: group.description,
      services: list,
    };
  });

  const unassigned = services.filter((s) => !used.has(s.id));
  if (unassigned.length) {
    groups.push({
      id: "more",
      label: "More experiences",
      description: "Additional stations from the Visriva inventory.",
      services: unassigned,
    });
  }

  return groups.filter((g) => g.services.length > 0);
}