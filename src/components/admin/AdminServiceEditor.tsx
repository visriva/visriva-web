"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { UniversalImageUploader } from "@/components/admin/UniversalImageUploader";
import type { ServiceRow } from "@/lib/service-row";
import type { PriceDisplayMode, PublishStatus } from "@/lib/services-types";

type Props = {
  mode: "create" | "edit";
  initial?: ServiceRow;
};

const categories = ["photo-booths", "ai-merchandise", "games"] as const;
const statuses: PublishStatus[] = ["draft", "preview", "published", "archived"];

export function AdminServiceEditor({ mode, initial }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [form, setForm] = useState({
    id: initial?.id ?? "",
    name: initial?.name ?? "",
    category: initial?.category ?? "photo-booths",
    price_display: (initial?.specs?.price_display ?? "show") as PriceDisplayMode,
    price_label: initial?.price_label ?? "Price on request",
    from_price: initial?.from_price?.toString() ?? "",
    unit_price: initial?.unit_price?.toString() ?? "",
    summary: initial?.summary ?? "",
    description: initial?.description ?? "",
    sort_order: initial?.sort_order?.toString() ?? "0",
    coming_soon: initial?.coming_soon ?? false,
    footprint: initial?.footprint ?? "",
    guest_moment: initial?.guest_moment ?? "",
    unit_label: initial?.unit_label ?? "",
    duration_minutes: initial?.duration_minutes?.toString() ?? "",
    includes: (initial?.includes ?? []).join("\n"),
    sizes: (initial?.specs?.sizes ?? []).join("\n"),
    colors: (initial?.specs?.colors ?? []).join("\n"),
    image_path: initial?.image_path ?? "",
    publish_status: (initial?.publish_status ?? "draft") as PublishStatus,
    seo_title: initial?.seo_title ?? "",
    seo_description: initial?.seo_description ?? "",
    seo_keywords: (initial?.seo_keywords ?? []).join(", "),
  });

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      from_price: form.from_price === "" ? null : Number(form.from_price),
      unit_price: form.unit_price === "" ? null : Number(form.unit_price),
      sort_order: Number(form.sort_order) || 0,
      duration_minutes: form.duration_minutes === "" ? null : Number(form.duration_minutes),
      includes: form.includes.split("\n").map((line) => line.trim()).filter(Boolean),
      seo_keywords: form.seo_keywords
        ? form.seo_keywords.split(",").map((k) => k.trim()).filter(Boolean)
        : [],
      specs: {
        sizes: form.sizes.split("\n").map((line) => line.trim()).filter(Boolean),
        colors: form.colors.split("\n").map((line) => line.trim()).filter(Boolean),
        price_display: form.price_display,
      },
      price_label:
        form.price_display === "on_request" && !form.price_label.trim() ? "Price on request" : form.price_label,
    };

    const url = mode === "create" ? "/api/admin/services" : `/api/admin/services/${encodeURIComponent(form.id)}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json()) as { error?: string; service?: ServiceRow };
    if (!response.ok) {
      setError(body.error || "Could not save.");
      setPending(false);
      return;
    }

    const id = body.service?.id ?? form.id;

    setMessage("Saved.");
    setPending(false);
    router.replace(`/admin/services/${id}`);
    router.refresh();
  }

  async function deleteService() {
    if (mode !== "edit" || !form.id) return;
    const typed = form.name.trim() || form.id;
    if (!confirm(`Permanently delete “${typed}” from the catalogue and live site?`)) return;
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/services/${encodeURIComponent(form.id)}`, { method: "DELETE" });
    const body = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(body.error || "Could not delete service.");
      return;
    }
    router.replace("/admin/services");
    router.refresh();
  }

  async function setStatus(next: PublishStatus) {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/services/${encodeURIComponent(form.id)}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publish_status: next }),
    });
    const body = (await response.json()) as { error?: string; service?: ServiceRow };
    setPending(false);
    if (!response.ok) {
      setError(body.error || "Could not update status.");
      return;
    }
    if (body.service) setField("publish_status", body.service.publish_status);
    setMessage(`Status set to ${next}.`);
    router.refresh();
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-royal text-[0.68rem] uppercase tracking-[0.28em] text-gold">
            {mode === "create" ? "New" : "Edit"}
          </p>
          <h1 className="mt-2 font-display text-5xl italic text-cream">{form.name || "Service"}</h1>
        </div>
        <Link href="/admin/services" className="text-[0.68rem] uppercase tracking-[0.14em] text-champagne hover:underline">
          Back to list
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {mode === "create" ? (
          <label className="block text-sm text-mist">
            Id (slug)
            <input className="field mt-2" required value={form.id} onChange={(e) => setField("id", e.target.value)} />
          </label>
        ) : (
          <div className="text-sm text-mist">
            Id <div className="mt-2 font-mono text-cream">{form.id}</div>
          </div>
        )}
        <label className="block text-sm text-mist">
          Name
          <input className="field mt-2" required value={form.name} onChange={(e) => setField("name", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Category
          <select className="field mt-2" value={form.category} onChange={(e) => setField("category", e.target.value)}>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-mist">
          Sort order
          <input className="field mt-2" value={form.sort_order} onChange={(e) => setField("sort_order", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Publish status (saved with form)
          <select
            className="field mt-2"
            value={form.publish_status}
            onChange={(e) => setField("publish_status", e.target.value as PublishStatus)}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm text-mist md:col-span-2">
          Price on site
          <select
            className="field mt-2"
            value={form.price_display}
            onChange={(e) => {
              const mode = e.target.value as PriceDisplayMode;
              setField("price_display", mode);
              if (mode === "on_request") setField("price_label", "Price on request");
            }}
          >
            <option value="show">Show price (use label & amounts below)</option>
            <option value="on_request">Price on request (hide amounts on public site)</option>
          </select>
        </label>
        <label className="block text-sm text-mist">
          Price label
          <input
            className="field mt-2"
            value={form.price_label}
            onChange={(e) => setField("price_label", e.target.value)}
            placeholder={form.price_display === "on_request" ? "Price on request" : "Starting ₹25,000"}
          />
        </label>
        <label className="block text-sm text-mist">
          From price (₹)
          <input
            className="field mt-2"
            value={form.from_price}
            disabled={form.price_display === "on_request"}
            onChange={(e) => setField("from_price", e.target.value)}
          />
        </label>
        <label className="block text-sm text-mist">
          Unit price (₹)
          <input
            className="field mt-2"
            value={form.unit_price}
            disabled={form.price_display === "on_request"}
            onChange={(e) => setField("unit_price", e.target.value)}
          />
        </label>
        <label className="block text-sm text-mist">
          Unit label
          <input className="field mt-2" value={form.unit_label} onChange={(e) => setField("unit_label", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Duration (minutes)
          <input className="field mt-2" value={form.duration_minutes} onChange={(e) => setField("duration_minutes", e.target.value)} />
        </label>
        <label className="block text-sm text-mist md:col-span-2">
          Summary
          <textarea className="field mt-2 min-h-24" required value={form.summary} onChange={(e) => setField("summary", e.target.value)} />
        </label>
        <label className="block text-sm text-mist md:col-span-2">
          Description
          <textarea className="field mt-2 min-h-24" value={form.description} onChange={(e) => setField("description", e.target.value)} />
        </label>
        <label className="block text-sm text-mist md:col-span-2">
          Inclusions (one per line)
          <textarea className="field mt-2 min-h-24" value={form.includes} onChange={(e) => setField("includes", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Footprint
          <input className="field mt-2" value={form.footprint} onChange={(e) => setField("footprint", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Guest moment
          <input className="field mt-2" value={form.guest_moment} onChange={(e) => setField("guest_moment", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Sizes (one per line)
          <textarea className="field mt-2 min-h-20" value={form.sizes} onChange={(e) => setField("sizes", e.target.value)} />
        </label>
        <label className="block text-sm text-mist">
          Colours (one per line)
          <textarea className="field mt-2 min-h-20" value={form.colors} onChange={(e) => setField("colors", e.target.value)} />
        </label>
        <label className="flex items-center gap-2 text-sm text-mist md:col-span-2">
          <input type="checkbox" checked={form.coming_soon} onChange={(e) => setField("coming_soon", e.target.checked)} />
          Coming soon — live site shows &quot;On request&quot; instead of &quot;Add to brief&quot;
        </label>
        {form.publish_status === "published" && form.coming_soon ? (
          <div className="md:col-span-2 rounded-2xl border-2 border-[#C9A227]/45 bg-[#F4F0DF] px-4 py-3 text-sm text-[#4d6358]">
            <p>
              This service is <strong>published</strong> but marked <strong>coming soon</strong>, so the homepage carousel hides the gold
              &quot;Add to brief&quot; button. Uncheck coming soon (or use the button below) when guests should book it online.
            </p>
            <button
              type="button"
              className="mt-3 rounded-full border-2 border-[#203F30] bg-[#F8F7EF] px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#203F30]"
              onClick={() => setField("coming_soon", false)}
            >
              Enable Add to brief on site
            </button>
          </div>
        ) : null}
        <label className="block text-sm text-mist md:col-span-2">
          SEO Title (optional, max 60 chars)
          <input className="field mt-2" value={form.seo_title} onChange={(e) => setField("seo_title", e.target.value)} />
        </label>
        <label className="block text-sm text-mist md:col-span-2">
          SEO Description (optional, max 160 chars)
          <textarea className="field mt-2" value={form.seo_description} onChange={(e) => setField("seo_description", e.target.value)} />
        </label>
        <label className="block text-sm text-mist md:col-span-2">
          SEO Keywords (comma separated)
          <input className="field mt-2" value={form.seo_keywords} onChange={(e) => setField("seo_keywords", e.target.value)} />
        </label>
        <div className="md:col-span-2">
          <UniversalImageUploader
            label="Service cover photo"
            preset="service"
            slot={form.id || "service_new"}
            uploadEndpoint={
              mode === "edit" && form.id
                ? `/api/admin/services/${encodeURIComponent(form.id)}/image`
                : "/api/admin/upload-image"
            }
            value={form.image_path}
            onChange={(value) => setField("image_path", value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map((status) => (
          <button
            key={status}
            type="button"
            disabled={pending || mode === "create"}
            onClick={() => setStatus(status)}
            className={`border px-3 py-2 text-[0.62rem] uppercase tracking-[0.14em] ${
              form.publish_status === status ? "border-gold text-gold" : "border-gold/25 text-mist"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {error ? <p className="text-sm text-gold-2">{error}</p> : null}
      {message ? <p className="text-sm text-champagne">{message}</p> : null}

      {mode === "edit" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => void deleteService()}
          className="mt-4 block rounded-full border border-red-400/50 px-6 py-3 text-[0.68rem] uppercase tracking-[0.18em] text-red-300 disabled:opacity-50"
        >
          Delete service permanently
        </button>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="border border-gold/50 bg-gold/10 px-6 py-3 text-[0.68rem] uppercase tracking-[0.18em] text-cream disabled:opacity-50"
      >
        {pending ? "Saving…" : "Save service"}
      </button>
    </form>
  );
}
