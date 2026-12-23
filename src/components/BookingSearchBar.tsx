"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, PhoneCall, Search, Users } from "lucide-react";
import { JalaliDatePicker } from "./JalaliDatePicker";
import {
  addDaysISO,
  diffDaysISO,
  formatJalaliReadable,
  getTehranTodayISO,
} from "@/lib/jalali";
import { formatPhoneDisplay, toPersianDigits } from "@/lib/format";
import type { HotelSettings } from "@/lib/types";

export function BookingSearchBar({ settings }: { settings: HotelSettings }) {
  const router = useRouter();
  const isOnline = settings.booking_mode === "online";
  const todayISO = getTehranTodayISO();
  const [checkIn, setCheckIn] = useState(addDaysISO(todayISO, 1));
  const [checkOut, setCheckOut] = useState(addDaysISO(todayISO, 3));
  const [adults, setAdults] = useState(2);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setCalendarOpen(false);
      }
    }
    if (calendarOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [calendarOpen]);

  const nights = checkIn && checkOut ? Math.max(diffDaysISO(checkIn, checkOut), 0) : 0;

  if (!isOnline) {
    return (
      <div className="rounded-2xl border border-brick-600/20 bg-white/95 p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-brick-100 px-3 py-1 text-xs font-bold text-brick-700">
              <span className="h-2 w-2 rounded-full bg-brick-600" />
              رزرو فعلاً فقط به‌صورت تلفنی و حضوری
            </div>
            <p className="text-sm text-ink-700">{settings.phone_only_message}</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <a
              href={`tel:${settings.phone_primary}`}
              className="inline-flex items-center gap-2 rounded-xl bg-brick-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brick-700"
              dir="ltr"
            >
              <PhoneCall className="h-4 w-4" />
              <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const validOut =
      checkOut && checkOut > checkIn ? checkOut : addDaysISO(checkIn, 1);
    router.push(`/reserve?checkIn=${checkIn}&checkOut=${validOut}&adults=${adults}`);
  }

  return (
    <div ref={containerRef} className="relative">
      <form
        onSubmit={handleSearch}
        className="grid gap-3 rounded-2xl border border-sand-200/90 bg-white/95 p-3 shadow-2xl backdrop-blur-md md:grid-cols-[1.45fr_0.8fr_0.85fr] md:items-center md:p-3.5"
      >
        <button
          type="button"
          onClick={() => setCalendarOpen((v) => !v)}
          className="flex items-center gap-3 rounded-xl border border-sand-200 bg-sand-50/80 px-4 py-3 text-right transition hover:border-teal-700/40"
        >
          <CalendarDays className="h-5 w-5 shrink-0 text-teal-800" />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-medium text-ink-500">
              تاریخ ورود و خروج ({nights > 0 ? `${toPersianDigits(nights)} شب` : "انتخاب کنید"})
            </div>
            <div className="truncate text-sm font-bold text-ink-950">
              {checkIn ? formatJalaliReadable(checkIn) : "انتخاب ورود"}
              <span className="mx-2 text-ink-500">←</span>
              {checkOut ? formatJalaliReadable(checkOut) : "انتخاب خروج"}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-3 rounded-xl border border-sand-200 bg-sand-50/80 px-4 py-3">
          <Users className="h-5 w-5 shrink-0 text-teal-800" />
          <div className="flex-1">
            <label
              htmlFor="hero-adults"
              className="block text-[11px] font-medium text-ink-500"
            >
              تعداد بزرگسال
            </label>
            <select
              id="hero-adults"
              value={adults}
              onChange={(e) => setAdults(Number(e.target.value))}
              className="w-full bg-transparent text-sm font-bold text-ink-950 focus:outline-none"
            >
              {[1, 2, 3, 4].map((num) => (
                <option key={num} value={num}>
                  {toPersianDigits(num)} نفر بزرگسال
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex h-full min-h-[54px] items-center justify-center gap-2 rounded-xl bg-teal-800 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900"
        >
          <Search className="h-4 w-4" />
          <span>جستجو و رزرو آنلاین</span>
        </button>
      </form>

      {calendarOpen && (
        <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-full max-w-sm animate-fade-in">
          <JalaliDatePicker
            checkIn={checkIn}
            checkOut={checkOut}
            minDateISO={todayISO}
            onChange={(nextIn, nextOut) => {
              setCheckIn(nextIn);
              setCheckOut(nextOut);
              if (nextIn && nextOut) {
                setCalendarOpen(false);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
