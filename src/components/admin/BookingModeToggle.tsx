"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Globe, Loader2, PhoneCall } from "lucide-react";
import { toggleBookingModeAction } from "@/app/admin/actions";
import type { BookingMode } from "@/lib/types";
import { cn } from "@/lib/cn";

export function BookingModeToggle({
  currentMode,
  compact = false,
}: {
  currentMode: BookingMode;
  compact?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<BookingMode>(currentMode);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSwitch(nextMode: BookingMode) {
    if (nextMode === mode || isPending) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await toggleBookingModeAction(nextMode);
      if (res.ok) {
        setMode(nextMode);
        setFeedback(
          nextMode === "online"
            ? "رزرو آنلاین فعال شد و در کل سایت اعمال گردید."
            : "حالت سایت به «فقط رزرو تلفنی و حضوری» تغییر یافت."
        );
        router.refresh();
      } else {
        setFeedback(res.error);
      }
    });
  }

  if (compact) {
    return (
      <div className="flex items-center gap-1 rounded-xl border border-sand-200 bg-sand-100 p-1">
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleSwitch("online")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition",
            mode === "online"
              ? "bg-teal-800 text-white shadow-xs"
              : "text-ink-700 hover:bg-white/70"
          )}
        >
          {isPending && mode !== "online" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Globe className="h-3 w-3" />
          )}
          <span>رزرو آنلاین</span>
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => handleSwitch("phone_only")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition",
            mode === "phone_only"
              ? "bg-brick-600 text-white shadow-xs"
              : "text-ink-700 hover:bg-white/70"
          )}
        >
          {isPending && mode !== "phone_only" ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <PhoneCall className="h-3 w-3" />
          )}
          <span>فقط تلفنی</span>
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full",
                mode === "online" ? "bg-emerald-500" : "bg-brick-600"
              )}
            />
            <h2 className="text-base font-extrabold text-ink-950">
              کنترل کلیدی حالت رزرو سایت
            </h2>
          </div>
          <p className="text-xs leading-6 text-ink-500">
            با جابه‌جا کردن این کلید، رفتار صفحه اصلی، لیست اتاق‌ها، صفحه رزرو و
            API ثبت رزرو در دیتابیس فوراً تغییر می‌کند.
          </p>
        </div>

        <div className="grid shrink-0 grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSwitch("online")}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold transition",
              mode === "online"
                ? "border-teal-800 bg-teal-800 text-white shadow-sm"
                : "border-sand-300 bg-sand-50 text-ink-700 hover:bg-sand-100"
            )}
          >
            {isPending && mode !== "online" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Globe className="h-4 w-4" />
            )}
            <span>فعال بودن رزرو آنلاین از سایت</span>
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleSwitch("phone_only")}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-bold transition",
              mode === "phone_only"
                ? "border-brick-700 bg-brick-600 text-white shadow-sm"
                : "border-sand-300 bg-sand-50 text-ink-700 hover:bg-sand-100"
            )}
          >
            {isPending && mode !== "phone_only" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PhoneCall className="h-4 w-4" />
            )}
            <span>فقط رزرو تلفنی و حضوری</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-900">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-700" />
          <span>{feedback}</span>
        </div>
      )}
    </div>
  );
}
