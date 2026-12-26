import Link from "next/link";
import { Reveal } from "@/components/Reveal";

const sectionClass = "border-t border-[#CBDCC7] bg-[#F8F7EF] px-5 py-14 sm:px-8 lg:px-12";
const cardClass = "rounded-2xl border border-[#C9A227]/25 bg-[#E7EFE3] p-6 sm:p-8";

export function PhotoBoothAuthoritySections() {
  return (
    <>
      <section id="wedding-photo-booth" aria-labelledby="wedding-photo-booth-heading" className={sectionClass}>
        <div className="mx-auto max-w-[900px]">
          <Reveal>
            <p className="section-kicker">Wedding photo booth</p>
            <h2 id="wedding-photo-booth-heading" className="display-heading mt-4 text-3xl text-[#244936] sm:text-4xl">
              Wedding photo booths across Bengaluru &amp; India
            </h2>
            <p className="mt-5 text-base leading-8 text-[#617768] sm:text-lg">
              Visriva runs <strong className="font-semibold text-[#244936]">wedding photo booth</strong> rentals for Haldi, Sangeet,
              Reception, and Cocktail Night — with custom couple monograms, guestbook strip prints, and ~11-second 2×6 photo booth
              strips so families and friends leave with a printed memory the same evening.
            </p>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { title: "Haldi & Sangeet", body: "Bright backdrops and fast queues for color-heavy ceremonies and dance floors." },
              { title: "Reception & cocktail", body: "Evening lighting, couple monograms on strips, and guestbook layouts for formal nights." },
              { title: "Custom monograms", body: "Names, wedding hashtags, and bilingual copy on every photo booth print template." },
              { title: "Guestbook prints", body: "Duplicate strips for albums plus instant handouts — no USB delays." },
            ].map((item, index) => (
              <li key={item.title} className={cardClass}>
                <Reveal delay={80 + index * 70}>
                  <h3 className="font-display text-xl text-[#294937]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#617768]">{item.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="corporate-photo-booth" aria-labelledby="corporate-photo-booth-heading" className={`${sectionClass} bg-[#E7EFE3]`}>
        <div className="mx-auto max-w-[900px]">
          <Reveal>
            <p className="section-kicker">Corporate photo booth</p>
            <h2 id="corporate-photo-booth-heading" className="display-heading mt-4 text-3xl text-[#244936] sm:text-4xl">
              Corporate photo booth for summits, launches & offsites
            </h2>
            <p className="mt-5 text-base leading-8 text-[#617768] sm:text-lg">
              Our <strong className="font-semibold text-[#244936]">corporate photo booth</strong> line supports Annual Days, tech
              summits, product launches, and leadership offsites — custom brand overlays, instant QR sharing galleries, and
              high-volume throughput sized for 200–1,000+ delegates on ORR, Whitefield, and pan-India roadshows.
            </p>
          </Reveal>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              { title: "Annual Days & town halls", body: "Branded strips, mascot overlays, and queue hosts for all-hands guest counts." },
              { title: "Tech summits & expos", body: "Multiple templates, partner co-branding, and fast reprints between sessions." },
              { title: "Product launches", body: "Campaign artwork on strips, QR downloads for social, and optional AI booth pairing." },
              { title: "Offsites & hospitality", body: "Compact 8×8 ft layouts for resort lawns and hotel pre-function areas." },
            ].map((item, index) => (
              <li key={item.title} className={cardClass}>
                <Reveal delay={80 + index * 70}>
                  <h3 className="font-display text-xl text-[#294937]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#617768]">{item.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="photo-booth-formats" aria-labelledby="photo-booth-formats-heading" className={sectionClass}>
        <div className="mx-auto max-w-[900px]">
          <Reveal>
            <p className="section-kicker">Photo booth formats</p>
            <h2 id="photo-booth-formats-heading" className="display-heading mt-4 text-3xl text-[#244936] sm:text-4xl">
              Photo booth rental formats
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#617768] sm:text-base">
              Mix and match capture and print types under one <strong className="font-semibold text-[#244936]">photo booth rental</strong>{" "}
              brief — all hosted by Visriva operators in Bengaluru with travel across India.
            </p>
          </Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "DSLR studio photo booth",
                body: "Sharp pro lighting and DSLR capture with instant dye-sub strips — ideal for wedding receptions and gala dinners.",
              },
              {
                title: "Open-air iPad photo booth",
                body: "Lightweight open-air layout for lawns and atriums; guests tap, pose, and collect 2×6 strips in ~11 seconds.",
              },
              {
                title: "AI photo booth",
                body: (
                  <>
                    Real-time style transforms with brand themes — see our{" "}
                    <Link href="/services/ai-photo-booth" className="font-medium text-[#5C7A35] underline decoration-[#C9A227]/50 underline-offset-4">
                      AI photo booth rental
                    </Link>{" "}
                    page for India-wide options.
                  </>
                ),
              },
              {
                title: "Instant strip & 4×6 prints",
                body: "Classic 2×6 photo booth strips plus optional 4×6 portraits for guestbooks, albums, and corporate handouts.",
              },
            ].map((item, index) => (
              <Reveal key={item.title} delay={80 + index * 70}>
                <article className={cardClass}>
                  <h3 className="font-display text-xl text-[#294937]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#617768]">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}