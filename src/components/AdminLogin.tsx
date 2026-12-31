"use client";

import Link from "next/link";
import { SITE_ICONS, siteIconHref } from "@/lib/site-icons";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      if (response.status === 503) {
        setError(
          payload.error ||
            "Admin is not configured on this server. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (Cloudflare secrets or .env.local), then reload.",
        );
      } else if (response.status === 401) {
        setError(payload.error || "That password does not match. On production use the Worker ADMIN_PASSWORD secret.");
      } else {
        setError(payload.error || "Could not sign in.");
      }
      setPending(false);
      return;
    }
    // Full navigation so the new httpOnly cookie is always sent on the next request (SPA push can race refresh).
    window.location.assign("/admin");
  }

  return (
    <div className="admin-sage-shell relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#DCE8DF_0%,#E4EFE7_38%,#DCE8DF_100%)] px-4 py-12">
      <div className="admin-auth-hero-grid pointer-events-none absolute inset-0 opacity-[0.35]" aria-hidden />

      <div className="relative z-10 w-full max-w-[26rem]">
        <div className="mb-8 text-center">
          {/* Plain img: master favicon is transparent; avoid Next image box + apple-touch opaque tile */}
          <img
            src={siteIconHref(SITE_ICONS.png32)}
            alt="Visriva"
            width={64}
            height={64}
            className="mx-auto h-16 w-16 object-contain"
            decoding="async"
          />
          <p className="mt-4 text-[0.62rem] font-semibold uppercase tracking-[0.28em] text-[#D4AF37]">
            Website CMS &amp; studio ops
          </p>
        </div>

        <div className="relative w-full rounded-2xl border-2 border-[#C9A227] bg-[#F8F7EF] p-7 shadow-[8px_8px_0_0_#203F30] sm:p-8">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-[#6d5710]">Studio admin login</p>
          <h1 className="font-display mt-1 text-[1.65rem] font-medium italic leading-tight tracking-tight text-[#203F30]">
            Log in
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4d6358]">
            Password-protected workspace for leads, CMS, galleries, and inventory. Not indexed by search engines.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <label className="block" htmlFor="admin-password">
              <span className="admin-auth-label">Password</span>
              <div className="relative mt-1">
                <input
                  id="admin-password"
                  className="admin-auth-input pr-12"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Your studio password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[#4d6358] hover:bg-[#DCE8DF]"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error ? (
              <p
                className="rounded-xl border-2 border-[#b42318]/30 bg-[#fef3f2] px-3 py-2 text-sm font-medium text-[#b42318]"
                role="alert"
              >
                {error}
              </p>
            ) : null}

            <button type="submit" className="admin-auth-btn mt-1 w-full" disabled={pending || !password.trim()}>
              {pending ? "Signing in…" : "Log in"}
            </button>
          </form>
        </div>

        <p className="mt-5 text-center text-[0.65rem] uppercase tracking-[0.2em] text-[#B8C2B4]">
          Visriva studio admin · internal
        </p>
        <p className="mt-3 text-center text-sm text-[#B8C2B4]">
          <Link href="/" className="font-semibold text-[#203F30] underline decoration-[#C9A227] underline-offset-4 hover:text-[#0B5A3D]">
            Back to visriva.com
          </Link>
        </p>
      </div>
    </div>
  );
}