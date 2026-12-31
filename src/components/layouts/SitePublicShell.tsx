import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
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
import { SiteThemeVars } from "@/components/SiteThemeVars";
import type { HomeIntroView } from "@/lib/home-intro-config";
import type { SiteTheme } from "@/lib/site-theme-types";

export function SitePublicShell({
  homeIntro,
  siteTheme,
  children,
}: {
  homeIntro: HomeIntroView;
  siteTheme: SiteTheme;
  children: React.ReactNode;
}) {
  return (
    <>
      <VisrivaIntroBootScript enabled={homeIntro.enabled} />
      <SiteThemeVars theme={siteTheme} />
      <AnalyticsScripts />
      <VisrivaIntroStaticShell config={homeIntro} />
      <AnalyticsBoot />
      <Suspense fallback={null}>
        <GoogleAnalyticsConsent />
      </Suspense>
      <ScrollTouchRecovery />
      <VisrivaHomeChromeRelease />
      <Suspense fallback={null}>
        <VisrivaHomeIntro config={homeIntro} />
      </Suspense>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-5 focus:py-3 focus:text-white"
      >
        Skip to content
      </a>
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
    </>
  );
}