"use client";

import { CmsImage } from "@/components/CmsImage";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import type { Service, ServiceCategory } from "@/lib/services";
import { BouncyNavPill } from "@/components/FramerSuite";
import { SwipeLettersLink } from "@/components/ui";
import { LiquidButton } from "@/components/ui/LiquidButton";
import { editorialShadowGutter } from "@/lib/editorial-ui";
import { categoryMeta } from "@/lib/services";
import { serviceAvailability } from "@/lib/service-card-state";
import { servicePagePath } from "@/lib/service-seo-url";
import { EditableImage } from "@/components/visual-builder/EditableImage";
import { EditableText } from "@/components/visual-builder/EditableText";
import { useVisualBuilderOptional } from "@/components/visual-builder/VisualBuilderProvider";
import { serviceTextKey } from "@/lib/visual-builder-home";
import type { ResolvedRateCardGroup } from "@/lib/rate-card-resolve";
import { servicePriceDisplay } from "@/lib/format-service-price";

type Filter = "all" | ServiceCategory;

const tabs: { id: Filter; label: string }[] = [
  { id: "all", label: "All experiences" },
  { id: "photo-booths", label: "Photo booths" },
  { id: "ai-merchandise", label: "AI & merchandise" },
  { id: "games", label: "Games & VR" },
];

