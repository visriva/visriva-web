"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MobileDesignDrawer } from "@/components/framer-ui";
import { ISLAND_SPRING, NAVBAR_GLASS_IDLE, NAVBAR_GLASS_SCROLLED } from "@/components/framer-ui/motion";
import { useVisualBuilderOptional } from "@/components/visual-builder/VisualBuilderProvider";
import { useStudioOptional } from "@/components/studio/StudioRuntimeProvider";
import { contactEmail, instagramUrl, navigation, phoneDisplay, socialHandles } from "@/lib/site";
import { whatsAppLink, WHATSAPP_GREETING } from "@/lib/whatsapp";

const HIDE_PREFIXES = ["/admin", "/qr", "/docforclient", "/docforreview"] as const;
const INSTAGRAM = instagramUrl;
const EXPERIENCE_PATHS = ["/photo-booths", "/ai-merchandise", "/games-vr"] as const;

const DESKTOP_LINKS = [
  {
    href: "/#experiences",
    label: "Experiences",
    match: (p: string) => p === "/" || EXPERIENCE_PATHS.some((segment) => p.startsWith(segment)),
  },
  { href: "/rate-card", label: "Rate card", match: (p: string) => p.startsWith("/rate-card") },
  { href: "/gallery", label: "Gallery", match: (p: string) => p.startsWith("/gallery") },
  { href: "/reviews", label: "Reviews", match: (p: string) => p.startsWith("/reviews") },
  { href: "/about", label: "About", match: (p: string) => p.startsWith("/about") },
] as const;

const planCtaClass =
  "shrink-0 items-center justify-center gap-1 rounded-full bg-[#C9A227] px-3 py-2 text-[9px] font-bold uppercase tracking-[.13em] text-[#051C15] transition hover:bg-[#D4AF37] lg:px-4 lg:py-2.5 lg:text-[10px]";

function navLinkClass(active: boolean) {
  return active
    ? "text-[#F5E6B8]"
    : "text-[#E9E1C4]/75 hover:text-white";
}

