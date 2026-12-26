import Link from "next/link";

export function AiPhotoBoothTopicalSeoSection() {
  return (
    <section
      aria-labelledby="ai-photo-booth-topical-heading"
      className="border-t border-[#CBDCC7] bg-[#F8F7EF] px-5 py-14 sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[900px]">
        <h2 id="ai-photo-booth-topical-heading" className="sr-only">
          AI photo booth rental India and Bengaluru
        </h2>
        <p className="text-base leading-8 text-[#3d5245] sm:text-lg">
          <strong className="font-semibold text-[#244936]">Visriva Live Station</strong> delivers{" "}
          <strong className="font-semibold text-[#244936]">AI photo booth rental in India</strong> with a Bengaluru
          operations hub. Guests step into DSLR or iPad capture, choose real-time AI style transforms — brand themes,
          superhero, editorial, festive, and heritage looks — then receive an{" "}
          <strong className="font-semibold text-[#244936]">instant 11-second physical strip, magnet, or card print</strong>{" "}
          plus an instant QR digital download gallery link.
        </p>
        <p className="mt-6 text-base leading-8 text-[#617768] sm:text-lg">
          The station runs on an <strong className="font-medium text-[#294937]">8×8 ft footprint</strong> with hosted
          operators managing prompts, queues, reprints, and brand compliance. Visriva travels for destination weddings and
          pan-India corporate roadshows across{" "}
          <strong className="font-medium text-[#294937]">
            Mumbai, Delhi NCR, Hyderabad, Chennai, Pune, and Goa
          </strong>{" "}
          — not just Bangalore tech parks — with the same crew-led execution you get in Whitefield and on ORR.
        </p>
        <p className="mt-6 text-base leading-8 text-[#617768] sm:text-lg">
          Pair AI portraits with our{" "}
          <Link
            href="/services/magnet-station"
            className="font-medium text-[#5C7A35] underline decoration-[#C9A227]/50 underline-offset-4 hover:text-[#244936]"
          >
            live fridge magnet stall
          </Link>{" "}
          or classic{" "}
          <Link
            href="/services/photo-booth"
            className="font-medium text-[#5C7A35] underline decoration-[#C9A227]/50 underline-offset-4 hover:text-[#244936]"
          >
            photo booth rental Bengaluru
          </Link>{" "}
          line for hybrid physical + AI guest journeys under one Visriva brief.
        </p>
      </div>
    </section>
  );
}