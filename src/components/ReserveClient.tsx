"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  CalendarDays,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  Loader2,
  PhoneCall,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import { JalaliDatePicker } from "./JalaliDatePicker";
import type { AvailableRoomType, HotelSettings, RoomType } from "@/lib/types";
import {
  addDaysISO,
  diffDaysISO,
  formatJalaliReadable,
  getTehranTodayISO,
} from "@/lib/jalali";
import {
  formatPhoneDisplay,
  formatToman,
  toPersianDigits,
} from "@/lib/format";
import { cn } from "@/lib/cn";

interface CreatedReservation {
  id: string;
  tracking_code: string;
  status: string;
  payment_status: string;
  room_type_title: string;
  check_in: string;
  check_out: string;
  nights: number;
  rooms_count: number;
  adults_count: number;
  children_count: number;
  extra_bed_count: number;
  estimated_total_rial: number;
  is_price_confirmed: boolean;
}

export function ReserveClient({
  settings,
  initialRoomTypes,
  initialCheckIn,
  initialCheckOut,
  initialAdults,
  initialRoomSlug,
}: {
  settings: HotelSettings;
  initialRoomTypes: RoomType[];
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialAdults?: number;
  initialRoomSlug?: string;
}) {
  const todayISO = getTehranTodayISO();
  const [bookingMode, setBookingMode] = useState(settings.booking_mode);
  const [checkIn, setCheckIn] = useState(
    initialCheckIn && initialCheckIn >= todayISO
      ? initialCheckIn
      : addDaysISO(todayISO, 1)
  );
  const [checkOut, setCheckOut] = useState(
    initialCheckOut && initialCheckOut > (initialCheckIn || todayISO)
      ? initialCheckOut
      : addDaysISO(todayISO, 3)
  );
  const [adults, setAdults] = useState(
    initialAdults && initialAdults >= 1 && initialAdults <= 10 ? initialAdults : 2
  );
  const [childrenCount, setChildrenCount] = useState(0);
  const [roomsCount, setRoomsCount] = useState(1);
  const [extraBedCount, setExtraBedCount] = useState(0);
  const [showCalendar, setShowCalendar] = useState(false);

  const [availableRooms, setAvailableRooms] = useState<AvailableRoomType[]>([]);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [availError, setAvailError] = useState<string | null>(null);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [guestFullName, setGuestFullName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [created, setCreated] = useState<CreatedReservation | null>(null);
  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const nights = checkIn && checkOut ? Math.max(diffDaysISO(checkIn, checkOut), 0) : 0;

  const fetchAvailability = useCallback(
    async (cIn: string, cOut: string, guestCount: number) => {
      if (!cIn || !cOut || cOut <= cIn) return;
      setLoadingAvail(true);
      setAvailError(null);
      try {
        const res = await fetch(
          `/api/availability?checkIn=${encodeURIComponent(cIn)}&checkOut=${encodeURIComponent(cOut)}&adults=${guestCount}`,
          { cache: "no-store" }
        );
        const json = await res.json();
        if (!res.ok) {
          setAvailError(json.error ?? "خطا در بررسی موجودی اتاق‌ها.");
          return;
        }
        if (json.bookingMode) {
          setBookingMode(json.bookingMode);
        }
        const rows = (json.rooms ?? []) as AvailableRoomType[];
        setAvailableRooms(rows);

        setSelectedRoomId((current) => {
          if (current && rows.some((r) => r.room_type_id === current && r.available_units > 0)) {
            return current;
          }
          if (initialRoomSlug) {
            const matched = rows.find(
              (r) => r.slug === initialRoomSlug && r.available_units > 0
            );
            if (matched) return matched.room_type_id;
          }
          return rows.find((r) => r.available_units > 0)?.room_type_id ?? null;
        });
      } catch {
        setAvailError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
      } finally {
        setLoadingAvail(false);
      }
    },
    [initialRoomSlug]
  );

  useEffect(() => {
    if (bookingMode === "online" && checkIn && checkOut && checkOut > checkIn) {
      fetchAvailability(checkIn, checkOut, Math.max(1, Math.ceil(adults / roomsCount)));
    }
  }, [bookingMode, checkIn, checkOut, adults, roomsCount, fetchAvailability]);

  const selectedRoom = useMemo(
    () => availableRooms.find((r) => r.room_type_id === selectedRoomId) ?? null,
    [availableRooms, selectedRoomId]
  );

  const maxExtraBeds = selectedRoom ? selectedRoom.extra_bed_capacity * roomsCount : 0;
  useEffect(() => {
    if (extraBedCount > maxExtraBeds) {
      setExtraBedCount(maxExtraBeds);
    }
  }, [extraBedCount, maxExtraBeds]);

  const estimatedTotalRial = useMemo(() => {
    if (!selectedRoom || nights <= 0) return 0;
    return (
      (selectedRoom.base_price_rial * roomsCount +
        selectedRoom.extra_bed_price_rial * extraBedCount) *
      nights
    );
  }, [selectedRoom, roomsCount, extraBedCount, nights]);

  // If site switched to phone-only mode (initially or mid-session), show phone booking view
  if (bookingMode !== "online") {
    return (
      <div className="mx-auto max-w-4xl space-y-8">
        <div className="overflow-hidden rounded-3xl border border-brick-600/20 bg-white shadow-sm">
          <div className="bg-brick-700 px-6 py-5 text-white sm:px-8">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-amber-300" />
              وضعیت فعلی رزرواسیون
            </div>
            <h2 className="text-2xl font-extrabold">
              رزرو در حال حاضر فقط به‌صورت تلفنی و حضوری انجام می‌شود
            </h2>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <p className="text-sm leading-8 text-ink-700">
              {settings.phone_only_message}
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href={`tel:${settings.phone_primary}`}
                className="flex items-center justify-between rounded-2xl border border-brick-600/25 bg-brick-100/50 p-5 transition hover:bg-brick-100"
              >
                <div>
                  <span className="block text-xs font-medium text-brick-700">
                    شماره تماس مستقیم پذیرش
                  </span>
                  <span
                    className="mt-1 block text-xl font-extrabold text-ink-950"
                    dir="ltr"
                  >
                    {toPersianDigits(formatPhoneDisplay(settings.phone_primary))}
                  </span>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brick-600 text-white">
                  <PhoneCall className="h-5 w-5" />
                </div>
              </a>

              <div className="rounded-2xl border border-sand-200 bg-sand-50 p-5">
                <span className="block text-xs font-medium text-ink-500">
                  مراجعه حضوری و ساعات پذیرش
                </span>
                <p className="mt-1 text-sm font-bold text-ink-950">
                  {settings.address}
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  پذیرش ۲۴ ساعته · تحویل {toPersianDigits(settings.check_in_time)} ·
                  تخلیه {toPersianDigits(settings.check_out_time)}
                </p>
              </div>
            </div>

            <div className="border-t border-sand-200 pt-5">
              <h3 className="mb-3 text-sm font-bold text-ink-950">
                انواع اتاق‌های هتل برای استعلام
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {initialRoomTypes.map((rt) => (
                  <Link
                    key={rt.id}
                    href={`/rooms/${rt.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-sand-200 p-3 transition hover:border-teal-700/30 hover:bg-sand-50"
                  >
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={rt.image_url}
                        alt={rt.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold text-ink-950">
                        {rt.title}
                      </div>
                      <div className="text-xs text-ink-500">
                        {toPersianDigits(rt.capacity_adults)} نفر · {rt.bed_summary}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  async function handleSubmitReservation(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRoom) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomTypeId: selectedRoom.room_type_id,
          checkIn,
          checkOut,
          guestFullName,
          guestPhone,
          guestEmail: guestEmail.trim(),
          adultsCount: adults,
          childrenCount,
          extraBedCount,
          roomsCount,
          specialRequests: specialRequests.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.code === "ONLINE_BOOKING_DISABLED") {
          setBookingMode("phone_only");
          return;
        }
        setSubmitError(json.error ?? "خطا در ثبت درخواست رزرو.");
        return;
      }

      setCreated(json.reservation as CreatedReservation);
      setPaymentMessage(json.payment?.message ?? null);
      setStep(3);
    } catch {
      setSubmitError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
    } finally {
      setSubmitting(false);
    }
  }

  async function copyCode() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.tracking_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-8">
      {/* Step indicator */}
      <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
        {[
          { num: 1, title: "انتخاب تاریخ و اتاق" },
          { num: 2, title: "اطلاعات مهمان" },
          { num: 3, title: "دریافت کد پیگیری" },
        ].map((s, idx) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <div key={s.num} className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition",
                    done && "bg-emerald-600 text-white",
                    active && "bg-teal-800 text-white ring-4 ring-teal-100",
                    !active && !done && "bg-sand-200 text-ink-500"
                  )}
                >
                  {done ? <Check className="h-4 w-4" /> : toPersianDigits(s.num)}
                </span>
                <span
                  className={cn(
                    "text-xs font-semibold sm:text-sm",
                    active || done ? "text-ink-950" : "text-ink-500"
                  )}
                >
                  {s.title}
                </span>
              </div>
              {idx < 2 && <div className="hidden h-px w-10 bg-sand-300 sm:block" />}
            </div>
          );
        })}
      </div>

      {/* Step 3: Confirmation */}
      {step === 3 && created && (
        <div className="animate-fade-up mx-auto max-w-2xl overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-lg">
          <div className="bg-teal-900 px-6 py-8 text-center text-white">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-extrabold">درخواست رزرو شما با موفقیت ثبت شد</h2>
            <p className="mt-2 text-sm text-sand-100/85">
              اطلاعیه رزرو جدید هم‌اکنون در پنل پذیرش هتل سینا تبریز ثبت شده است.
            </p>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-5 sm:flex-row">
              <div>
                <span className="block text-xs font-medium text-teal-800">
                  کد پیگیری اختصاصی شما
                </span>
                <span
                  className="mt-1 block font-mono text-2xl font-extrabold tracking-wider text-teal-900"
                  dir="ltr"
                >
                  {created.tracking_code}
                </span>
              </div>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-800 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-teal-900"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "کپی شد" : "کپی کد"}</span>
              </button>
            </div>

            <dl className="grid grid-cols-2 gap-4 rounded-2xl border border-sand-200 bg-sand-50 p-5 text-sm">
              <div>
                <dt className="text-xs text-ink-500">نوع اتاق</dt>
                <dd className="mt-1 font-bold text-ink-950">{created.room_type_title}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">وضعیت رزرو</dt>
                <dd className="mt-1 font-bold text-amber-800">در انتظار تأیید پذیرش</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">ورود</dt>
                <dd className="mt-1 font-bold text-ink-950">
                  {formatJalaliReadable(created.check_in)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">خروج</dt>
                <dd className="mt-1 font-bold text-ink-950">
                  {formatJalaliReadable(created.check_out)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">مدت و تعداد</dt>
                <dd className="mt-1 font-bold text-ink-950">
                  {toPersianDigits(created.nights)} شب ·{" "}
                  {toPersianDigits(created.rooms_count)} اتاق ·{" "}
                  {toPersianDigits(created.adults_count)} بزرگسال
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-500">
                  {created.is_price_confirmed ? "مبلغ برآوردی" : "مبلغ تخمینی (نرخ نمونه)"}
                </dt>
                <dd className="mt-1 font-extrabold text-teal-900">
                  {formatToman(created.estimated_total_rial)}
                </dd>
              </div>
            </dl>

            {paymentMessage && (
              <div className="flex items-start gap-2.5 rounded-xl border border-sand-200 bg-white p-4 text-xs leading-6 text-ink-700">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>{paymentMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Link
                href={`/track?code=${encodeURIComponent(created.tracking_code)}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-800 px-5 py-3 text-sm font-bold text-white transition hover:bg-teal-900"
              >
                <Search className="h-4 w-4" />
                <span>پیگیری وضعیت رزرو</span>
              </Link>
              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center rounded-xl border border-sand-300 bg-white px-5 py-3 text-sm font-semibold text-ink-900 transition hover:bg-sand-100"
              >
                بازگشت به صفحه اصلی
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Steps 1 & 2 */}
      {step !== 3 && (
        <div className="grid gap-8 lg:grid-cols-[1.55fr_0.9fr]">
          <div className="space-y-6">
            {step === 1 && (
              <>
                {/* Search Controls */}
                <div className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm">
                  <h2 className="mb-4 text-base font-extrabold text-ink-950">
                    ۱. تاریخ اقامت و تعداد مهمانان
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => setShowCalendar((v) => !v)}
                      className="flex flex-col rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5 text-right transition hover:border-teal-700/40 sm:col-span-2"
                    >
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
                        <CalendarDays className="h-3.5 w-3.5 text-teal-800" />
                        بازه اقامت ({nights > 0 ? `${toPersianDigits(nights)} شب` : "انتخاب"})
                      </span>
                      <span className="mt-1 text-sm font-bold text-ink-950">
                        {formatJalaliReadable(checkIn)} ←{" "}
                        {checkOut ? formatJalaliReadable(checkOut) : "تاریخ خروج"}
                      </span>
                    </button>

                    <div className="rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5">
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
                        <Users className="h-3.5 w-3.5 text-teal-800" />
                        بزرگسال
                      </label>
                      <select
                        value={adults}
                        onChange={(e) => setAdults(Number(e.target.value))}
                        className="mt-1 w-full bg-transparent text-sm font-bold text-ink-950 focus:outline-none"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {toPersianDigits(n)} نفر
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5">
                      <label className="flex items-center gap-1.5 text-[11px] font-medium text-ink-500">
                        <BedDouble className="h-3.5 w-3.5 text-teal-800" />
                        تعداد اتاق
                      </label>
                      <select
                        value={roomsCount}
                        onChange={(e) => setRoomsCount(Number(e.target.value))}
                        className="mt-1 w-full bg-transparent text-sm font-bold text-ink-950 focus:outline-none"
                      >
                        {[1, 2, 3].map((n) => (
                          <option key={n} value={n}>
                            {toPersianDigits(n)} اتاق
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {showCalendar && (
                    <div className="mt-4 max-w-sm">
                      <JalaliDatePicker
                        checkIn={checkIn}
                        checkOut={checkOut}
                        minDateISO={todayISO}
                        onChange={(nIn, nOut) => {
                          setCheckIn(nIn);
                          setCheckOut(nOut);
                          if (nIn && nOut) setShowCalendar(false);
                        }}
                      />
                    </div>
                  )}

                  <div className="mt-4 grid gap-4 border-t border-sand-200 pt-4 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl bg-sand-50 px-3.5 py-2">
                      <span className="text-xs font-medium text-ink-700">تعداد کودک همراه</span>
                      <select
                        value={childrenCount}
                        onChange={(e) => setChildrenCount(Number(e.target.value))}
                        className="bg-transparent text-sm font-bold text-ink-950 focus:outline-none"
                      >
                        {[0, 1, 2, 3].map((n) => (
                          <option key={n} value={n}>
                            {n === 0 ? "بدون کودک" : `${toPersianDigits(n)} کودک`}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-between rounded-xl bg-sand-50 px-3.5 py-2">
                      <span className="text-xs font-medium text-ink-700">
                        تخت اضافه (سرویس خواب)
                      </span>
                      <select
                        value={extraBedCount}
                        onChange={(e) => setExtraBedCount(Number(e.target.value))}
                        disabled={maxExtraBeds === 0}
                        className="bg-transparent text-sm font-bold text-ink-950 focus:outline-none disabled:opacity-50"
                      >
                        {Array.from({ length: Math.max(maxExtraBeds, 0) + 1 }, (_, n) => (
                          <option key={n} value={n}>
                            {n === 0 ? "نیاز ندارم" : `${toPersianDigits(n)} عدد`}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Available rooms list */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-ink-950">
                      ۲. انتخاب اتاق موجود
                    </h2>
                    {loadingAvail && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-teal-800">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        در حال استعلام ظرفیت...
                      </span>
                    )}
                  </div>

                  {availError && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{availError}</span>
                    </div>
                  )}

                  {!loadingAvail && availableRooms.length === 0 && !availError && (
                    <div className="rounded-2xl border border-sand-200 bg-white p-8 text-center text-sm text-ink-500">
                      برای تعداد مهمان انتخاب‌شده اتاق واحدی پیدا نشد؛ تعداد اتاق را
                      افزایش دهید یا با پذیرش تماس بگیرید.
                    </div>
                  )}

                  <div className="space-y-3">
                    {availableRooms.map((room) => {
                      const canBook = room.available_units >= roomsCount;
                      const isSelected = selectedRoomId === room.room_type_id;
                      return (
                        <button
                          key={room.room_type_id}
                          type="button"
                          disabled={!canBook}
                          onClick={() => setSelectedRoomId(room.room_type_id)}
                          className={cn(
                            "flex w-full flex-col gap-4 rounded-2xl border bg-white p-4 text-right transition sm:flex-row",
                            isSelected
                              ? "border-teal-700 ring-2 ring-teal-100 shadow-md"
                              : "border-sand-200 hover:border-sand-300",
                            !canBook && "cursor-not-allowed opacity-60"
                          )}
                        >
                          <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl sm:w-44">
                            <Image
                              src={room.image_url}
                              alt={room.title}
                              fill
                              className="object-cover"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="text-base font-extrabold text-ink-950">
                                  {room.title}
                                </h3>
                                <span
                                  className={cn(
                                    "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                                    canBook
                                      ? "bg-emerald-50 text-emerald-800"
                                      : "bg-rose-50 text-rose-700"
                                  )}
                                >
                                  {canBook
                                    ? `${toPersianDigits(room.available_units)} واحد موجود`
                                    : "ظرفیت تکمیل"}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-6 text-ink-500">
                                {room.short_description}
                              </p>
                              <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-ink-700">
                                <span className="inline-flex items-center gap-1 rounded-md bg-sand-100 px-2 py-1">
                                  <Users className="h-3 w-3 text-teal-800" />
                                  {toPersianDigits(room.capacity_adults)} نفر
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-md bg-sand-100 px-2 py-1">
                                  <BedDouble className="h-3 w-3 text-teal-800" />
                                  {room.bed_summary}
                                </span>
                                {room.breakfast_included && (
                                  <span className="inline-flex items-center gap-1 rounded-md bg-sand-100 px-2 py-1">
                                    <Coffee className="h-3 w-3 text-teal-800" />
                                    با صبحانه
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 pt-3">
                              <div>
                                <span className="block text-[10px] text-ink-500">
                                  {room.is_price_confirmed
                                    ? "نرخ هر شب"
                                    : "نرخ نمونه هر شب (استعلام نهایی)"}
                                </span>
                                <span className="text-sm font-extrabold text-teal-900">
                                  {formatToman(room.base_price_rial)}
                                </span>
                              </div>
                              <span
                                className={cn(
                                  "rounded-lg px-3 py-1.5 text-xs font-bold",
                                  isSelected
                                    ? "bg-teal-800 text-white"
                                    : "bg-sand-100 text-ink-700"
                                )}
                              >
                                {isSelected ? "انتخاب شده ✓" : "انتخاب اتاق"}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {step === 2 && selectedRoom && (
              <form
                id="guest-info-form"
                onSubmit={handleSubmitReservation}
                className="animate-fade-up space-y-5 rounded-2xl border border-sand-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-sand-200 pb-4">
                  <div>
                    <h2 className="text-lg font-extrabold text-ink-950">
                      اطلاعات مهمان و ثبت درخواست رزرو
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-500">
                      کد پیگیری رزرو بلافاصله پس از ثبت نمایش داده می‌شود.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-sand-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-sand-100"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    تغییر اتاق
                  </button>
                </div>

                {submitError && (
                  <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="guestFullName"
                      className="block text-xs font-bold text-ink-900"
                    >
                      نام و نام خانوادگی سرپرست *
                    </label>
                    <input
                      id="guestFullName"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      value={guestFullName}
                      onChange={(e) => setGuestFullName(e.target.value)}
                      placeholder="مثلاً: رضا تبریزی"
                      className="w-full rounded-xl border border-sand-300 bg-sand-50/50 px-4 py-3 text-sm text-ink-950 transition focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="guestPhone"
                      className="block text-xs font-bold text-ink-900"
                    >
                      شماره موبایل (برای تماس و پیگیری) *
                    </label>
                    <input
                      id="guestPhone"
                      type="tel"
                      required
                      dir="ltr"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="09141234567"
                      className="w-full rounded-xl border border-sand-300 bg-sand-50/50 px-4 py-3 text-left text-sm text-ink-950 transition focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="guestEmail"
                    className="block text-xs font-bold text-ink-900"
                  >
                    ایمیل (اختیاری)
                  </label>
                  <input
                    id="guestEmail"
                    type="email"
                    dir="ltr"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className="w-full rounded-xl border border-sand-300 bg-sand-50/50 px-4 py-3 text-left text-sm text-ink-950 transition focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="specialRequests"
                    className="block text-xs font-bold text-ink-900"
                  >
                    توضیحات یا درخواست ویژه (اختیاری)
                  </label>
                  <textarea
                    id="specialRequests"
                    rows={3}
                    maxLength={600}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="مثلاً: ساعت تقریبی ورود، ترجیح سرویس بهداشتی ایرانی/فرنگی، نیاز به پارکینگ..."
                    className="w-full rounded-xl border border-sand-300 bg-sand-50/50 px-4 py-3 text-sm text-ink-950 transition focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div className="rounded-xl border border-teal-100 bg-teal-50/80 p-4 text-xs leading-6 text-teal-900">
                  <strong>یادآوری پرداخت:</strong> {settings.online_booking_note}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting
                      ? "در حال ثبت درخواست رزرو..."
                      : "ثبت نهایی درخواست رزرو"}
                  </span>
                </button>
              </form>
            )}
          </div>

          {/* Sticky summary */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm">
              <div className="border-b border-sand-200 bg-sand-100/70 px-5 py-4">
                <h3 className="text-sm font-extrabold text-ink-950">خلاصه رزرو شما</h3>
              </div>

              <div className="space-y-4 p-5 text-sm">
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">تاریخ ورود</span>
                    <span className="font-bold text-ink-950">
                      {formatJalaliReadable(checkIn)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">تاریخ خروج</span>
                    <span className="font-bold text-ink-950">
                      {checkOut ? formatJalaliReadable(checkOut) : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">مدت اقامت</span>
                    <span className="font-bold text-ink-950">
                      {toPersianDigits(nights)} شب
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">مهمانان</span>
                    <span className="font-bold text-ink-950">
                      {toPersianDigits(adults)} بزرگسال
                      {childrenCount > 0
                        ? `، ${toPersianDigits(childrenCount)} کودک`
                        : ""}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">اتاق انتخابی</span>
                    <span className="font-bold text-ink-950">
                      {selectedRoom
                        ? `${selectedRoom.title} (×${toPersianDigits(roomsCount)})`
                        : "انتخاب نشده"}
                    </span>
                  </div>
                  {extraBedCount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-ink-500">تخت اضافه</span>
                      <span className="font-bold text-ink-950">
                        {toPersianDigits(extraBedCount)} عدد
                      </span>
                    </div>
                  )}
                </div>

                <div className="border-t border-sand-200 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium text-ink-700">
                      {selectedRoom && !selectedRoom.is_price_confirmed
                        ? "برآورد کل (نرخ نمونه)"
                        : "مبلغ برآوردی کل"}
                    </span>
                    <span className="text-lg font-extrabold text-teal-900">
                      {estimatedTotalRial > 0
                        ? formatToman(estimatedTotalRial)
                        : "—"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-5 text-ink-500">
                    پرداخت در این مرحله دریافت نمی‌شود. تأیید نهایی و تسویه پس از
                    هماهنگی با پذیرش انجام می‌گردد.
                  </p>
                </div>

                {step === 1 && (
                  <button
                    type="button"
                    disabled={!selectedRoom || nights <= 0 || loadingAvail}
                    onClick={() => {
                      setStep(2);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-full rounded-xl bg-teal-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    ادامه و ورود اطلاعات مهمان
                  </button>
                )}

                <div className="border-t border-sand-200 pt-3 text-center">
                  <a
                    href={`tel:${settings.phone_primary}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-700 hover:text-teal-800"
                    dir="ltr"
                  >
                    <PhoneCall className="h-3.5 w-3.5 text-teal-700" />
                    <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
