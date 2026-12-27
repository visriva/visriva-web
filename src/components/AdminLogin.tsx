"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Eye, EyeOff, Lock } from "lucide-react";

export function AdminLogin() {
  const router = useRouter();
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
    router.refresh();
    router.push("/admin");
  }

  return (
    <div className="admin-sage-shell relative flex min-h-[100svh] items-center justify-center bg-[linear-gradient(180deg,#DCE8DF_0%,#E4EFE7_38%,#DCE8DF_100%)] px-4 py-16">
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-8 shadow-[8px_8px_0_0_#203F30] sm:p-10">
          <div className="flex items-center gap-4">
            <Image src="/brand/visriva-logo.png" alt="Visriva" width={52} height={52} className="h-12 w-auto" priority />
            <div>
              <p className="font-royal text-[0.58rem] uppercase tracking-[0.32em] text-[#6d5710]">Visriva studio</p>
              <h1 className="font-display text-3xl leading-tight text-[#203F30]">Admin console</h1>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#4d6358]">
            Password-protected workspace for leads, website CMS, galleries, and inventory. Not indexed by search engines.
          </p>

          <form onSubmit={submit} className="mt-8">
            <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#6d5710]" htmlFor="admin-password">
              Studio password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4d6358]" aria-hidden />
              <input
                id="admin-password"
                className="field w-full rounded-xl py-3.5 pl-10 pr-11 text-sm"
                type={show ? "text" : "password"}
                inputMode="numeric"
                autoComplete="current-password"
                placeholder="Enter password"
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
            {error ? (
              <p className="mt-3 rounded-lg border-2 border-[#C9A227] bg-[#F4F0DF] px-3 py-2 text-sm text-[#6d5710]" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={pending || !password}
              className="liquid-button mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Signing in…" : "Sign in"}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-[#4d6358]">
          <Link href="/" className="text-[#203F30] underline decoration-[#C9A227] underline-offset-4 hover:text-[#0B5A3D]">
            Back to visriva.com
          </Link>
        </p>
      </div>
    </div>
  );
}