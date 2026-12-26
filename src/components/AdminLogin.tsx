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
      setError(payload.error || "Could not sign in.");
      setPending(false);
      return;
    }
    router.refresh();
  }

  return (
    <div className="relative flex min-h-[calc(100svh-2rem)] items-center justify-center px-4 py-16">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#0B5A3D40,transparent_55%),radial-gradient(ellipse_at_bottom_right,#C9A22718,transparent_45%)]" />
      <div className="relative w-full max-w-[420px]">
        <div className="rounded-2xl border border-[#C9A227]/35 bg-[#07261C]/90 p-8 shadow-[0_32px_80px_rgba(0,0,0,.45)] backdrop-blur-xl sm:p-10">
          <div className="flex items-center gap-4">
            <Image src="/brand/visriva-logo.png" alt="Visriva" width={52} height={52} className="h-12 w-auto" priority />
            <div>
              <p className="font-royal text-[0.58rem] uppercase tracking-[0.32em] text-[#E5C158]">Visriva studio</p>
              <h1 className="font-display text-3xl leading-tight text-[#F4F0DF]">Admin console</h1>
            </div>
          </div>
          <p className="mt-5 text-sm leading-relaxed text-[#9BA89E]">
            Password-protected workspace for leads, website CMS, galleries, and inventory. Not indexed by search engines.
          </p>

          <form onSubmit={submit} className="mt-8">
            <label className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#C4CBB8]" htmlFor="admin-password">
              Studio password
            </label>
            <div className="relative mt-2">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E7F74]" aria-hidden />
              <input
                id="admin-password"
                className="w-full rounded-xl border border-[#C9A227]/35 bg-[#041A13]/80 py-3.5 pl-10 pr-11 text-sm text-[#F4F0DF] outline-none ring-0 transition placeholder:text-[#5C6F61] focus:border-[#E5C158] focus:shadow-[0_0_0_3px_rgba(201,162,39,0.15)]"
                type={show ? "text" : "password"}
                inputMode="numeric"
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-[#9BA89E] hover:bg-white/5 hover:text-[#F4F0DF]"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {error ? (
              <p className="mt-3 rounded-lg border border-[#E5C158]/35 bg-[#C9A227]/10 px-3 py-2 text-sm text-[#F5E6B8]" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={pending || !password}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#C9A227] py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#051C15] transition hover:bg-[#E5C158] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Signing in…" : "Sign in"}
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </button>
          </form>
        </div>
        <p className="mt-6 text-center text-xs text-[#6E7F74]">
          <Link href="/" className="text-[#C4CBB8] underline decoration-[#C9A227]/40 underline-offset-4 hover:text-[#F4F0DF]">
            Back to visriva.com
          </Link>
        </p>
      </div>
    </div>
  );
}