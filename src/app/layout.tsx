import type { Metadata } from "next";
import { headers } from "next/headers";
import { Cinzel, Cormorant_Garamond, DM_Sans, Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AdminLeanShell } from "@/components/layouts/AdminLeanShell";
import { SitePublicShell } from "@/components/layouts/SitePublicShell";
import { FAVICON_VERSION } from "@/lib/favicon-version";
import { isBareRoute } from "@/lib/bare-routes";
import { siteUrl } from "@/lib/site";
import { getSiteGlobals } from "@/lib/site-globals";

const faviconQs = `?v=${FAVICON_VERSION}`;

const outfit = Outfit({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-outfit", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cinzel", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-playfair", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-dm-sans", display: "swap" });

const title = "Visriva | Experiential stations for events in Bengaluru";
const description = "Create unforgettable event moments with photo experiences, AI-powered keepsakes, live merchandise, VR and interactive games. One team, end to end.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s | Visriva" },
  description,
  applicationName: "Visriva",
  keywords: ["event engagement Bengaluru", "AI photo booth Bangalore", "corporate event photo booth", "VR engagement events", "live event merchandise", "DTF t-shirt printing Bangalore"],
  openGraph: { type: "website", locale: "en_IN", url: siteUrl, siteName: "Visriva", title, description, images: [{ url: "/brand/visriva-logo.png", width: 800, height: 800, alt: "Visriva gold emblem and wordmark" }] },
  twitter: { card: "summary_large_image", title, description, images: ["/brand/visriva-logo.png"] },
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: `/brand/favicon-32.png${faviconQs}`, type: "image/png", sizes: "32x32" },
      { url: `/favicon.ico${faviconQs}`, sizes: "any" },
    ],
    apple: [{ url: `/brand/apple-touch-icon.png${faviconQs}`, type: "image/png", sizes: "180x180" }],
    shortcut: `/favicon.ico${faviconQs}`,
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const bare = isBareRoute(pathname);

  const adminFontClass = `${outfit.variable} ${cormorant.variable} ${cinzel.variable} h-full w-full overflow-x-clip antialiased`;
  const publicFontClass = `${adminFontClass} ${playfair.variable} ${dmSans.variable}`;

  if (bare) {
    return (
      <html lang="en-IN" className={adminFontClass}>
        <head>
          <link rel="icon" href={`/brand/favicon-32.png${faviconQs}`} type="image/png" sizes="32x32" />
          <link rel="shortcut icon" href={`/favicon.ico${faviconQs}`} />
          <link rel="apple-touch-icon" href={`/brand/apple-touch-icon.png${faviconQs}`} sizes="180x180" />
        </head>
        <body className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#DCE8DF] text-[#203F30] antialiased">
          <AdminLeanShell>{children}</AdminLeanShell>
        </body>
      </html>
    );
  }

  const globals = await getSiteGlobals();
  const { home_intro: homeIntro, site_theme: siteTheme } = globals;

  return (
    <html lang="en-IN" className={publicFontClass}>
      <head>
        <link rel="icon" href={`/brand/favicon-32.png${faviconQs}`} type="image/png" sizes="32x32" />
        <link rel="shortcut icon" href={`/favicon.ico${faviconQs}`} />
        <link rel="apple-touch-icon" href={`/brand/apple-touch-icon.png${faviconQs}`} sizes="180x180" />
      </head>
      <body className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#041A13] text-white antialiased">
        <SitePublicShell homeIntro={homeIntro} siteTheme={siteTheme}>
          {children}
        </SitePublicShell>
      </body>
    </html>
  );
}

