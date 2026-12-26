"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { HomeExperience } from "@/lib/home-content-types";
import { DEFAULT_HOME_CONTENT } from "@/lib/home-content-types";
import type { Service, ServiceCategory } from "@/lib/services";
import { categoryMeta } from "@/lib/services";
import { editorialShadowGutter } from "@/lib/editorial-ui";
import { EditableText } from "@/components/visual-builder/EditableText";
import {
  BouncyNavPill,
  ExperienceStationCard,
  ExperienceStationRail,
  StationGoldPagination,
  SwipeLettersButton,
} from "@/components/framer-ui";

type TabId = "all" | ServiceCategory;

export function ExperienceDeck({ services, content }: { services: Service[]; content?: HomeExperience }) {
  const c = content ?? DEFAULT_HOME_CONTENT.experience;
  const tabs = c.tabs as { id: TabId; label: string; note: string }[];
  const [active, setActive] = useState<TabId>(tabs[0]?.id ?? "all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [activeDot, setActiveDot] = useState(0);
  const railRef = useRef<HTMLDivElement | null>(null);
  const filtered = useMemo(() => (active === "all" ? services : services.filter((service) => service.category === active)), [active, services]);
  const compared = services.filter((service) => compareIds.includes(service.id));

  useEffect(() => {
    if (!compareOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCompareOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compareOpen]);

  function changeTab(id: TabId) {
    setActive(id);
    setExpanded(null);
    setActiveDot(0);
    const el = railRef.current;
    el?.scrollTo({ left: 0, behavior: "smooth" });
  }

  function scrollToIndex(index: number) {
    const el = railRef.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 20 : 410;
    el.scrollTo({ left: index * step, behavior: "smooth" });
    setActiveDot(index);
  }

  function toggleCompare(id: string) {
    setCompareIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : current.length < 3 ? [...current, id] : current,
    );
  }

  return (
    <section id="experiences" className="relative overflow-x-clip bg-[#DCE9D8] px-5 py-24 text-[#203F30] sm:px-8 lg:px-12">
      <div className="pointer-events-none absolute -right-44 top-0 h-[34rem] w-[34rem] rounded-full bg-[#B7D0B2]/55 blur-[120px]" />
      <div className="pointer-events-none absolute -left-36 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[#F8F7EF]/80 blur-[110px]" />
      <div className="relative mx-auto max-w-[1500px]">
        <div className="flex flex-col justify-between gap-7 border-b-2 border-[#203F30]/12 pb-10 lg:flex-row lg:items-end">
          <div>
            <EditableText
              fieldKey="experience_kicker"
              defaultValue={c.kicker}
              as="p"
              className="font-sans text-[10px] font-bold uppercase tracking-[.28em] text-[#9A843A]"
            />
            <h2 className="display-heading mt-4 max-w-3xl text-[clamp(2.75rem,7vw,4.75rem)] leading-[.9] text-[#203F30]">
              <EditableText fieldKey="experience_title" defaultValue={c.title} as="span" />
              <br />
              <em className="gold-gradient">
                <EditableText fieldKey="experience_title_accent" defaultValue={c.title_accent} as="span" />
              </em>
            </h2>
          </div>
          <EditableText fieldKey="experience_sidebar" defaultValue={c.sidebar} as="p" className="max-w-md font-display text-lg leading-8 text-[#4A5F52] sm:text-xl" />
        </div>

        <div className="mt-10 flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <BouncyNavPill
            items={tabs.map((t) => ({ id: t.id, label: t.label }))}
            active={active}
            onChange={(id) => changeTab(id as TabId)}
            ariaLabel="Filter experiences"
            layoutId="stationFilterPill"
            variant="editorial"
          />
          <StationGoldPagination
            count={filtered.length}
            activeIndex={activeDot}
            onSelect={scrollToIndex}
            totalLabel={`${filtered.length} experiences`}
          />
        </div>

        <ExperienceStationRail ref={railRef} itemCount={filtered.length} onActiveIndexChange={setActiveDot} className="mt-0">
            {filtered.map((service, index) => {
              const isCompared = compareIds.includes(service.id);
              const isOpen = expanded === service.id;
              return (
                <article
                  key={service.id}
                  className={`${editorialShadowGutter} flex w-full min-w-0 max-sm:snap-none sm:w-[min(42vw,360px)] sm:shrink-0 sm:snap-start`}
                >
                  <ExperienceStationCard
                    className="w-full flex-1"
                    service={service}
                    index={index}
                    expanded={isOpen}
                    onToggleExpand={() => setExpanded(isOpen ? null : service.id)}
                    compareSlot={
                      <button
                        type="button"
                        onClick={() => toggleCompare(service.id)}
                        disabled={!isCompared && compareIds.length >= 3}
                        aria-pressed={isCompared}
                        className={`shrink-0 font-display text-sm transition ${isCompared ? "border-b-[3px] border-[#203F30] text-[#203F30]" : "border-b-[3px] border-[#B8CBB4] text-[#607768] hover:border-[#A88F3E] hover:text-[#5C4A1F]"} disabled:opacity-40`}
                      >
                        {isCompared ? "✓ Compare" : "Compare +"}
                      </button>
                    }
                  />
                </article>
              );
            })}
          {filtered.length === 0 ? (
            <p className="w-full rounded-2xl border-2 border-dashed border-[#203F30]/40 bg-[#F8F7EF] p-10 text-center text-sm text-[#667B6B] shadow-[6px_6px_0_0_#203F30]/15">
              {c.empty_state}
            </p>
          ) : null}
        </ExperienceStationRail>

        <div className="mt-7 flex flex-col justify-between gap-5 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-6 shadow-[8px_8px_0_0_#203F30] sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="section-kicker">{c.footer_kicker}</p>
            <h3 className="display-heading mt-2 text-[clamp(2rem,4.5vw,3.35rem)] leading-[.92] text-[#203F30]">{c.footer_title}</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={c.rate_card_href}
              className="font-display rounded-full border-2 border-[#203F30] px-6 py-3.5 text-lg text-[#203F30] transition hover:bg-[#E8EFE4]"
            >
              {c.rate_card_label}
            </a>
            <SwipeLettersButton href={c.quote_cta_href} label={c.quote_cta_label} className="liquid-button !rounded-full !px-7 !py-3.5 !text-[10px]" />
          </div>
        </div>
      </div>

      {compareIds.length > 0 ? (
        <div className="sticky bottom-4 z-40 mx-auto mt-5 flex max-w-[700px] items-center justify-between gap-4 rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] p-3 pl-5 shadow-[6px_6px_0_0_#203F30]">
          <div>
            <p className="text-xs font-semibold text-[#294937]">{compareIds.length} of 3 experiences selected</p>
            <p className="mt-1 text-[10px] text-[#718574]">Compare pricing, footprint and inclusions</p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setCompareIds([])} className="rounded-full px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-[#7D8B7C]">
              Clear
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              disabled={compareIds.length < 2}
              className="inline-flex items-center gap-1 rounded-full bg-[#294937] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white disabled:opacity-40"
            >
              Compare now →
            </button>
          </div>
        </div>
      ) : null}

      {compareOpen ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-[#203F30]/55 p-3 backdrop-blur-md sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Compare experiences"
          onClick={() => setCompareOpen(false)}
        >
          <section
            className="max-h-[88svh] w-full max-w-5xl overflow-auto rounded-[1.7rem] border-2 border-[#203F30] bg-[#F8F7EF] p-5 shadow-[12px_12px_0_0_#203F30] sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-kicker">Side by side</p>
                <h3 className="mt-2 font-display text-4xl text-[#294937] sm:text-5xl">Compare experiences.</h3>
              </div>
              <button type="button" onClick={() => setCompareOpen(false)} className="grid h-10 w-10 place-items-center rounded-full border border-[#C8D8C3] text-[#355642]">
                ×
              </button>
            </div>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th className="w-36 border-b border-[#D9E4D5] p-3 text-[10px] uppercase tracking-wider text-[#839183]">Details</th>
                    {compared.map((item) => (
                      <th key={item.id} className="border-b border-[#D9E4D5] p-3 font-display text-2xl text-[#294937]">
                        {item.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(
                    [
                      ["Starting price", (item: Service) => item.priceLabel],
                      ["Footprint", (item: Service) => item.footprint],
                      ["Duration", (item: Service) => (item.durationMinutes ? `${item.durationMinutes} minutes` : "Confirmed in quote")],
                      ["Includes", (item: Service) => item.includes.join(" · ")],
                    ] as const
                  ).map(([label, render]) => (
                    <tr key={label}>
                      <th className="border-b border-[#E4EBE0] p-3 align-top text-[10px] uppercase tracking-wider text-[#839183]">{label}</th>
                      {compared.map((item) => (
                        <td key={item.id} className="border-b border-[#E4EBE0] p-3 align-top leading-6 text-[#526B58]">
                          {render(item)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-7 flex flex-wrap justify-end gap-3">
              <button type="button" onClick={() => setCompareOpen(false)} className="rounded-full border border-[#C8D8C3] px-6 py-3 text-xs font-semibold text-[#49654F]">
                Keep exploring
              </button>
              <SwipeLettersButton href={`/quote?services=${compareIds.join(",")}`} label="Add compared services" className="liquid-button !rounded-full !px-6 !py-3" />
            </div>
          </section>
        </motion.div>
      ) : null}
    </section>
  );
}