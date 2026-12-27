"use client";

import { Film, Link2 } from "lucide-react";
import { useId, useState } from "react";

type Props = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  slot: string;
};

export function UniversalVideoUploader({ label, value, onChange, slot }: Props) {
  const inputId = useId();
  const [urlMode, setUrlMode] = useState(false);
  const [urlDraft, setUrlDraft] = useState(value);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onPick(file: File) {
    setError("");
    setPending(true);
    try {
      const form = new FormData();
      form.set("image", file);
      form.set("slot", slot);
      form.set("kind", "video");
      const response = await fetch("/api/admin/upload-image", { method: "POST", body: form });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(typeof body.error === "string" ? body.error : "Upload failed.");
        return;
      }
      const url = String(body.url ?? "");
      onChange(url);
      setUrlDraft(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not upload video.");
    } finally {
      setPending(false);
    }
  }

  return (
    <p className="text-sm text-mist">
      {label}
      <span className="mt-2 flex flex-wrap items-center gap-2">
        <label
          htmlFor={inputId}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-[#203F30] bg-[#DCE8DF] px-3 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
        >
          <Film className="h-4 w-4" aria-hidden />
          {pending ? "Uploading…" : "Upload MP4 / WebM"}
        </label>
        <input
          id={inputId}
          type="file"
          accept="video/mp4,video/webm,video/quicktime"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onPick(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-gold/30 px-3 text-[10px] uppercase tracking-wider text-gold"
          onClick={() => setUrlMode((v) => !v)}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden />
          {urlMode ? "Hide URL" : "Paste URL"}
        </button>
      </span>
      {urlMode ? (
        <span className="mt-2 flex gap-2">
          <input
            className="field flex-1 text-xs"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="https://… direct .mp4 link"
          />
          <button type="button" className="text-xs text-gold underline" onClick={() => onChange(urlDraft.trim())}>
            Use URL
          </button>
        </span>
      ) : null}
      {value ? (
        <video className="mt-3 max-h-40 w-full rounded-lg border border-gold/20 bg-black/40" src={value} controls preload="metadata" />
      ) : null}
      {error ? <span className="mt-2 block text-xs text-red-300">{error}</span> : null}
    </p>
  );
}