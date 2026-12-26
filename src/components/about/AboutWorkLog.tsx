import Image from "next/image";
import type { AboutWorkLogEntry } from "@/lib/about-content-types";
import { editorialShadowGutter } from "@/lib/editorial-ui";

function formatLogDate(iso: string) {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function AboutWorkLog({
  kicker,
  title,
  intro,
  entries,
}: {
  kicker: string;
  title: string;
  intro: string;
  entries: AboutWorkLogEntry[];
}) {
  return (
    <section className="bg-[#F5F0DF] px-4 py-16 sm:px-6 sm:py-20 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-kicker">{kicker}</p>
            <h2 className="display-heading mt-3 text-[clamp(2rem,4vw,3rem)] text-[#244936]">{title}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[#617768]">{intro}</p>
          </div>
          <p className="shrink-0 rounded-full border border-[#203F30]/20 bg-white/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#617768]">
            Updated from studio admin
          </p>
        </div>

        {entries.length === 0 ? (
          <p className="mt-10 rounded-2xl border-2 border-dashed border-[#C6D7C1] bg-[#F8F7EF] p-8 text-sm text-[#6A806E]">
            Daily progress posts will appear here once your team adds them in Admin → Website.
          </p>
        ) : (
          <ol className="mt-10 space-y-5">
            {entries.map((entry) => (
              <li key={entry.id} className={editorialShadowGutter}>
                <article className="grid gap-0 overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[6px_6px_0_0_#203F30] md:grid-cols-[minmax(0,1fr)_minmax(0,240px)]">
                  <div className="px-6 py-6 sm:px-8 sm:py-8">
                    <time dateTime={entry.date_iso} className="text-[10px] font-bold uppercase tracking-[.16em] text-[#9A843A]">
                      {formatLogDate(entry.date_iso)}
                    </time>
                    <h3 className="mt-2 font-display text-2xl text-[#244936] sm:text-[1.65rem]">{entry.title}</h3>
                    {entry.body ? <p className="mt-3 text-sm leading-7 text-[#617768] sm:text-base">{entry.body}</p> : null}
                  </div>
                  {entry.image_url ? (
                    <div className="relative min-h-[200px] border-t border-[#203F30]/12 bg-[#DCE9D8] md:min-h-full md:border-l md:border-t-0">
                      <Image src={entry.image_url} alt={entry.image_alt || entry.title} fill className="object-cover" sizes="240px" />
                    </div>
                  ) : null}
                </article>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}