export function RateList({
  services,
  liveEdit = false,
  variant = "soft",
  groups,
}: {
  services: Service[];
  liveEdit?: boolean;
  variant?: "soft" | "editorial" | "pro";
  groups?: ResolvedRateCardGroup[];
}) {
  const vb = useVisualBuilderOptional();
  const editCards = liveEdit && vb?.isEditMode;
  const groupMode = Boolean(groups?.length);
  const [activeGroupId, setActiveGroupId] = useState(() => groups?.[0]?.id ?? "");
  const [active, setActive] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const rail = useRef<HTMLDivElement>(null);

  const activeGroup = useMemo(
    () => (groupMode ? groups!.find((g) => g.id === activeGroupId) ?? groups![0] : null),
    [activeGroupId, groupMode, groups],
  );

  const uniqueServices = useMemo(() => {
    const seen = new Set<string>();
    return services.filter((s) => {
      if (seen.has(s.id)) return false;
      seen.add(s.id);
      return true;
    });
  }, [services]);

  const filtered = useMemo(() => {
    const list = groupMode
      ? (activeGroup?.services ?? [])
      : active === "all"
        ? uniqueServices
        : uniqueServices.filter((item) => item.category === active);
    return [...list].sort((a, b) => {
      const aOk = a.bookable !== false && !a.comingSoon ? 0 : 1;
      const bOk = b.bookable !== false && !b.comingSoon ? 0 : 1;
      return aOk - bOk;
    });
  }, [active, activeGroup?.services, groupMode, uniqueServices]);

  const available = filtered.filter((service) => service.bookable !== false && !service.comingSoon);

  function changeFilter(id: Filter) {
    setActive(id);
    setExpanded(null);
    rail.current?.scrollTo({ left: 0, behavior: "smooth" });
  }

  const isPro = variant === "pro";
  const isEditorial = variant === "editorial";
  const showFilters = variant !== "editorial" || groupMode;

  const inCatalogShell = isPro && groupMode;

  const gridClass = `grid gap-5 ${
    isPro
      ? groupMode
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      : "sm:grid-cols-2 xl:grid-cols-3"
  }`;

  const cardsGrid = (
    <div ref={rail} className={gridClass}>
        {filtered.map((service, index) => {
          const isOpen = expanded === service.id;
          const { bookable, onRequest, statusLabel } = serviceAvailability(service);

          const cardShell = isPro
            ? inCatalogShell
              ? `flex h-full flex-col overflow-hidden rounded-xl border border-[#203F30]/18 bg-white shadow-[0_12px_40px_rgba(32,63,48,0.07)] transition duration-300 hover:border-[#203F30]/35 hover:shadow-[0_16px_48px_rgba(32,63,48,0.09)] ${isOpen ? "ring-2 ring-[#C9A227]/35" : ""}`
              : `flex h-full flex-col overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[6px_6px_0_0_#203F30] transition duration-300 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_0_#203F30] ${isOpen ? "ring-2 ring-[#C9A227]/40" : ""}`
            : isEditorial
              ? `overflow-hidden rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_8px_0_0_#203F30] transition-all duration-300 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[10px_10px_0_0_#203F30] ${isOpen ? "ring-2 ring-[#C9A227]/50" : ""}`
              : `rounded-[1.55rem] border bg-[#F9FAF4] shadow-[0_12px_35px_rgba(35,65,45,.055)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_24px_55px_rgba(35,65,45,.12)] ${isOpen ? "border-[#A88F3E] shadow-[0_0_0_1px_rgba(168,143,62,.18)]" : "border-[#D2DFCE] hover:border-[#B4CAAE]"}`;

          const imageWrap = isPro
            ? "relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#DCE9D8]"
            : `relative h-56 overflow-hidden bg-[#DCE9D8] ${isEditorial ? "border-b-2 border-[#203F30]" : ""}`;

          const name =
            editCards ? (
              <EditableText fieldKey={serviceTextKey(service.id, "name")} defaultValue={service.name} as="span" />
            ) : (
              (vb?.text(serviceTextKey(service.id, "name"), service.name) ?? service.name)
            );

          const price =
            editCards ? (
              <EditableText fieldKey={serviceTextKey(service.id, "priceLabel")} defaultValue={service.priceLabel} as="span" />
            ) : (
              (vb?.text(serviceTextKey(service.id, "priceLabel"), servicePriceDisplay(service)) ??
                servicePriceDisplay(service))
            );

          return (
            <article key={service.id} className={`group relative ${cardShell}`}>
              <div className={imageWrap}>
                {editCards ? (
                  <EditableImage
                    fieldKey={serviceTextKey(service.id, "image")}
                    src={service.image}
                    alt={service.name}
                    preset="story"
                    fill
                    sizes="(min-width:1536px) 22vw,(min-width:1280px) 30vw,(min-width:640px) 45vw,100vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <CmsImage
                    src={vb?.image(serviceTextKey(service.id, "image"), service.image) ?? service.image}
                    alt={service.name}
                    fill
                    sizes="(min-width:1536px) 22vw,(min-width:1280px) 30vw,(min-width:640px) 45vw,100vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                )}
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${isPro || isEditorial ? "from-[#173D2B]/70" : "from-[#173D2B]/50"} via-transparent to-transparent`}
                />
                <span
                  className={`absolute left-4 top-4 max-w-[70%] truncate px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.14em] ${
                    isPro
                      ? "rounded-md bg-[#F8F7EF]/95 text-[#203F30] ring-1 ring-[#203F30]/15"
                      : isEditorial
                        ? "rounded-sm border-2 border-[#203F30] bg-[#F8F7EF] text-[#203F30]"
                        : "rounded-full border border-white/75 bg-[#F8F7EF]/90 text-[#49654F]"
                  }`}
                >
                  {categoryMeta[service.category].label}
                </span>
                {!bookable ? (
                  <span
                    className={`absolute right-4 top-4 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                      onRequest
                        ? isEditorial
                          ? "rounded-sm border-2 border-[#203F30] bg-[#C9A227] text-[#203F30]"
                          : "rounded-full bg-[#C9A227] text-[#203F30]"
                        : isPro
                          ? "rounded-md bg-[#294937]/95 text-white"
                          : isEditorial
                            ? "rounded-sm border-2 border-[#203F30] bg-[#294937] text-white"
                            : "rounded-full bg-[#294937] text-white"
                    }`}
                  >
                    {statusLabel}
                  </span>
                ) : (
                  <span
                    className={`absolute right-4 top-4 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${
                      isPro
                        ? "rounded-md bg-white/90 text-[#294937] ring-1 ring-[#203F30]/10"
                        : isEditorial
                          ? "rounded-sm border-2 border-[#203F30] bg-[#F8F7EF] text-[#203F30]"
                          : "rounded-full border border-white/70 bg-[#F8F7EF]/90 text-[#49654F]"
                    }`}
                  >
                    {statusLabel}
                  </span>
                )}
                <span
                  className={`absolute bottom-3 left-3 max-w-[85%] truncate px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[.12em] text-white ${
                    isPro ? "rounded-md bg-[#173D2B]/80 backdrop-blur-sm" : isEditorial ? "rounded-sm border border-[#203F30]/80 bg-[#173D2B]/75 backdrop-blur-sm" : "rounded-full border border-white/50 bg-[#173D2B]/40 backdrop-blur"
                  }`}
                >
                  {service.footprint}
                </span>
              </div>

              <div className={`flex flex-1 flex-col ${isPro ? "p-5 sm:p-6" : "p-6"}`}>
                {!isPro ? (
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className={isEditorial ? "section-kicker !text-[#9A843A]" : "text-[9px] font-bold uppercase tracking-[.18em] text-[#9A843A]"}>
                        Visriva · {String(index + 1).padStart(2, "0")}
                      </p>
                      <h2
                        className={
                          isEditorial
                            ? "mt-2 font-display text-[clamp(1.65rem,4vw,2rem)] leading-[.95] tracking-[-.02em] text-[#244936]"
                            : "mt-2 font-display text-[2rem] leading-[.98] text-[#294937]"
                        }
                      >
                        {name}
                      </h2>
                    </div>
                    <span
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E7EFE3] text-sm text-[#947D34] transition group-hover:rotate-45 ${isEditorial ? "border border-[#C9D9C4]" : ""}`}
                    >
                      ✳
                    </span>
                  </div>
                ) : (
                  <div className="min-w-0 flex-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[.16em] text-[#9A843A]">{categoryMeta[service.category].label}</p>
                    <h2 className="mt-1.5 line-clamp-2 min-h-[2.75rem] font-display text-[clamp(1.2rem,2.5vw,1.65rem)] leading-[1.05] text-[#244936]">{name}</h2>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#617768]">
                      {editCards ? (
                        <EditableText fieldKey={serviceTextKey(service.id, "summary")} defaultValue={service.summary} as="span" />
                      ) : (
                        (vb?.text(serviceTextKey(service.id, "summary"), service.summary) ?? service.summary)
                      )}
                    </p>
                  </div>
                )}

                <div
                  className={`mt-4 flex items-end justify-between gap-3 pt-4 ${isPro ? "border-t border-[#D5E0D1]" : isEditorial ? "border-t-2 border-[#203F30]/15" : "border-t border-[#E3EBE0]"}`}
                >
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[.16em] text-[#8B9A8B]">Starting investment</p>
                    <p
                      className={`mt-1 text-[#294937] ${
                        inCatalogShell
                          ? "font-display text-[clamp(1.25rem,2vw,1.65rem)] leading-tight text-[#806B2D]"
                          : isPro
                            ? "display-heading text-[clamp(1.35rem,2.5vw,1.85rem)] leading-none"
                            : isEditorial
                              ? "display-heading text-4xl"
                              : "font-display text-3xl"
                      }`}
                    >
                      {price}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpanded(isOpen ? null : service.id)}
                    className={
                      inCatalogShell
                        ? "shrink-0 rounded-full border border-[#203F30]/25 bg-[#F5F0DF] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.12em] text-[#203F30] transition hover:border-[#203F30]"
                        : isPro
                        ? "shrink-0 text-[9px] font-bold uppercase tracking-[.12em] text-[#5C6F61] underline decoration-[#C9A227]/50 underline-offset-4 hover:text-[#203F30]"
                        : isEditorial
                          ? "shrink-0 border-b-[3px] border-[#203F30] px-1 pb-0.5 text-[9px] font-bold uppercase tracking-[.13em] text-[#203F30] transition hover:border-[#A88F3E] hover:text-[#5C4A1F]"
                          : "rounded-full border border-[#C4D5BF] px-4 py-2.5 text-[9px] font-bold uppercase tracking-[.13em] text-[#49654F] transition hover:border-[#A88F3E] hover:bg-[#E8EFE4]"
                    }
                  >
                    {isOpen ? "Less" : "Details"}
                  </button>
                </div>

                <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <div className="mt-4 border-t border-[#E3EBE0] pt-4">
                      {!isPro ? (
                        <p className="text-xs leading-6 text-[#718574]">
                          {editCards ? (
                            <EditableText fieldKey={serviceTextKey(service.id, "summary")} defaultValue={service.summary} as="span" />
                          ) : (
                            (vb?.text(serviceTextKey(service.id, "summary"), service.summary) ?? service.summary)
                          )}
                        </p>
                      ) : null}
                      <ul className={`space-y-2 text-xs text-[#506A57] ${!isPro ? "mt-3" : ""}`}>
                        {service.includes.slice(0, 4).map((item) => (
                          <li key={item} className="flex gap-2">
                            <span className="text-[#A88F3E]">✳</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className={`${isPro ? "mt-auto pt-5" : "mt-5"} flex flex-col gap-2`}>
                  <div className="flex items-center justify-between gap-3">
                    {inCatalogShell ? (
                      <LiquidButton
                        href={`/quote?services=${service.id}`}
                        variant="solid"
                        className="w-full justify-center py-3.5 text-[10px] font-bold tracking-[.14em]"
                      >
                        {bookable ? "Add to event brief" : "Enquire on availability"}
                      </LiquidButton>
                    ) : (
                      <SwipeLettersLink
                        href={`/quote?services=${service.id}`}
                        label={bookable ? "Add to event brief" : "Enquire on availability"}
                        className={`text-[10px] ${isPro ? "w-full justify-center px-5 py-3.5" : "w-full px-5 py-3.5"}`}
                      />
                    )}
                  </div>
                  <Link
                    href={servicePagePath(service)}
                    className="text-center text-[10px] font-semibold uppercase tracking-[.12em] text-[#947D34] underline decoration-[#C9A227]/50 underline-offset-4 hover:text-[#5C4A1F]"
                  >
                    Explore station
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
    </div>
  );

  const emptyState = !filtered.length ? (
    <p className="rounded-2xl border-2 border-dashed border-[#C6D7C1] bg-white p-8 text-sm text-[#6A806E]">
      No services are listed in this category yet. Contact the Visriva team for a tailored brief.
    </p>
  ) : null;

  if (groupMode) {
    return (
      <div className={editorialShadowGutter}>
        <div className="rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[8px_8px_0_0_#203F30]">
          <header className="border-b border-[#203F30]/12 bg-[#E7EFE3]/50 px-6 py-8 sm:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="section-kicker">Current inventory</p>
                <h2 className="display-heading mt-2 text-[clamp(2rem,4vw,3rem)] leading-[0.95] text-[#244936]">
                  Choose your experience.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-7 text-[#617768]">
                Starting rates before GST and transit. Coming soon items are not bookable yet.
              </p>
            </div>
          </header>

          <div className="grid lg:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="border-b border-[#203F30]/12 px-4 py-6 sm:px-6 lg:sticky lg:top-24 lg:self-start lg:border-b-0 lg:border-r lg:px-6 lg:py-8">
              <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#9A843A]">Browse by family</p>
              <ul className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-none lg:flex-col lg:gap-1.5 lg:overflow-visible lg:pb-0">
                {groups!.map((g) => {
                  const selected = g.id === activeGroupId;
                  return (
                    <li key={g.id} className="min-w-[9.5rem] shrink-0 lg:min-w-0 lg:shrink">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGroupId(g.id);
                          setExpanded(null);
                          rail.current?.scrollTo({ left: 0, behavior: "smooth" });
                        }}
                        aria-pressed={selected}
                        className={`w-full rounded-xl border-2 px-4 py-3.5 text-left transition ${
                          selected
                            ? "border-[#203F30] bg-white shadow-[3px_3px_0_0_#203F30]"
                            : "border-transparent bg-transparent text-[#617768] hover:border-[#203F30]/20 hover:bg-white/70"
                        }`}
                      >
                        <span className={`block font-display text-[1.05rem] leading-snug ${selected ? "text-[#244936]" : ""}`}>
                          {g.label}
                        </span>
                        <span className="mt-1 block text-xs text-[#8B9A8B]">
                          {g.services.length} station{g.services.length === 1 ? "" : "s"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </aside>

            <div className="px-4 py-6 sm:px-8 sm:py-8">
              <div className="flex flex-col gap-2 border-b border-[#203F30]/10 pb-6 sm:flex-row sm:items-baseline sm:justify-between">
                <div className="min-w-0">
                  <h3 className="font-display text-2xl text-[#244936] sm:text-[1.65rem]">{activeGroup?.label}</h3>
                  {activeGroup?.description ? (
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-[#617768] sm:text-base">{activeGroup.description}</p>
                  ) : null}
                </div>
                <p className="shrink-0 text-xs font-medium text-[#6A806E]">
                  {filtered.length} listed · {available.length} bookable
                </p>
              </div>
              <div className="mt-6">{cardsGrid}</div>
              {emptyState}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      {showFilters ? (
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#203F30]/10 pb-6 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">
            <BouncyNavPill
              items={tabs.map((t) => ({ id: t.id, label: t.label }))}
              active={active}
              onChange={(id) => changeFilter(id as Filter)}
              ariaLabel="Filter rate card"
              variant="editorial"
            />
          </div>
          <div className="flex shrink-0 items-center gap-3 text-[10px] font-semibold uppercase tracking-[.14em] text-[#6A806E]">
            <span>{filtered.length} in this group</span>
            <span className="h-1 w-1 rounded-full bg-[#C9A227]" />
            <span>{available.length} bookable</span>
          </div>
        </div>
      ) : null}
      {cardsGrid}
      {emptyState}
    </div>
  );
}