"use client";

import { useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coffee,
  Loader2,
  PhoneCall,
  Search,
  Users,
} from "lucide-react";
import type { GuestReservationLookup, HotelSettings } from "@/lib/types";
import {
  PAYMENT_STATUS_META,
  RESERVATION_STATUS_META,
  SOURCE_LABELS,
  formatPhoneDisplay,
  formatToman,
  toPersianDigits,
} from "@/lib/format";
import { formatJalaliDateTime, formatJalaliReadable } from "@/lib/jalali";
import { cn } from "@/lib/cn";

const TIMELINE_STEPS = [
  { key: "pending", label: "ثبت درخواست" },
  { key: "confirmed", label: "تأیید پذیرش" },
  { key: "checked_in", label: "تحویل اتاق" },
  { key: "checked_out", label: "پایان اقامت" },
] as const;

export function TrackClient({
  settings,
  initialCode = "",
}: {
  settings: HotelSettings;
  initialCode?: string;
}) {
  const [trackingCode, setTrackingCode] = useState(initialCode);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GuestReservationLookup | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/reservations/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingCode, phone }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "رزروی با این مشخصات یافت نشد.");
        return;
      }
      setResult(json.reservation as GuestReservationLookup);
    } catch {
      setError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo() {
    setTrackingCode("SINA-DEMO101");
    setPhone("09141234567");
  }

  const currentStepIndex = result
    ? TIMELINE_STEPS.findIndex((s) => s.key === result.status)
    : -1;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="trackingCode"
              className="block text-xs font-bold text-ink-900"
            >
              کد پیگیری رزرو *
            </label>
            <input
              id="trackingCode"
              type="text"
              required
              dir="ltr"
              value={trackingCode}
              onChange={(e) => setTrackingCode(e.target.value)}
              placeholder="SINA-XXXXXXXX"
              className="w-full rounded-xl border border-sand-300 bg-sand-50/50 px-4 py-3 text-left font-mono text-sm uppercase tracking-wider text-ink-950 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="trackPhone" className="block text-xs font-bold text-ink-900">
              شماره موبایل ثبت‌شده *
            </label>
            <input
              id="trackPhone"
              type="tel"
              required
              dir="ltr"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09141234567"
              className="w-full rounded-xl border border-sand-300 bg-sand-50/50 px-4 py-3 text-left text-sm text-ink-950 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-teal-900 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            <span>{loading ? "در حال جستجو..." : "استعلام وضعیت رزرو"}</span>
          </button>

          <button
            type="button"
            onClick={fillDemo}
            className="text-xs font-semibold text-teal-800 underline-offset-4 hover:underline"
          >
            پرکردن با یک رزرو نمونه (SINA-DEMO101)
          </button>
        </div>
      </form>

      {result && (
        <div className="animate-fade-up overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-md">
          <div className="flex flex-col gap-4 border-b border-sand-200 bg-sand-100/70 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono text-lg font-extrabold tracking-wide text-teal-900"
                  dir="ltr"
                >
                  {result.tracking_code}
                </span>
                {result.is_demo && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                    رزرو نمونه (تستی)
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-ink-500">
                ثبت‌شده در {formatJalaliDateTime(result.created_at)} · روش ثبت:{" "}
                {SOURCE_LABELS[result.source]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold",
                  RESERVATION_STATUS_META[result.status].badgeClass
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    RESERVATION_STATUS_META[result.status].dotClass
                  )}
                />
                {RESERVATION_STATUS_META[result.status].label}
              </span>
              <span
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold",
                  PAYMENT_STATUS_META[result.payment_status].badgeClass
                )}
              >
                {PAYMENT_STATUS_META[result.payment_status].label}
              </span>
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            {/* Progress timeline for non-cancelled reservations */}
            {currentStepIndex >= 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {TIMELINE_STEPS.map((st, idx) => {
                  const completed = idx <= currentStepIndex;
                  return (
                    <div
                      key={st.key}
                      className={cn(
                        "flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold",
                        completed
                          ? "border-teal-200 bg-teal-50 text-teal-900"
                          : "border-sand-200 bg-sand-50 text-ink-500"
                      )}
                    >
                      <CheckCircle2
                        className={cn(
                          "h-4 w-4 shrink-0",
                          completed ? "text-teal-700" : "text-sand-300"
                        )}
                      />
                      <span>{st.label}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800">
                {RESERVATION_STATUS_META[result.status].description}
              </div>
            )}

            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl sm:w-48">
                <Image
                  src={result.room_type_image_url}
                  alt={result.room_type_title}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="flex-1 space-y-3 text-sm">
                <h3 className="text-lg font-extrabold text-ink-950">
                  {result.room_type_title}
                </h3>
                <p className="text-xs text-ink-500">
                  به نام: <strong className="text-ink-900">{result.guest_full_name}</strong>
                </p>

                <div className="grid gap-2.5 text-xs text-ink-700 sm:grid-cols-2">
                  <div className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2.5">
                    <CalendarDays className="h-4 w-4 text-teal-800" />
                    <span>ورود: {formatJalaliReadable(result.check_in)}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2.5">
                    <Clock className="h-4 w-4 text-teal-800" />
                    <span>خروج: {formatJalaliReadable(result.check_out)}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2.5">
                    <Users className="h-4 w-4 text-teal-800" />
                    <span>
                      {toPersianDigits(result.nights)} شب ·{" "}
                      {toPersianDigits(result.rooms_count)} اتاق ·{" "}
                      {toPersianDigits(result.adults_count)} بزرگسال
                    </span>
                  </div>
                  {result.breakfast_included && (
                    <div className="flex items-center gap-2 rounded-xl bg-sand-50 px-3 py-2.5">
                      <Coffee className="h-4 w-4 text-teal-800" />
                      <span>همراه با صبحانه</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {result.special_requests && (
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-4 text-xs leading-6 text-ink-700">
                <strong>درخواست ثبت‌شده:</strong> {result.special_requests}
              </div>
            )}

            <div className="flex flex-col items-start justify-between gap-4 border-t border-sand-200 pt-5 sm:flex-row sm:items-center">
              <div>
                <span className="block text-xs text-ink-500">
                  {result.final_total_rial !== null
                    ? "مبلغ نهایی تأییدشده"
                    : result.is_price_confirmed
                    ? "مبلغ برآوردی"
                    : "مبلغ تخمینی (بر اساس نرخ نمونه)"}
                </span>
                <span className="text-xl font-extrabold text-teal-900">
                  {formatToman(result.final_total_rial ?? result.estimated_total_rial)}
                </span>
              </div>

              <a
                href={`tel:${settings.phone_primary}`}
                className="inline-flex items-center gap-2 rounded-xl border border-sand-300 bg-white px-4 py-2.5 text-xs font-bold text-ink-900 transition hover:bg-sand-100"
                dir="ltr"
              >
                <PhoneCall className="h-4 w-4 text-teal-700" />
                <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
