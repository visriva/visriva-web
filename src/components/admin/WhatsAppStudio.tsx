"use client";
import { useEffect, useState } from "react";
import { MessageSquareText, Save, RotateCcw, Plus, Trash2, ArrowUp, ArrowDown, CheckCircle2 } from "lucide-react";
import { DEFAULT_SETTINGS, QUESTION_FIELDS, validateSettings, type Settings } from "@/lib/whatsapp-settings";

const panel = "rounded-2xl border border-[#203F30]/15 bg-[#f8faf7] p-5 shadow-sm";
const input = "mt-1 w-full rounded-lg border border-[#203F30]/25 bg-white px-3 py-2 text-sm text-[#203F30] outline-none focus:ring-2 focus:ring-[#0B5A3D]/40";
const label = "block text-xs font-semibold text-[#4d6358]";
const button = "inline-flex items-center justify-center gap-2 rounded-lg border border-[#203F30]/30 px-3 py-2 text-sm font-semibold text-[#203F30] hover:bg-[#DCE8DF] disabled:opacity-40";
const tabs = ["Welcome & menu", "Conversation", "Quick replies"] as const;
type Tab = typeof tabs[number];

export function WhatsAppStudio() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState<Settings>(DEFAULT_SETTINGS);
  const [updated, setUpdated] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("Welcome & menu");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [test, setTest] = useState("");
  const [preview, setPreview] = useState<{ user: string; bot: string } | null>(null);
  const dirty = JSON.stringify(settings) !== JSON.stringify(saved);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/whatsapp", { cache: "no-store", signal: controller.signal }).then(async r => {
      const b = await r.json();
      if (!r.ok) throw new Error(b.error || "Unable to load settings.");
      setSettings(b.settings); setSaved(b.settings); setUpdated(b.updated_at);
    }).catch(e => { if (!controller.signal.aborted) setError(e.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  function change<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings(s => ({ ...s, [key]: value })); setNotice("");
  }
  function updateMenu(index: number, patch: Partial<Settings["menu"][number]>) {
    setSettings(s => ({ ...s, menu: s.menu.map((m, i) => i === index ? { ...m, ...patch } : m) })); setNotice("");
  }
  function move(index: number, delta: number) {
    setSettings(s => { const entries = [...s.menu]; const next = index + delta; if (next < 0 || next >= entries.length) return s; [entries[index], entries[next]] = [entries[next], entries[index]]; return { ...s, menu: entries }; });
  }
  async function save() {
    setSaving(true); setError(""); setNotice("");
    try {
      const body = validateSettings(settings);
      const r = await fetch("/api/admin/whatsapp", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const b = await r.json();
      if (!r.ok) throw new Error(b.error || "Unable to save settings.");
      setSettings(b.settings); setSaved(b.settings); setUpdated(b.updated_at); setNotice("Settings saved. An upgraded bot will reload them within one minute.");
    } catch (e) { setError(e instanceof Error ? e.message : "Save failed."); } finally { setSaving(false); }
  }
  function simulate(value: string) {
    const v = value.trim(); if (!v) return;
    const t = v.toLowerCase();
    const item = settings.menu.find(m => m.enabled && (m.label.toLowerCase() === t || m.id === t));
    const faq = settings.faq.find(f => f.keywords.split(",").some(k => k.trim() && t.includes(k.trim().toLowerCase())));
    const bot = item ? (["quote", "availability"].includes(item.id) ? item.reply + "\n\nThe bot requests consent before collecting event details." : item.reply) : faq ? faq.reply : settings.unknown;
    setPreview({ user: v, bot }); setTest("");
  }
  return <div className="mx-auto max-w-[1500px] space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-xs font-semibold uppercase tracking-widest text-[#6d5710]">Visriva Studio</p><h1 className="mt-2 font-display text-4xl text-[#203F30]">WhatsApp Studio</h1><p className="mt-2 text-sm text-[#4d6358]">Manage your virtual assistant, menu and conversation messages.</p></div>
      <div className="flex items-center gap-2"><button className={button} disabled={!dirty || saving || loading} onClick={() => setSettings(saved)}><RotateCcw className="h-4 w-4" /> Undo edits</button><button className="inline-flex items-center gap-2 rounded-lg bg-[#0B5A3D] px-5 py-3 font-semibold text-white disabled:opacity-50" disabled={loading || saving || !dirty} onClick={save}><Save className="h-4 w-4" />{saving ? "Saving…" : "Save changes"}</button></div>
    </header>
    <div className="flex flex-wrap gap-2 text-xs">
      <span className="rounded-full bg-[#DCE8DF] px-3 py-2 text-[#0B5A3D]">Source: Oracle VPS · Node.js bot</span>
      <span className="rounded-full bg-[#DCE8DF] px-3 py-2 text-[#0B5A3D]">Engine: rule-based language parsing</span>
      <span className="rounded-full bg-[#DCE8DF] px-3 py-2 text-[#0B5A3D]">1,800 sends / rolling 24h · opt-out protected</span>
      <span className="rounded-full bg-[#F4F0DF] px-3 py-2 text-[#6d5710]">{dirty ? "Unsaved edits" : updated ? "Saved " + new Date(updated).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "Default configuration"}</span>
    </div>
    {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="flex items-center gap-2 rounded-lg bg-[#DCE8DF] p-3 text-sm text-[#0B5A3D]"><CheckCircle2 className="h-4 w-4" />{notice}</p>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,410px)]">
      <section className={panel} aria-busy={loading}>
        <nav className="mb-5 flex flex-wrap gap-2 border-b border-[#203F30]/15 pb-3" aria-label="Bot settings">{tabs.map(t => <button key={t} onClick={() => setTab(t)} className={"rounded-lg px-3 py-2 text-sm font-semibold " + (t === tab ? "bg-[#0B5A3D] text-white" : "text-[#4d6358] hover:bg-[#DCE8DF]")}>{t}</button>)}</nav>
        {loading ? <p className="text-sm text-[#4d6358]">Loading settings…</p> : tab === "Welcome & menu" ? <div className="space-y-5">
          <label className={label}>Welcome message<textarea rows={4} className={input} maxLength={900} value={settings.welcome} onChange={e => change("welcome", e.target.value)} /></label>
          <label className={label}>WhatsApp list button<input className={input} maxLength={20} value={settings.menuButton} onChange={e => change("menuButton", e.target.value)} /></label>
          <div><h2 className="mb-3 text-lg font-semibold text-[#203F30]">Menu options</h2><div className="space-y-3">{settings.menu.map((m, i) => <article key={m.id} className="rounded-xl border border-[#203F30]/15 bg-white p-3">
            <div className="flex items-center gap-2"><label className="flex flex-1 items-center gap-2 text-xs font-semibold text-[#4d6358]"><input type="checkbox" checked={m.enabled} onChange={e => updateMenu(i, { enabled: e.target.checked })} /> {m.id}</label><button aria-label="Move up" disabled={i === 0} className={button} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></button><button aria-label="Move down" disabled={i === settings.menu.length - 1} className={button} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></button></div>
            <label className={label}>Button label<input maxLength={24} className={input} value={m.label} onChange={e => updateMenu(i, { label: e.target.value })} /></label>
            <label className={label + " mt-3"}>Reply<textarea rows={3} maxLength={1000} className={input} value={m.reply} onChange={e => updateMenu(i, { reply: e.target.value })} /></label>
          </article>)}</div></div>
        </div> : tab === "Conversation" ? <div className="space-y-4"><h2 className="text-lg font-semibold text-[#203F30]">Lead qualification prompts</h2><p className="text-xs text-[#4d6358]">The upgraded bot asks for missing information only and validates event dates and guest counts. Consent and final confirmation remain protected.</p>{QUESTION_FIELDS.map(([key, text]) => <label key={key} className={label}>{text}<textarea className={input} rows={2} maxLength={250} value={settings.questions[key]} onChange={e => change("questions", { ...settings.questions, [key]: e.target.value })} /></label>)}</div> : <div className="space-y-4">
          <div><h2 className="text-lg font-semibold text-[#203F30]">Quick replies & knowledge</h2><p className="mt-1 text-xs text-[#4d6358]">Add common questions or phrases and the answer you want customers to receive. This engine does not call an external AI model.</p></div>
          {settings.faq.map((f, i) => <article key={i} className="rounded-xl border border-[#203F30]/15 bg-white p-3"><div className="flex justify-end"><button aria-label="Delete quick reply" className={button} onClick={() => change("faq", settings.faq.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button></div><label className={label}>Keywords (comma separated)<input className={input} maxLength={160} value={f.keywords} onChange={e => change("faq", settings.faq.map((x, j) => j === i ? { ...x, keywords: e.target.value } : x))} /></label><label className={label + " mt-3"}>Reply<textarea className={input} rows={3} maxLength={1000} value={f.reply} onChange={e => change("faq", settings.faq.map((x, j) => j === i ? { ...x, reply: e.target.value } : x))} /></label></article>)}
          <button className={button} disabled={settings.faq.length >= 20} onClick={() => change("faq", [...settings.faq, { keywords: "", reply: "" }])}><Plus className="h-4 w-4" /> Add quick reply</button>
          <label className={label}>Fallback message<textarea className={input} rows={3} maxLength={900} value={settings.unknown} onChange={e => change("unknown", e.target.value)} /></label>
        </div>}
      </section>
      <aside className="sticky top-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-[#4d6358]"><span>Message preview · draft only</span><button className="underline" onClick={() => setPreview(null)}>Reset</button></div>
        <div className="overflow-hidden rounded-2xl border border-[#0B5A3D]/30 bg-[#071f18] text-[#ecf8ef] shadow-lg">
          <div className="flex items-center gap-3 bg-[#103b2c] p-4"><span className="grid h-10 w-10 place-items-center rounded-full bg-[#0B5A3D] text-[#D4AF37]"><MessageSquareText className="h-6 w-6" /></span><div><p className="font-semibold">Visriva Live Station</p><p className="text-xs text-[#a5c8b5]">Virtual business assistant</p></div></div>
          <div className="space-y-3 p-4"><div className="rounded-xl rounded-tl-none bg-[#1a3b2e] p-3 text-sm"><p className="whitespace-pre-wrap">{settings.welcome}</p><div className="mt-4 space-y-2">{settings.menu.filter(m => m.enabled).map(m => <button key={m.id} onClick={() => simulate(m.label)} className="w-full rounded-lg border border-[#608975] px-3 py-3 text-sm font-semibold text-[#a0e1bd] hover:bg-[#295340]">{m.label}</button>)}</div></div>
          {preview && <><div className="ml-8 rounded-xl rounded-tr-none bg-[#0B5A3D] p-3 text-sm">{preview.user}</div><div className="mr-3 whitespace-pre-wrap rounded-xl rounded-tl-none bg-[#1a3b2e] p-3 text-sm">{preview.bot}</div></>}
          <form className="flex gap-2" onSubmit={e => { e.preventDefault(); simulate(test); }}><input aria-label="Preview a message" className="min-w-0 flex-1 rounded-lg bg-[#234737] px-3 py-2 text-sm placeholder:text-[#9bb6a8]" value={test} onChange={e => setTest(e.target.value)} placeholder="Try a menu or FAQ…" /><button className="rounded-lg bg-[#D4AF37] px-3 text-sm font-semibold text-[#123222]" type="submit">Test</button></form></div>
        </div>
        <p className="text-xs text-[#4d6358]">Preview tests menu and quick replies only; it never sends messages, stores leads or changes the live bot. WhatsApp presents the six choices in a native list.</p>
      </aside>
    </div>
  </div>;
}
