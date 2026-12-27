import { AboutMediaStudioSection } from "@/components/about/AboutMediaStudioSection";
import { AboutTeamShowcase } from "@/components/about/AboutTeamShowcase";
import { AboutWorkLog } from "@/components/about/AboutWorkLog";
import { PageHero } from "@/components/PageHero";
import { LiquidButton } from "@/components/ui/LiquidButton";
import type { AboutPageContent, AboutSectionId } from "@/lib/about-content-types";
import { sortTeamMembers } from "@/lib/about-content-types";
import { editorialShadowGutter } from "@/lib/editorial-ui";
import { sortSections, type PageLayoutState } from "@/lib/page-section-layout";

type WebsiteAboutPage = {
  eyebrow?: string;
  hero_title?: string;
  hero_accent?: string;
  hero_description?: string;
  hero_image?: string;
  hero_alt?: string;
} | null;

export function AboutPageView({
  about,
  layout,
  pageContent,
}: {
  about: AboutPageContent;
  layout: PageLayoutState;
  pageContent: WebsiteAboutPage;
}) {
  const teamSorted = sortTeamMembers(about.team);
  const founder = teamSorted.find((m) => m.is_founder) ?? null;
  const teamGrid = founder ? teamSorted.filter((m) => m.id !== founder.id) : teamSorted;

  const blocks: Record<AboutSectionId, React.ReactNode> = {
    hero: (
      <div className="bg-gradient-to-b from-[#DCE9D8] to-[#E8EDE4]">
        <PageHero
          kicker={about.hero_kicker}
          title={about.hero_title}
          lede={about.hero_lede}
          image={about.hero_image}
          alt={about.hero_alt}
          pageContent={pageContent}
        />
      </div>
    ),
    pillars: (
      <section className="px-4 py-14 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-[1280px]">
          <p className="section-kicker">{about.pillars_kicker}</p>
          <ul className="mt-8 grid gap-5 lg:grid-cols-3">
            {about.pillars.map((pillar) => (
              <li key={pillar.title} className={`min-w-0 ${editorialShadowGutter}`}>
                <article className="h-full rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-6 shadow-[6px_6px_0_0_#203F30] sm:p-7">
                  <h2 className="font-display text-2xl text-[#244936] sm:text-3xl">{pillar.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-[#617768]">{pillar.body}</p>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ),
    team: (
      <AboutTeamShowcase
        kicker={about.team_kicker}
        title={about.team_title}
        intro={about.team_intro}
        founder={founder}
        team={teamGrid}
      />
    ),
    media_studio: <AboutMediaStudioSection studio={about.studio} />,
    work_log: (
      <AboutWorkLog
        kicker={about.work_kicker}
        title={about.work_title}
        intro={about.work_intro}
        entries={about.work_log}
      />
    ),
    cta: (
      <section className="px-4 pb-20 pt-4 sm:px-6 lg:px-10">
        <div
          className={`mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-6 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] px-7 py-10 sm:flex-row sm:items-center sm:px-10 ${editorialShadowGutter}`}
        >
          <div>
            <p className="section-kicker">Plan with us</p>
            <h2 className="display-heading mt-2 text-3xl text-[#244936] sm:text-4xl">Bring the floor standard to your date.</h2>
          </div>
          <LiquidButton href="/quote" variant="solid" className="px-7 py-4 text-[10px] font-bold tracking-[.14em]">
            Start event brief
          </LiquidButton>
        </div>
      </section>
    ),
  };

  return (
    <main className="bg-[#E8EDE4] text-[#203F30]">
      {sortSections(layout.sections)
        .filter((slot) => slot.visible)
        .map((slot) => (
          <div key={slot.id}>{blocks[slot.id as AboutSectionId]}</div>
        ))}
    </main>
  );
}