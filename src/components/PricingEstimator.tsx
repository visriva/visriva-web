"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MultiStepProgress } from "@/components/framer-ui/quote-deck";
import { LiquidButton } from "@/components/ui/LiquidButton";
import { BookingDateTimePicker } from "@/components/booking/BookingDateTimePicker";
import { formatIsoDate, startOfDay } from "@/lib/booking-calendar";
import type { BookingDateTimeValue } from "@/components/booking/BookingDateTimePicker";
import { whatsAppLink } from "@/lib/whatsapp";

const stationOptions = [
  { value: "photo-booth", serviceId: "unlimited-dslr", label: "Instant Photo Booth", desc: "11s prints · crew included", base: 15_000 },
  { value: "magnet-station", serviceId: "fridge-magnets", label: "Live Magnet Station", desc: "Fridge magnets on site", base: 18_000 },
  { value: "tote-tshirt", serviceId: "tote-100", label: "Tote & T-Shirt Printing", desc: "Apparel live press", base: 22_000 },
  { value: "mug-printing", serviceId: "pvc-cards", label: "Live Mug Printing", desc: "Mugs & keepsakes", base: 20_000 },
  { value: "keychain-station", serviceId: "dtf-tees", label: "Live Keychain Station", desc: "Custom wearables", base: 17_000 },
] as const;

export type PricingEstimatorStation = (typeof stationOptions)[number]["value"];

type StationValue = PricingEstimatorStation;

function calculateBreakdown(stationType: StationValue, hours: number, guestCount: number) {
  const selected = stationOptions.find((s) => s.value === stationType) ?? stationOptions[0];
  const hourlyFee = hours * 2_500;
  const guestFee = Math.ceil(guestCount / 100) * 1_500;
  const base = selected.base;
  const total = base + hourlyFee + guestFee;
  return { base, hourlyFee, guestFee, total };
}

type PricingEstimatorProps = {
  defaultStation?: StationValue;
  embedded?: boolean;
};

