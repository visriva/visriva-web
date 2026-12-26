import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ArrowUpRightIcon";
import { SERVICE_PAIR_LINKS, type ServiceStationKey } from "@/lib/service-pair-links";
import { LiquidButton } from "@/components/ui/LiquidButton";

type PairWithLiveStationProps = {
  station: ServiceStationKey;
};

export function PairWithLiveStation({ station }: PairWithLiveStationProps) {
  const links = SERVICE_PAIR_LINKS[station];

  return (
    <section
      aria-labelledby={`pair-stations-${station}`}
      className="border-t border-[#CBDCC7] bg-[#163D2C] px-5 py-14 text-[#F8F7EF] sm:px-8 lg:px-12"
    >
      <div className="mx-auto max-w-[900px]">
        <p className="text-[10px] font-bold uppercase tracking-[.28em] text-[#E6D69C]">Pair stations</p>
        <h2 id={`pair-stations-${station}`} className="display-heading mt-4 text-3xl text-white sm:text-4xl">
          Pair with another <em className="gold-gradient not-italic">live station</em>
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 sm:text-base">
          Stack complementary activations under one Visriva Live Station crew for weddings and corporate events across Bengaluru.
        </p>
        <ul className="mt-8 space-y-4">
          {links.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex flex-col gap-1 rounded-2xl border border-[#C9A227]/35 bg-white/5 px-5 py-4 transition hover:border-[#C9A227]/70 hover:bg-white/10 sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="inline-flex items-center gap-2 font-display text-lg text-[#E3C65E] sm:text-xl">
                  {item.anchor}
                  <ArrowUpRightIcon className="h-4 w-4 opacity-80 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="text-sm text-white/70 sm:max-w-md sm:text-right">{item.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <LiquidButton href="/quote" variant="gradient" className="px-7 py-4 text-[10px] font-bold tracking-[.16em]">
            Plan multi-station quote ↗
          </LiquidButton>
          <Link
            href="/rate-card"
            className="inline-flex items-center rounded-full border border-white/35 bg-white/10 px-7 py-4 text-[10px] font-bold uppercase tracking-[.16em] text-white backdrop-blur transition hover:bg-white/20"
          >
            Compare starting prices
          </Link>
        </div>
      </div>
    </section>
  );
}