"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAYS_SHORT,
  getJalaliMonthLength,
  getJalaliMonthStartWeekday,
  getTehranTodayISO,
  isoToJalali,
  jalaliToISO,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

interface JalaliDatePickerProps {
  checkIn: string;
  checkOut: string;
  onChange: (nextCheckIn: string, nextCheckOut: string) => void;
  minDateISO?: string;
}

export function JalaliDatePicker({
  checkIn,
  checkOut,
  onChange,
  minDateISO,
}: JalaliDatePickerProps) {
  const todayISO = minDateISO ?? getTehranTodayISO();
  const initialJ = useMemo(() => isoToJalali(checkIn || todayISO), [checkIn, todayISO]);
  const [viewYear, setViewYear] = useState(initialJ.jy);
  const [viewMonth, setViewMonth] = useState(initialJ.jm);
  const [selectingCheckOut, setSelectingCheckOut] = useState(false);

  const monthLength = getJalaliMonthLength(viewYear, viewMonth);
  const startWeekday = getJalaliMonthStartWeekday(viewYear, viewMonth);

  const todayJ = isoToJalali(todayISO);
  const canGoPrev =
    viewYear > todayJ.jy || (viewYear === todayJ.jy && viewMonth > todayJ.jm);

  function prevMonth() {
    if (!canGoPrev) return;
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleSelectDay(day: number) {
    const clickedISO = jalaliToISO(viewYear, viewMonth, day);
    if (clickedISO < todayISO) return;

    if (!selectingCheckOut || !checkIn) {
      onChange(clickedISO, "");
      setSelectingCheckOut(true);
      return;
    }

    if (clickedISO <= checkIn) {
      onChange(clickedISO, "");
      setSelectingCheckOut(true);
      return;
    }

    onChange(checkIn, clickedISO);
    setSelectingCheckOut(false);
  }

  const cells: Array<{ day: number | null; iso?: string }> = [];
  for (let i = 0; i < startWeekday; i++) cells.push({ day: null });
  for (let d = 1; d <= monthLength; d++) {
    cells.push({ day: d, iso: jalaliToISO(viewYear, viewMonth, d) });
  }

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-lg">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={prevMonth}
          disabled={!canGoPrev}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sand-200 text-ink-700 transition hover:bg-sand-100 disabled:opacity-35 disabled:hover:bg-transparent"
          aria-label="ماه قبل"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className="text-sm font-bold text-ink-950">
          {JALALI_MONTH_NAMES[viewMonth - 1]} {toPersianDigits(viewYear)}
        </div>

        <button
          type="button"
          onClick={nextMonth}
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sand-200 text-ink-700 transition hover:bg-sand-100"
          aria-label="ماه بعد"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-500">
        {JALALI_WEEKDAYS_SHORT.map((wd) => (
          <div key={wd} className="py-1">
            {wd}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.iso) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const isPast = cell.iso < todayISO;
          const isStart = cell.iso === checkIn;
          const isEnd = cell.iso === checkOut;
          const inRange =
            Boolean(checkIn && checkOut) &&
            cell.iso > checkIn &&
            cell.iso < checkOut;

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={isPast}
              onClick={() => handleSelectDay(cell.day!)}
              className={cn(
                "relative flex h-9 items-center justify-center rounded-lg text-xs font-medium transition",
                isPast && "cursor-not-allowed text-ink-500/35 line-through",
                !isPast && !isStart && !isEnd && !inRange && "text-ink-900 hover:bg-sand-100",
                inRange && "bg-teal-50 text-teal-900",
                (isStart || isEnd) && "bg-teal-800 font-bold text-white shadow-sm"
              )}
            >
              {toPersianDigits(cell.day)}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-sand-200 pt-2.5 text-[11px] text-ink-500">
        <span>
          {selectingCheckOut && checkIn && !checkOut
            ? "تاریخ خروج را انتخاب کنید"
            : "ابتدا تاریخ ورود و سپس خروج را انتخاب کنید"}
        </span>
        <span className="font-medium text-teal-800">تقویم شمسی</span>
      </div>
    </div>
  );
}