export function Navbar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");

  const vb = useVisualBuilderOptional();
  const studio = useStudioOptional();
  const editorChrome = Boolean(vb?.editorOn && !studio?.isStudioMode);
  const hidden = HIDE_PREFIXES.some((p) => pathname.startsWith(p));
  const waHref = whatsAppLink(WHATSAPP_GREETING);

  const links = useMemo(
    () =>
      navigation.flatMap((item) =>
        item.children
          ? item.children.map((child) => ({ href: child.href, label: child.label, note: child.note }))
          : [{ href: item.href, label: item.label, note: "" }],
      ),
    [],
  );
  const results = links.filter((item) => (item.label + " " + item.note).toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    setOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) {
      document.body.dataset.menu = "closed";
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.menu = "open";
    return () => {
      document.body.style.overflow = prev;
      document.body.dataset.menu = "closed";
    };
  }, [open]);

  if (hidden) return null;

  const shell = [
    "pointer-events-auto w-full rounded-full border px-3 py-2 lg:px-5",
    scrolled ? NAVBAR_GLASS_SCROLLED : NAVBAR_GLASS_IDLE,
  ].join(" ");

  const searchBtn = (
    <button
      type="button"
      aria-label="Search"
      aria-expanded={searchOpen}
      onClick={() => {
        setSearchOpen((v) => !v);
        setQuery("");
      }}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F8F7EF] text-[#0A3326] transition sm:h-9 sm:w-9 ${
        searchOpen ? "ring-2 ring-[#C9A227]/40" : "hover:ring-1 hover:ring-[#C9A227]/35"
      }`}
    >
      <Search className="h-4 w-4" strokeWidth={2} aria-hidden />
    </button>
  );

  const planLink = (
    <Link href="/quote" className={`${planCtaClass} inline-flex`} aria-label="Plan event">
      <span className="lg:hidden">Plan</span>
      <span className="hidden lg:inline">Plan event</span>
      <ArrowUpRight className="h-3 w-3 shrink-0 lg:h-3.5 lg:w-3.5" aria-hidden />
    </Link>
  );

  return (
    <>
      <header
        aria-hidden={open ? true : undefined}
        className={`pointer-events-none sticky z-[100] mx-auto w-full max-w-[1500px] px-3 pt-2 sm:px-6 sm:pt-3 ${editorChrome ? "top-12" : "top-0"} ${
          open ? "max-lg:invisible max-lg:pointer-events-none" : ""
        }`}
      >
        <div className={shell}>
          {/* Mobile: menu · logo (center) · search · plan */}
          <div className="flex items-center gap-2 lg:hidden">
            <motion.button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setOpen(true);
              }}
              aria-label="Menu"
              aria-expanded={open}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              transition={ISLAND_SPRING}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#E5C158] ring-1 ring-[#C9A227]/35 transition hover:bg-white/5 sm:h-9 sm:w-9"
            >
              <Menu className="h-4 w-4" strokeWidth={2} aria-hidden />
            </motion.button>

            <Link href="/" aria-label="Visriva home" className="flex min-w-0 flex-1 justify-center">
              <Image
                src="/brand/visriva-logo.png"
                alt=""
                width={44}
                height={44}
                priority
                className="h-10 w-10 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] sm:h-11 sm:w-11"
              />
            </Link>

            <div className="flex shrink-0 items-center gap-1.5">
              {searchBtn}
              {planLink}
            </div>
          </div>

          {/* Desktop */}
          <div className="hidden items-center justify-between gap-6 lg:flex">
          <Link href="/" aria-label="Visriva home" className="flex min-w-0 items-center gap-2">
            <Image
              src="/brand/visriva-logo.png"
              alt=""
              width={40}
              height={40}
              priority
              className="h-9 w-9 shrink-0 object-contain"
            />
            <span className="truncate font-display text-xl text-white">visriva</span>
          </Link>

          <nav className="flex flex-1 items-center justify-center gap-8" aria-label="Primary">
            {DESKTOP_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[11px] font-semibold uppercase tracking-[.14em] transition ${navLinkClass(item.match(pathname))}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {searchBtn}
            {planLink}
          </div>
          </div>
        </div>

        {searchOpen ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="pointer-events-auto mt-2 rounded-xl border border-[#C9A227]/25 bg-[#041A13]/95 p-4 backdrop-blur-xl"
          >
            <label htmlFor="site-search" className="sr-only">
              Search
            </label>
            <input
              id="site-search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stations & pages…"
              className="w-full rounded-lg border border-white/10 bg-[#0A1A14] px-3 py-2.5 text-sm text-[#F4F0DF] outline-none focus:border-[#C9A227]"
            />
            {results.length ? (
              <ul className="mt-2 space-y-0.5">
                {results.slice(0, 8).map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSearchOpen(false)}
                      className="block rounded-lg px-2 py-2 text-sm text-[#E9E1C4] hover:bg-white/5 hover:text-[#F5E6B8]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : query ? (
              <p className="mt-2 text-xs text-[#9DA995]">No matches.</p>
            ) : null}
          </motion.div>
        ) : null}
      </header>

      <MobileDesignDrawer
        open={open}
        onClose={() => setOpen(false)}
        footer={
          <div className="space-y-3">
            <Link href="/quote" onClick={() => setOpen(false)} className={`${planCtaClass} inline-flex w-full justify-center py-3`}>
              Plan your event
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
            <p className="text-center text-xs text-[#9DA995]">
              <a href={`mailto:${contactEmail}`} className="hover:text-[#E5C158]">
                {contactEmail}
              </a>
              {waHref ? (
                <>
                  {" · "}
                  <a href={waHref} target="_blank" rel="noreferrer" className="hover:text-[#E5C158]">
                    {phoneDisplay}
                  </a>
                </>
              ) : null}
            </p>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer" className="block text-center text-xs text-[#9DA995] hover:text-[#E5C158]">
              {socialHandles.instagram}
            </a>
          </div>
        }
      />
    </>
  );
}