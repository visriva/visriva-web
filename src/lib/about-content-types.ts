export type AboutTeamMember = {
  id: string;
  name: string;
  designation: string;
  bio: string;
  image_url: string;
  image_alt: string;
  is_founder?: boolean;
  order: number;
};

export type AboutWorkLogEntry = {
  id: string;
  /** ISO date YYYY-MM-DD */
  date_iso: string;
  title: string;
  body: string;
  image_url: string;
  image_alt: string;
};

import { DEFAULT_ABOUT_STUDIO, mergeAboutStudio, type AboutPageStudio } from "@/lib/about-studio-types";

export type AboutPillar = { title: string; body: string };

export const ABOUT_SECTION_IDS = ["hero", "pillars", "team", "media_studio", "work_log", "cta"] as const;
export type AboutSectionId = (typeof ABOUT_SECTION_IDS)[number];

export const ABOUT_SECTION_LABELS: Record<AboutSectionId, string> = {
  hero: "Hero",
  pillars: "How we work (pillars)",
  team: "Team showcase",
  media_studio: "Instagram, video & embeds",
  work_log: "Work in progress",
  cta: "Closing CTA",
};

export type AboutPageContent = {
  hero_kicker: string;
  hero_title: string;
  hero_lede: string;
  hero_image: string;
  hero_alt: string;
  pillars_kicker: string;
  pillars: AboutPillar[];
  team_kicker: string;
  team_title: string;
  team_intro: string;
  team: AboutTeamMember[];
  work_kicker: string;
  work_title: string;
  work_intro: string;
  work_log: AboutWorkLogEntry[];
  studio: AboutPageStudio;
};

export const DEFAULT_ABOUT_CONTENT: AboutPageContent = {
  hero_kicker: "The house",
  hero_title: "One standard, from the first print to the last headset.",
  hero_lede:
    "Visriva Live Station is a Bengaluru house for corporate floors and celebrations. We own the stations, we staff them, and we stand behind every guest interaction on the floor.",
  hero_image: "/images/hero.jpg",
  hero_alt: "A full corporate reception prepared for a guest experience",
  pillars_kicker: "How we work",
  pillars: [
    {
      title: "End to end",
      body: "We do not assemble a night from rented fragments. The brief, the plan, the load-in, and the wrap sit with one team.",
    },
    {
      title: "Owned inventory",
      body: "Booths, printers, presses, headsets, and games are in our store. Multiple setups can run on the same date because the kit is ours.",
    },
    {
      title: "The record",
      body: "The work has sat inside technology launches, finance offsites, and consumer-brand nights across Bengaluru. The standard does not move.",
    },
  ],
  team_kicker: "People",
  team_title: "The team behind the floor",
  team_intro: "Hosted experiences need calm operators, creative leads, and founders who still touch the work.",
  team: [
    {
      id: "drupitha",
      name: "Drupitha",
      designation: "Founder",
      bio:
        "Drupitha started Visriva to run experiential stations the way event hosts deserve — owned equipment, trained crews, and one accountable studio from brief to wrap. She leads client planning, floor standards, and the creative direction for corporate and celebration work across Bengaluru.",
      image_url: "/images/workshop.jpg",
      image_alt: "Drupitha, Founder of Visriva",
      is_founder: true,
      order: 0,
    },
  ],
  work_kicker: "Studio log",
  work_title: "Work in progress",
  work_intro: "A daily snapshot from the floor — builds, rehearsals, load-ins, and moments we are proud to ship.",
  work_log: [],
  studio: structuredClone(DEFAULT_ABOUT_STUDIO),
};

function normalizeTeamMember(raw: unknown, index: number): AboutTeamMember | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Partial<AboutTeamMember>;
  const name = typeof m.name === "string" ? m.name.trim() : "";
  if (!name) return null;
  return {
    id: typeof m.id === "string" && m.id ? m.id : `member-${index}`,
    name,
    designation: typeof m.designation === "string" ? m.designation : "",
    bio: typeof m.bio === "string" ? m.bio : "",
    image_url: typeof m.image_url === "string" ? m.image_url : "",
    image_alt: typeof m.image_alt === "string" ? m.image_alt : name,
    is_founder: Boolean(m.is_founder),
    order: typeof m.order === "number" ? m.order : index,
  };
}

function normalizeWorkEntry(raw: unknown, index: number): AboutWorkLogEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const w = raw as Partial<AboutWorkLogEntry>;
  const title = typeof w.title === "string" ? w.title.trim() : "";
  if (!title) return null;
  return {
    id: typeof w.id === "string" && w.id ? w.id : `work-${index}`,
    date_iso: typeof w.date_iso === "string" && /^\d{4}-\d{2}-\d{2}$/.test(w.date_iso) ? w.date_iso : new Date().toISOString().slice(0, 10),
    title,
    body: typeof w.body === "string" ? w.body : "",
    image_url: typeof w.image_url === "string" ? w.image_url : "",
    image_alt: typeof w.image_alt === "string" ? w.image_alt : title,
  };
}

export function mergeAboutContent(partial: unknown): AboutPageContent {
  if (!partial || typeof partial !== "object") return structuredClone(DEFAULT_ABOUT_CONTENT);
  const p = partial as Partial<AboutPageContent>;
  const base = structuredClone(DEFAULT_ABOUT_CONTENT);

  const team = Array.isArray(p.team)
    ? p.team.map((item, i) => normalizeTeamMember(item, i)).filter((m): m is AboutTeamMember => m !== null)
    : base.team;

  const work_log = Array.isArray(p.work_log)
    ? p.work_log.map((item, i) => normalizeWorkEntry(item, i)).filter((w): w is AboutWorkLogEntry => w !== null)
    : base.work_log;

  const pillars =
    Array.isArray(p.pillars) && p.pillars.length
      ? p.pillars
          .map((pillar) =>
            pillar && typeof pillar === "object" && typeof pillar.title === "string"
              ? { title: pillar.title, body: typeof pillar.body === "string" ? pillar.body : "" }
              : null,
          )
          .filter((x): x is AboutPillar => x !== null)
      : base.pillars;

  return {
    ...base,
    ...p,
    pillars,
    team: team.length ? team : base.team,
    work_log,
    studio: mergeAboutStudio((p as Partial<AboutPageContent>).studio),
  };
}

export function sortTeamMembers(members: AboutTeamMember[]): AboutTeamMember[] {
  return [...members].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export function sortWorkLog(entries: AboutWorkLogEntry[]): AboutWorkLogEntry[] {
  return [...entries].sort((a, b) => b.date_iso.localeCompare(a.date_iso));
}