export default function PricingEstimator({ defaultStation = "photo-booth", embedded }: PricingEstimatorProps) {
  const [stationType, setStationType] = useState<StationValue>(defaultStation);
  const [hours, setHours] = useState(3);
  const [guestCount, setGuestCount] = useState(200);
  const [eventSchedule, setEventSchedule] = useState<BookingDateTimeValue | null>(null);
  const [step, setStep] = useState(0);

  const breakdown = useMemo(
    () => calculateBreakdown(stationType, hours, guestCount),
    [stationType, hours, guestCount],
  );

  const selected = stationOptions.find((s) => s.value === stationType) ?? stationOptions[0];

  const whatsappHref = useMemo(() => {
    const dateLine = eventSchedule?.dateIso
      ? ` Event date: ${eventSchedule.dateIso}${eventSchedule.time ? ` around ${eventSchedule.time}` : ""}.`
      : "";
    const message = `Hi Visriva, I want to book the ${selected.label} for ${guestCount} guests (${hours} hours).${dateLine} Estimated package: ₹${breakdown.total.toLocaleString("en-IN")}. Please share availability and a confirmed quote.`;
    return whatsAppLink(message);
  }, [selected.label, guestCount, hours, breakdown.total, eventSchedule]);

  const briefHref = `/quote?services=${encodeURIComponent(selected.serviceId)}&guests=${guestCount}&hours=${hours}`;

  const steps = [
    { label: "Choose station", helper: selected.label },
    { label: "Event scale", helper: `${hours} hrs · ${guestCount} guests` },
    { label: "Review estimate", helper: `₹${breakdown.total.toLocaleString("en-IN")}` },
    { label: "Confirm", helper: "WhatsApp or full brief" },
  ] as const;

  return (
    <div
      className={`mx-auto max-w-3xl rounded-2xl border-2 border-[#203F30] bg-[#F8F7EF] shadow-[10px_10px_0_0_#203F30] ${embedded ? "mt-10" : "my-14"}`}
    >
      <div className="rounded-t-[14px] border-b-2 border-[#203F30] bg-[#E7EFE3] px-6 py-7 sm:px-8">
        <p className="section-kicker !text-[#9A843A]">Booking engine</p>
        <h3 className="display-heading mt-2 text-4xl text-[#244936] sm:text-5xl">Build your event package</h3>
        <p className="mt-3 max-w-xl font-display text-base leading-7 text-[#617768]">
          Live estimate in under a minute. Adjust stations, crew hours, and guest count — then lock the plan on WhatsApp or continue to the full brief.
        </p>
        <div className="mt-6">
          <MultiStepProgress steps={[...steps]} current={step} theme="light" />
        </div>
      </div>

      <div className="space-y-8 px-6 py-8 sm:px-8">
        <div onFocus={() => setStep(0)}>
          <p className="section-kicker !text-[#9A843A]">Step 1 · Station</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {stationOptions.map((opt) => {
              const active = opt.value === stationType;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setStationType(opt.value);
                    setStep(1);
                  }}
                  aria-pressed={active}
                  className={`group relative rounded-xl border-2 p-4 text-left transition ${
                    active
                      ? "border-[#203F30] bg-[#F5F0DF] shadow-[4px_4px_0_0_#203F30]"
                      : "border-[#CBDCC7] bg-white hover:border-[#203F30]/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-display text-xl ${active ? "text-[#163D2C]" : "text-[#294937]"}`}>{opt.label}</p>
                    {active ? (
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-sm border-2 border-[#203F30] bg-[#C9A227] text-[10px] font-bold text-[#051C15]">
                        ✓
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[11px] text-[#617768]">{opt.desc}</p>
                  <p className="display-heading mt-2 text-2xl text-[#806B2D]">₹{opt.base.toLocaleString("en-IN")}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 border-t-2 border-[#203F30]/10 pt-8 sm:grid-cols-2" onFocus={() => setStep(1)}>
          <div>
            <label htmlFor="pricing-hours" className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[.14em] text-[#294937]">Duration</span>
              <span className="display-heading text-3xl text-[#806B2D]">{hours}h</span>
            </label>
            <input
              id="pricing-hours"
              type="range"
              min={2}
              max={8}
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[#E7EFE3] accent-[#C9A227]"
            />
            <div className="mt-1 flex justify-between font-sans text-[10px] text-[#617768]">
              <span>2 hrs</span>
              <span>8 hrs</span>
            </div>
          </div>
          <div>
            <label htmlFor="pricing-guests" className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[.14em] text-[#294937]">Guests</span>
              <span className="display-heading text-3xl text-[#806B2D]">{guestCount.toLocaleString("en-IN")}</span>
            </label>
            <input
              id="pricing-guests"
              type="range"
              min={50}
              max={1000}
              step={50}
              value={guestCount}
              onChange={(e) => setGuestCount(Number(e.target.value))}
              className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-full bg-[#E7EFE3] accent-[#C9A227]"
            />
            <div className="mt-1 flex justify-between font-sans text-[10px] text-[#617768]">
              <span>50</span>
              <span>1,000</span>
            </div>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-[#294937]">
              Event date <span className="font-normal normal-case tracking-normal text-[#617768]">(optional)</span>
            </p>
            <BookingDateTimePicker
              tone="editorial"
              className="mt-3"
              title="When is your event?"
              subtitle="Pick a date and preferred start time"
              value={
                eventSchedule ?? {
                  dateIso: formatIsoDate(startOfDay(new Date())),
                  time: null,
                }
              }
              onChange={setEventSchedule}
            />
          </div>
        </div>

        <div
          className="rounded-xl border-2 border-[#203F30] bg-white p-5 shadow-[6px_6px_0_0_#203F30]"
          onFocus={() => setStep(2)}
        >
          <p className="section-kicker !text-[#9A843A]">Step 3 · Breakdown</p>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="font-display text-[#617768]">{selected.label}</dt>
              <dd className="font-semibold text-[#294937]">₹{breakdown.base.toLocaleString("en-IN")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-display text-[#617768]">Crew ({hours} hrs)</dt>
              <dd className="font-semibold text-[#294937]">₹{breakdown.hourlyFee.toLocaleString("en-IN")}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="font-display text-[#617768]">Guest coverage</dt>
              <dd className="font-semibold text-[#294937]">₹{breakdown.guestFee.toLocaleString("en-IN")}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t-2 border-[#D5E0D1] pt-4">
              <dt className="display-heading text-2xl text-[#163D2C]">Estimated total</dt>
              <dd className="display-heading text-3xl text-[#947D34]">₹{breakdown.total.toLocaleString("en-IN")}</dd>
            </div>
          </dl>
          <p className="mt-4 text-[11px] leading-5 text-[#617768]">
            Starting estimate before GST and transit. Final quote confirmed after venue details — 50% advance holds your date.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row" onFocus={() => setStep(3)}>
          {whatsappHref ? (
            <LiquidButton href={whatsappHref} external variant="solid" className="flex-1 py-4 text-[10px] font-bold tracking-[.16em]">
              Confirm on WhatsApp
            </LiquidButton>
          ) : null}
          <Link
            href={briefHref}
            className="inline-flex flex-1 items-center justify-center rounded-full border-2 border-[#203F30] bg-[#E7EFE3] px-6 py-4 text-center text-[10px] font-bold uppercase tracking-[.14em] text-[#203F30] transition hover:bg-[#DCE9D8]"
          >
            Continue to event brief
          </Link>
        </div>
        <p className="text-center font-display text-sm italic text-[#617768]">
          Typical reply within a few hours on business days.
        </p>
      </div>
    </div>
  );
}