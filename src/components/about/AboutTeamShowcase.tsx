import Image from "next/image";
import type { AboutTeamMember } from "@/lib/about-content-types";
import { editorialShadowGutter } from "@/lib/editorial-ui";

export function AboutTeamShowcase({
  kicker,
  title,
  intro,
  founder,
  team,
}: {
  kicker: string;
  title: string;
  intro: string;
  founder: AboutTeamMember | null;
  team: AboutTeamMember[];
}) {
  const f = founder;
  return (
    <section className="border-t border-[#203F30]/10 bg-[#E8EDE4] px-4 py-16 sm:px-6 sm:py-20 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <p className="section-kicker">{kicker}</p>
        <h2 className="display-heading mt-3 text-[clamp(2rem,4vw,3rem)] text-[#244936]">{title}</h2>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#617768]">{intro}</p>

        {f ? (
          <article className={`mt-10 ${editorialShadowGutter}`}>
            <div className="grid overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_8px_0_0_#203F30] lg:grid-cols-[minmax(0,380px)_1fr]">
              <div className="relative min-h-[280px] bg-[#DCE9D8] lg:min-h-full">
                {f.image_url ? (
                  <Image src={f.image_url} alt={f.image_alt || f.name} fill className="object-cover" sizes="(min-width:1024px) 380px, 100vw" />
                ) : (
                  <div className="flex h-full min-h-[280px] items-center justify-center font-display text-4xl text-[#8B9A8B]">{f.name.slice(0, 1)}</div>
                )}
              </div>
              <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-10">
                <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#9A843A]">Founder</p>
                <h3 className="display-heading mt-2 text-4xl text-[#244936] sm:text-5xl">{f.name}</h3>
                <p className="mt-1 font-display text-lg text-[#947D34]">{f.designation}</p>
                <p className="mt-5 text-base leading-7 text-[#617768]">{f.bio}</p>
              </div>
            </div>
          </article>
        ) : null}

        {team.length ? (
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <li key={member.id} className={`min-w-0 ${editorialShadowGutter}`}>
                <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-[#203F30] bg-white shadow-[6px_6px_0_0_#203F30]">
                  <div className="relative aspect-[4/5] bg-[#DCE9D8] sm:aspect-[5/6]">
                    {member.image_url ? (
                      <Image
                        src={member.image_url}
                        alt={member.image_alt || member.name}
                        fill
                        className="object-cover"
                        sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-display text-5xl text-[#8B9A8B]">{member.name.slice(0, 1)}</div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col px-5 py-6">
                    <h4 className="font-display text-2xl text-[#244936]">{member.name}</h4>
                    <p className="mt-1 text-sm font-semibold uppercase tracking-[.12em] text-[#947D34]">{member.designation}</p>
                    <p className="mt-3 flex-1 text-sm leading-6 text-[#617768]">{member.bio}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}