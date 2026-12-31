"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BookingDateTimePicker, type BookingDateTimeValue } from "@/components/booking/BookingDateTimePicker";
import { formatIsoDate, startOfDay } from "@/lib/booking-calendar";
import { whatsAppLink } from "@/lib/whatsapp";

const defaultValue = (): BookingDateTimeValue => ({
  dateIso: formatIsoDate(startOfDay(new Date())),
  time: null,
});

export function ReserveConsultationScheduler() {
  const [value, setValue] = useState<BookingDateTimeValue>(defaultValue);

  const href = useMemo(() => {
    if (!value.dateIso || !value.time) return "";
    const lines = [
      "Hi Visriva, I'd like to book a planning call.",
      `Preferred slot: ${value.dateIso} at ${value.time} (IST).`,
      "Please confirm availability on WhatsApp.",
    ];
    return whatsAppLink(lines.join("\n"));
  }, [value.dateIso, value.time]);

  return (
    <div className="mx-auto max-w-3xl">
      <BookingDateTimePicker
        tone="editorial"
        title="Pick a call slot"
        subtitle="Prefer text only? Jump to quick message"
        subtitleHref="#reserve-quick-message"
        value={value}
        onChange={setValue}
        footerNote={
          <>
            By continuing, you agree to Visriva booking terms (50% advance holds your event date; GST and transit confirmed in
            quote). See{" "}
            <Link href="/client-requirements" className="font-semibold text-[#947D34] underline underline-offset-2 hover:text-[#203F30]">
              venue checklist
            </Link>{" "}
            and{" "}
            <Link href="/quote" className="font-semibold text-[#947D34] underline underline-offset-2 hover:text-[#203F30]">
              full event brief
            </Link>
            .
          </>
        }
      />
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <a
          href={href || undefined}
          onClick={(e) => {
            if (!href) e.preventDefault();
          }}
          className={`inline-flex items-center justify-center rounded-full border-2 border-[#203F30] px-8 py-3.5 text-center text-[10px] font-bold uppercase tracking-[.16em] transition ${
            href
              ? "bg-[#294937] text-[#F8F7EF] hover:bg-[#163D2C]"
              : "cursor-not-allowed bg-[#294937]/40 text-[#F8F7EF]/60"
          }`}
          aria-disabled={!href}
        >
          Confirm slot on WhatsApp
        </a>
        {!value.time ? (
          <p className="self-center text-center text-xs text-[#617768]">Choose a date and time to continue.</p>
        ) : null}
      </div>
    </div>
  );
}