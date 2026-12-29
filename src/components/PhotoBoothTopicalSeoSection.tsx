import Link from "next/link";

const linkClass = "font-medium text-[#5C7A35] underline decoration-[#C9A227]/50 underline-offset-4 transition hover:text-[#244936]";

/** Practical, visible planning guidance for customers comparing local booth rentals. */
export function PhotoBoothTopicalSeoSection() {
  return (
    <section aria-labelledby="photo-booth-topical-heading" className="border-t border-[#CBDCC7] bg-[#F8F7EF] px-5 py-14 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[900px]">
        <h2 id="photo-booth-topical-heading" className="display-heading text-3xl text-[#244936] sm:text-4xl">
          How to choose the best photo booth for your event in Bangalore
        </h2>
        <p className="mt-5 text-base leading-8 text-[#3d5245] sm:text-lg">
          The right photo booth depends on your audience, event duration, venue, branding and the keepsake guests should receive. Visriva Live Station is based in Bengaluru and hosts photography experiences with on-site operators, event-specific designs and instant print options.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[
            { title: "DSLR photo booth", body: "Choose DSLR capture for a studio-style photo moment at a corporate gala or wedding reception, with professional lighting and instant photo strip options." },
            { title: "iPad photo booth", body: "A compact, approachable setup for guests to capture photos. Compare digital delivery, print allowances, booth hours and operator inclusions before booking." },
            { title: "AI photo booth", body: "Creatively styled guest portraits that can reflect an event theme or brand. Confirm theme approval, digital delivery and optional physical prints." },
            { title: "Instant printing", body: "Guests can take home a custom photo strip. An approximately 11-second printer cycle is not the same as a complete guest session: posing, capture and handoff affect total throughput." },
          ].map((item) => (
            <article key={item.title} className="rounded-2xl border border-[#CBDCC7] bg-[#E7EFE3] p-6">
              <h3 className="font-display text-xl text-[#294937]">{item.title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#617768]">{item.body}</p>
            </article>
          ))}
        </div>
        <h3 className="mt-8 font-display text-2xl text-[#294937]">Corporate events and weddings</h3>
        <p className="mt-3 text-base leading-8 text-[#617768]">
          For a corporate activation, discuss branded templates, guest flow, full-day hours and whether additional stations are needed. For a wedding, consider personalised frames, guestbook formats and the moments when guests are most likely to use the booth. Visriva can also pair photography with <Link href="/services/magnet-station" className={linkClass}>live fridge magnets</Link> or <Link href="/services/keychain-station" className={linkClass}>keychain printing</Link>.
        </p>
        <h3 className="mt-8 font-display text-2xl text-[#294937]">Compare your rental quote</h3>
        <p className="mt-3 text-base leading-8 text-[#617768]">
          Check the capture type, booked hours, print quota or unlimited-print package, digital output, crew, customisation, setup space, GST and transport. Share the venue, date and guest count so the crew can recommend a realistic station plan. Browse our <Link href="/rate-card" className={linkClass}>rate card</Link>, <Link href="/gallery" className={linkClass}>event gallery</Link>, <Link href="/reviews" className={linkClass}>customer reviews</Link> and <Link href="/client-requirements" className={linkClass}>venue requirements</Link>, or <Link href="/quote" className={linkClass}>request an event quote</Link>.
        </p>
        <p className="mt-4 text-sm leading-7 text-[#617768]">
          Planning an AI activation instead? See our <Link href="/services/ai-photo-booth" className={linkClass}>AI photo booth rental in Bengaluru</Link> for theme and output options.
        </p>
      </div>
    </section>
  );
}
