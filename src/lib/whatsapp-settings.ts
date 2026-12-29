import defaults from "./whatsapp-defaults.json";

export const QUESTION_FIELDS = [
  ["service", "Live station"], ["eventType", "Event type"], ["date", "Event date"],
  ["name", "Customer name"], ["city", "City"], ["venue", "Venue"],
  ["guests", "Guest count"], ["budget", "Budget"],
] as const;
export type QuestionKey = typeof QUESTION_FIELDS[number][0];
export type Settings = {
  welcome: string; menuButton: string;
  menu: { id: string; label: string; enabled: boolean; reply: string }[];
  questions: Record<QuestionKey, string>;
  faq: { keywords: string; reply: string }[];
  unknown: string;
};
export const DEFAULT_SETTINGS: Settings = defaults;
export function validateSettings(raw: unknown): Settings {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid settings.");
  const r = raw as Record<string, unknown>;
  const field = (v: unknown, label: string, max: number) => {
    if (typeof v !== "string" || !v.trim() || Array.from(v.trim()).length > max) throw new Error(label + " must contain 1–" + max + " characters.");
    return v.trim();
  };
  if (!Array.isArray(r.menu) || r.menu.length !== DEFAULT_SETTINGS.menu.length) throw new Error("All six menu actions are required.");
  const ids = new Set<string>();
  const menu = r.menu.map((item) => {
    if (!item || typeof item !== "object" || !DEFAULT_SETTINGS.menu.some(m => m.id === item.id) || ids.has(item.id) || typeof item.enabled !== "boolean") throw new Error("Invalid menu action.");
    ids.add(item.id);
    return { id: item.id as string, label: field(item.label, "Menu label", 24), enabled: item.enabled as boolean, reply: field(item.reply, "Menu reply", 1000) };
  });
  if (!menu.some(m => m.enabled)) throw new Error("Enable at least one menu option.");
  if (!Array.isArray(r.faq) || r.faq.length > 20) throw new Error("Maximum 20 quick replies.");
  const faq = r.faq.map((item) => {
    if (!item || typeof item !== "object") throw new Error("Invalid quick reply.");
    return { keywords: field(item.keywords, "Keywords", 160), reply: field(item.reply, "Quick reply", 1000) };
  });
  const questions = {} as Settings["questions"];
  const input = r.questions as Record<string, unknown> | undefined;
  for (const [key, label] of QUESTION_FIELDS) questions[key] = field(input?.[key], label, 250);
  const settings = { welcome: field(r.welcome, "Welcome message", 900), menuButton: field(r.menuButton, "Menu button", 20), menu, questions, faq, unknown: field(r.unknown, "Fallback reply", 900) };
  if (new TextEncoder().encode(JSON.stringify(settings)).length > 28000) throw new Error("Settings are too large.");
  return settings;
}
