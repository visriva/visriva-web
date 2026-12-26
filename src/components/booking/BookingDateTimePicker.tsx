"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import {
  addMonths,
  buildTimeSlots,
  formatIsoDate,
  formatMonthYear,
  isPastDate,
  monthGrid,
  parseIsoDate,
  sameDay,
  startOfDay,
  weekdayLabels,
} from "@/lib/booking-calendar";

export type BookingDateTimeValue = {
  dateIso: string;
  time: string | null;
};

type BookingDateTimePickerProps = {
  title: string;
  subtitle?: string;
  subtitleHref?: string;
  showTimes?: boolean;
  value: BookingDateTimeValue;
  onChange: (next: BookingDateTimeValue) => void;
  footerNote?: React.ReactNode;
  className?: string;
  /** `editorial` matches sage/cream marketing pages; default stays dark console. */
  tone?: "dark" | "editorial";
};

export function BookingDateTimePicker({
  title,
  subtitle,
  subtitleHref,
  showTimes = true,
  value,
  onChange,
  footerNote,
  className = "",
  tone = "dark",
}: BookingDateTimePickerProps) {
  const editorial = tone === "editorial";
  const today = useMemo(() => startOfDay(new Date()), []);
  const selected = useMemo(() => parseIsoDate(value.dateIso), [value.dateIso]);
  const [viewMonth, setViewMonth] = useState(() => selected ?? today);
  const slots = useMemo(() => buildTimeSlots(30), []);
  const cells = useMemo(() => monthGrid(viewMonth), [viewMonth]);

  function pickDate(date: Date) {
    if (isPastDate(date, today)) return;
    onChange({ dateIso: formatIsoDate(date), time: value.time });
    setViewMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  }

  return (
    <div
      className={`overflow-hidden rounded-2xl border-2 border-[#203F30] shadow-[6px_6px_0_0_#203F30] ${
        editorial ? "bg-[#F8F7EF] text-[#244936]" : "bg-[#0A1612] text-white"
      } ${className}`}
    >
      <div className={`border-b px-5 py-5 sm:px-7 ${editorial ? "border-[#203F30]/12" : "border-white/10"}`}>
        <h2 className={`font-display text-2xl leading-tight sm:text-3xl ${editorial ? "text-[#244936]" : "text-white"}`}>{title}</h2>
        {subtitle ? (
          subtitleHref ? (
            <a
              href={subtitleHref}
              className={`mt-2 inline-block text-sm underline underline-offset-4 ${
                editorial
                  ? "text-[#617768] decoration-[#203F30]/25 hover:text-[#947D34]"
                  : "text-[#9BA89E] decoration-white/20 hover:text-[#E5C158]"
              }`}
            >
              {subtitle}
            </a>
          ) : (
            <p className={`mt-2 text-sm ${editorial ? "text-[#617768]" : "text-[#9BA89E]"}`}>{subtitle}</p>
          )
        ) : null}
      </div>

      <div className="grid min-w-0 md:grid-cols-[minmax(0,1fr)_minmax(0,11rem)] lg:grid-cols-[minmax(0,1fr)_12.5rem]">
        <div
          className={`min-w-0 border-b p-4 sm:p-5 md:border-b-0 md:border-r ${
            editorial ? "border-[#203F30]/12" : "border-white/10"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Previous month"
              onClick={() => setViewMonth((m) => addMonths(m, -1))}
              className={`grid h-9 w-9 place-items-center rounded-full border transition ${
                editorial
                  ? "border-[#CBDCC7] text-[#617768] hover:border-[#203F30]/40 hover:text-[#244936]"
                  : "border-white/15 text-[#C4CBB8] hover:border-[#C9A227]/50 hover:text-white"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <p className={`font-display text-lg ${editorial ? "text-[#244936]" : "text-[#F4F0DF]"}`}>{formatMonthYear(viewMonth)}</p>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className={`grid h-9 w-9 place-items-center rounded-full border transition ${
                editorial
                  ? "border-[#CBDCC7] text-[#617768] hover:border-[#203F30]/40 hover:text-[#244936]"
                  : "border-white/15 text-[#C4CBB8] hover:border-[#C9A227]/50 hover:text-white"
              }`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div
            className={`mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider ${
              editorial ? "text-[#8B9A8B]" : "text-[#6E7F74]"
            }`}
          >
            {weekdayLabels().map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {cells.map(({ date, inMonth }) => {
              const disabled = !inMonth || isPastDate(date, today);
              const isSelected = selected ? sameDay(date, selected) : false;
              const isToday = sameDay(date, today);
              return (
                <button
                  key={date.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => pickDate(date)}
                  className={`relative grid h-9 place-items-center rounded-lg text-sm transition sm:h-10 ${
                    disabled
                      ? editorial
                        ? "cursor-not-allowed text-[#C5D4C0]"
                        : "cursor-not-allowed text-[#3D4F44]"
                      : isSelected
                        ? "bg-[#C9A227] font-semibold text-[#051C15]"
                        : inMonth
                          ? editorial
                            ? "text-[#294937] hover:bg-[#E7EFE3]"
                            : "text-[#D8E0DA] hover:bg-white/10"
                          : editorial
                            ? "text-[#C5D4C0]"
                            : "text-[#3D4F44]"
                  } ${isToday && !isSelected ? "ring-1 ring-[#E5C158]/60" : ""}`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {showTimes ? (
          <div className="flex min-h-[220px] min-w-0 flex-col md:max-h-[340px]">
            <p
              className={`shrink-0 px-4 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-[.14em] ${
                editorial ? "text-[#8B9A8B]" : "text-[#6E7F74]"
              }`}
            >
              Time
            </p>
            <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-3 pb-4 scrollbar-thin" role="listbox" aria-label="Available times">
              {slots.map((slot) => {
                const active = value.time === slot;
                return (
                  <li key={slot}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      disabled={!value.dateIso}
                      onClick={() => onChange({ ...value, time: slot })}
                      className={`w-full rounded-lg border px-3 py-2.5 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        active
                          ? editorial
                            ? "border-[#203F30] bg-[#F5F0DF] font-semibold text-[#244936] shadow-[2px_2px_0_0_#203F30]"
                            : "border-[#E5C158] bg-gradient-to-r from-[#C9A227]/25 to-transparent text-white"
                          : editorial
                            ? "border-[#CBDCC7] bg-white text-[#617768] hover:border-[#203F30]/35"
                            : "border-white/10 text-[#C4CBB8] hover:border-white/25 hover:bg-white/5"
                      }`}
                    >
                      {slot}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

      {footerNote ? (
        <div
          className={`border-t px-5 py-4 text-[10px] leading-5 sm:px-7 ${
            editorial ? "border-[#203F30]/12 text-[#617768]" : "border-white/10 text-[#7A8B80]"
          }`}
        >
          {footerNote}
        </div>
      ) : null}
    </div>
  );
}