import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, DM_Sans, Outfit, Playfair_Display } from "next/font/google";
import { SiteThemeVars } from "@/components/SiteThemeVars";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { Suspense } from "react";
import { Navbar } from "@/components/Navbar";
import { VisualBuilderGate } from "@/components/visual-builder/VisualBuilderGate";
import { FooterServer } from "@/components/FooterServer";
import { SiteFooterWrapper } from "@/components/SiteFooterWrapper";
import { EditMainPad } from "@/components/EditMainPad";
import { ScrollTouchRecovery } from "@/components/ScrollTouchRecovery";
import { VisrivaHomeChromeRelease } from "@/components/VisrivaHomeChromeRelease";
import { VisrivaHomeIntro } from "@/components/VisrivaHomeIntro";
import { VisrivaIntroBootScript } from "@/components/VisrivaIntroBootScript";
import { VisrivaIntroStaticShell } from "@/components/VisrivaIntroStaticShell";
import { AnalyticsBoot } from "@/components/AnalyticsBoot";
import { AnalyticsScripts } from "@/components/AnalyticsScripts";
import { GoogleAnalyticsConsent } from "@/components/GoogleAnalyticsConsent";
import { WhatsAppBubble } from "@/components/WhatsAppBubble";
import { siteUrl } from "@/lib/site";
import { getSiteGlobals } from "@/lib/site-globals";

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
  icons: { icon: "/brand/visriva-logo.png", apple: "/brand/visriva-logo.png" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const globals = await getSiteGlobals();
  const { home_intro: homeIntro, site_theme: siteTheme } = globals;

  return (
    <html
      lang="en-IN"
      className={`${outfit.variable} ${cormorant.variable} ${cinzel.variable} ${playfair.variable} ${dmSans.variable} h-full w-full overflow-x-clip antialiased`}
    >
      <head>
        <VisrivaIntroBootScript enabled={homeIntro.enabled} />
        <SiteThemeVars theme={siteTheme} />
        <AnalyticsScripts />
      </head>
      <body className="flex min-h-screen w-full flex-col overflow-x-clip bg-[#041A13] text-white antialiased">
        <VisrivaIntroStaticShell config={homeIntro} />
        <AnalyticsBoot />
        <Suspense fallback={null}><GoogleAnalyticsConsent /></Suspense>
        <ScrollTouchRecovery />
        <VisrivaHomeChromeRelease />
        <Suspense fallback={null}>
          <VisrivaHomeIntro config={homeIntro} />
        </Suspense>
        <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-white">Skip to content</a>
        <JsonLd />
        <VisualBuilderGate>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <main id="content" className="flex min-h-0 w-full flex-1 flex-col">
            <EditMainPad>{children}</EditMainPad>
          </main>
        </VisualBuilderGate>
        <SiteFooterWrapper className="shrink-0">
          <Suspense fallback={null}>
            <FooterServer />
          </Suspense>
          <WhatsAppBubble />
        </SiteFooterWrapper>
      </body>
    </html>
  );
}

