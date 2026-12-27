"use client";

import { useState } from "react";
import { Download, Loader2, MapPinned } from "lucide-react";
import { AdminGuideCallout } from "@/components/admin/AdminGuideCallout";
import { adminSageHero, adminSageKicker, adminSagePanelFlat, adminSageTitle } from "@/lib/admin-editorial-ui";

type ScrapeRow = {
  name: string;
  address: string;
  rating: string;
  phone: string;
  website?: string;
  category?: string;
};

const input = "field mt-2 w-full";

export function AdminGoogleMapsScraper() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("Bengaluru, Karnataka, India");
  const [notifyEmail, setNotifyEmail] = useState("");
  const [depth, setDepth] = useState(1);
  const [jobId, setJobId] = useState<string | null>(null);
  const [resultCount, setResultCount] = useState(0);
  const [results, setResults] = useState<ScrapeRow[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function startScrape() {
    setIsRunning(true);
    setError("");
    setNotice("");
    setResults([]);
    setJobId(null);

    const res = await fetch("/api/admin/scraper/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        location,
        depth,
        notifyEmail: notifyEmail.trim() || undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setIsRunning(false);

    if (!res.ok) {
      setError(typeof data.error === "string" ? data.error : "Scrape failed.");
      return;
    }

    setJobId(typeof data.jobId === "string" ? data.jobId : null);
    setResultCount(Number(data.resultCount) || 0);
    setResults(Array.isArray(data.results) ? data.results : []);
    setNotice(
      `Done — ${data.resultCount ?? 0} places in CSV.${
        data.email?.sent ? " Email sent." : data.email?.error ? ` Email: ${data.email.error}` : ""
      }`,
    );
  }

  async function downloadCSV() {
    const href = jobId ? `/api/admin/scraper/download?jobId=${encodeURIComponent(jobId)}` : "/api/admin/scraper/download";
    const res = await fetch(href);
    if (!res.ok) {
      setError("Could not download CSV.");
      return;
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "google-maps-results.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-8">
      <div className={adminSageHero}>
        <p className={adminSageKicker}>Lead research</p>
        <h1 className={`mt-2 flex items-center gap-3 text-4xl sm:text-5xl ${adminSageTitle}`}>
          <MapPinned className="h-9 w-9 text-[#6d5710]" aria-hidden />
          Google Maps scraper
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#4d6358]">
          Runs <code className="text-[#203F30]">gosom/google-maps-scraper</code> via Docker on the machine hosting{" "}
          <code className="text-[#203F30]">npm run dev</code>. Production deploy on Cloudflare cannot run Docker — use
          local admin for crawls.
        </p>
      </div>

      <AdminGuideCallout title="Before you start">
        <ul className="list-disc space-y-1 pl-4">
          <li>Docker Desktop running</li>
          <li>First run may pull the scraper image (few minutes)</li>
          <li>Example: query <strong>wedding planner</strong>, location <strong>Bengaluru, India</strong></li>
        </ul>
      </AdminGuideCallout>

      <div className={`${adminSagePanelFlat} grid gap-6 p-5 shadow-[6px_6px_0_0_#203F30] sm:p-7 md:grid-cols-2`}>
        <label className="text-sm text-mist">
          Business type / search query
          <input
            type="text"
            className={input}
            placeholder="e.g. cafes, dental clinics, event planners"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="text-sm text-mist">
          Location
          <input
            type="text"
            className={input}
            placeholder="e.g. Bengaluru, Karnataka, India"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
        <label className="text-sm text-mist">
          Crawl depth
          <input
            type="number"
            min={1}
            max={5}
            className={input}
            value={depth}
            onChange={(e) => setDepth(Number(e.target.value) || 1)}
          />
        </label>
        <label className="text-sm text-mist">
          Email when complete (optional)
          <input
            type="email"
            className={input}
            placeholder="you@company.com"
            value={notifyEmail}
            onChange={(e) => setNotifyEmail(e.target.value)}
          />
        </label>
      </div>

      <button
        type="button"
        onClick={() => void startScrape()}
        disabled={isRunning || !query.trim() || !location.trim()}
        className="liquid-button inline-flex min-h-11 items-center gap-2 rounded-full px-6 py-2.5 text-[10px] font-bold uppercase tracking-wider disabled:opacity-50"
      >
        {isRunning ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
        {isRunning ? "Scraping…" : "Start scrape"}
      </button>

      {error ? <p className="rounded-xl border-2 border-[#b42318]/40 bg-[#F4F0DF] px-4 py-3 text-sm text-[#b42318]">{error}</p> : null}
      {notice ? <p className="rounded-xl border-2 border-[#76A77D] bg-[#DCE8DF] px-4 py-3 text-sm text-[#0B5A3D]">{notice}</p> : null}

      {results.length > 0 ? (
        <section className={adminSagePanelFlat}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#203F30]/15 px-4 py-4 sm:px-6">
            <div>
              <p className="font-royal text-[0.6rem] uppercase tracking-[0.2em] text-gold">Preview</p>
              <h2 className={`text-xl ${adminSageTitle}`}>
                First {results.length} of {resultCount} results
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void downloadCSV()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#203F30] bg-[#DCE8DF] px-4 text-[10px] font-bold uppercase tracking-wider text-[#203F30]"
            >
              <Download className="h-4 w-4" aria-hidden />
              Download full CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-[720px] w-full text-left text-sm">
              <thead className="bg-[#DCE8DF] font-royal text-[0.58rem] uppercase tracking-[0.16em] text-[#6d5710]">
                <tr>
                  {["Name", "Category", "Address", "Rating", "Phone"].map((h) => (
                    <th key={h} className="px-4 py-3 font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={`${r.name}-${r.phone}`} className="border-t border-[#203F30]/15 align-top">
                    <td className="px-4 py-3 text-[#203F30]">{r.name}</td>
                    <td className="px-4 py-3 text-[#4d6358]">{r.category || "—"}</td>
                    <td className="px-4 py-3 text-[#4d6358]">{r.address || "—"}</td>
                    <td className="px-4 py-3 text-[#4d6358]">{r.rating || "—"}</td>
                    <td className="px-4 py-3 text-[#4d6358]">{r.phone || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}