import Image from "next/image";
import Link from "next/link";
import {
  contactEmail,
  facebookUrl,
  gstin,
  instagramUrl,
  navigation,
  phoneDisplay,
  phoneTel,
  socialHandles,
  twitterUrl,
} from "@/lib/site";
import type { SiteGlobals } from "@/lib/site-globals-types";
import { whatsAppLink, WHATSAPP_GREETING } from "@/lib/whatsapp";

const utilityLinks = [
  { href: "/reserve", label: "Book / reserve" },
  { href: "/qr", label: "Event photos & QR" },
  { href: "/reviews", label: "Reviews" },
  { href: "/contact", label: "Contact" },
] as const;

export function Footer({ globals }: { globals: SiteGlobals }) {
  const email = globals.email?.trim() || contactEmail;
  const phone = globals.phone_display?.trim() || phoneDisplay;
  const telHref = phoneTel || `+91${phone.replace(/\D/g, "")}`;
  const instagram = globals.instagram_url?.trim() || instagramUrl;
  const linkedin = globals.linkedin_url?.trim();
  const waHref = whatsAppLink(WHATSAPP_GREETING);

  const primaryLinks = navigation.map((item) => ({ href: item.href, label: item.label }));

  return (
    <footer className="border-t border-[#C9A227]/20 bg-[#041A13] text-[#D7D8C9]">
      <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          <div>
            <Link href="/" className="inline-block">
              <Image src="/brand/visriva-logo.png" alt="Visriva" width={120} height={48} className="h-10 w-auto" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#9DA995]">{globals.footer_blurb}</p>
            <Link
              href="/quote"
              className="mt-6 inline-block text-sm font-semibold text-[#E5C158] underline underline-offset-4 transition hover:text-[#F4E29A]"
            >
              Plan your event
            </Link>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#C9A227]">Site</p>
            <ul className="mt-4 columns-1 gap-x-6 space-y-2.5 text-sm sm:columns-2">
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-[#F4F0DF]">
                    {link.label}
                  </Link>
                </li>
              ))}
              {utilityLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-[#F4F0DF]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#C9A227]">Studio</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href={`tel:${telHref.replace(/\s/g, "")}`} className="text-[#F4F0DF] transition hover:text-[#E5C158]">
                  {phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${email}`} className="transition hover:text-[#E5C158]">
                  {email}
                </a>
              </li>
              {globals.footer_location ? <li className="text-[#9DA995]">{globals.footer_location}</li> : null}
            </ul>
            <div className="mt-8">
              <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#C9A227]">Social</p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <a
                  href={instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Instagram ${globals.instagram_handle || socialHandles.instagram}`}
                  className="social-glass"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth={1.75} aria-hidden>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href={twitterUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Twitter ${socialHandles.twitter}`}
                  className="social-glass"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm1.805 17.52h2.039L6.115 2.25H4.074z" />
                  </svg>
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Facebook ${socialHandles.facebook}`}
                  className="social-glass"
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
                    <path d="M14 21v-7h-3.5V12H14v-2.5c0-2.5 1.5-3.9 3.8-3.9H19V5h-2.3C14.1 5 12 6.7 12 9.5V12H9v4h3v7z" />
                  </svg>
                </a>
                {linkedin ? (
                  <a href={linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="social-glass">
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
                      <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM4 8.48h3.88V21H4V8.48zm6.32 0H14v1.68h.05c.54-1.02 1.85-2.1 3.8-2.1 4.07 0 4.82 2.68 4.82 6.16V21h-3.88v-5.7c0-1.36-.03-3.1-1.89-3.1-1.89 0-2.18 1.48-2.18 3v5.8H10.32V8.48z" />
                    </svg>
                  </a>
                ) : null}
                {waHref ? (
                  <a href={waHref} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="social-glass">
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
                    </svg>
                  </a>
                ) : null}
              </div>
              <p className="mt-3 text-xs leading-5 text-[#9DA995]">
                {globals.instagram_handle || socialHandles.instagram} · {socialHandles.twitter} · {socialHandles.facebook}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-[#806B2D]/25 pt-6 text-xs text-[#8F9B89] sm:flex-row sm:items-center sm:justify-between">
          <p>{globals.footer_copyright}</p>
          <p className="sm:text-right">
            {gstin ? `GSTIN ${gstin}` : globals.footer_gst_note}
          </p>
        </div>
      </div>
    </footer>
  );
}