"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CreditCard, Loader2, ShieldCheck } from "lucide-react";
import { updateHotelSettingsAction } from "@/app/admin/actions";
import { BookingModeToggle } from "./BookingModeToggle";
import type { AuditLog, HotelSettings } from "@/lib/types";
import { formatJalaliDateTime } from "@/lib/jalali";

const ACTION_LABELS: Record<string, string> = {
  booking_mode_changed: "تغییر حالت رزرو سایت",
  settings_updated: "ویرایش تنظیمات هتل",
  reservation_updated: "به‌روزرسانی وضعیت رزرو",
  manual_reservation_created: "ثبت رزرو تلفنی/حضوری",
  room_type_updated: "ویرایش تیپ/تعرفه اتاق",
};

export function SettingsManager({
  settings,
  auditLogs,
  paymentSummary,
}: {
  settings: HotelSettings;
  auditLogs: AuditLog[];
  paymentSummary: {
    activeProvider: string;
    displayName: string;
    isOnlineGatewayConnected: boolean;
    supportedFutureProviders: string[];
  };
}) {
  const router = useRouter();
  const [phonePrimary, setPhonePrimary] = useState(settings.phone_primary);
  const [phoneSecondary, setPhoneSecondary] = useState(settings.phone_secondary ?? "");
  const [address, setAddress] = useState(settings.address);
  const [checkInTime, setCheckInTime] = useState(settings.check_in_time);
  const [checkOutTime, setCheckOutTime] = useState(settings.check_out_time);
  const [banner, setBanner] = useState(settings.announcement_banner ?? "");
  const [phoneOnlyMessage, setPhoneOnlyMessage] = useState(settings.phone_only_message);
  const [onlineNote, setOnlineNote] = useState(settings.online_booking_note);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await updateHotelSettingsAction({
        phone_primary: phonePrimary,
        phone_secondary: phoneSecondary,
        address,
        check_in_time: checkInTime,
        check_out_time: checkOutTime,
        announcement_banner: banner,
        phone_only_message: phoneOnlyMessage,
        online_booking_note: onlineNote,
      });
      setFeedback(
        res.ok ? "تنظیمات با موفقیت ذخیره و در کل سایت اعمال شد." : res.error
      );
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <BookingModeToggle currentMode={settings.booking_mode} />

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-base font-extrabold text-ink-950">
          اطلاعات تماس، نشانی و پیام‌های سایت
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-900">تلفن اصلی پذیرش</label>
            <input
              required
              dir="ltr"
              value={phonePrimary}
              onChange={(e) => setPhonePrimary(e.target.value)}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-left text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-900">
              شماره تماس دوم / رزرواسیون (اختیاری)
            </label>
            <input
              dir="ltr"
              value={phoneSecondary}
              onChange={(e) => setPhoneSecondary(e.target.value)}
              placeholder="پس از تأیید مالک"
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-left text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[2fr_0.6fr_0.6fr]">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-900">نشانی هتل</label>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-900">ساعت تحویل</label>
            <input
              required
              dir="ltr"
              value={checkInTime}
              onChange={(e) => setCheckInTime(e.target.value)}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-left text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-ink-900">ساعت تخلیه</label>
            <input
              required
              dir="ltr"
              value={checkOutTime}
              onChange={(e) => setCheckOutTime(e.target.value)}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-left text-sm"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-900">
            پیام نوار بالای سایت (در حالت رزرو آنلاین)
          </label>
          <input
            value={banner}
            onChange={(e) => setBanner(e.target.value)}
            className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-900">
            پیام نمایشی در حالت «فقط رزرو تلفنی و حضوری»
          </label>
          <textarea
            rows={2}
            required
            value={phoneOnlyMessage}
            onChange={(e) => setPhoneOnlyMessage(e.target.value)}
            className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-ink-900">
            توضیح فرآیند رزرو آنلاین (بدون درگاه پرداخت فعلی)
          </label>
          <textarea
            rows={2}
            required
            value={onlineNote}
            onChange={(e) => setOnlineNote(e.target.value)}
            className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3.5 py-2.5 text-sm"
          />
        </div>

        {feedback && (
          <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs font-semibold text-teal-900">
            <CheckCircle2 className="h-4 w-4" />
            <span>{feedback}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-900 disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>ذخیره تنظیمات سایت</span>
        </button>
      </form>

      {/* Future Payment Gateway Readiness Card */}
      <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
            <CreditCard className="h-5 w-5" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-sm font-extrabold text-ink-950">
              آمادگی زیرساخت درگاه پرداخت آنلاین (فاز بعدی)
            </h3>
            <p className="text-xs leading-6 text-ink-600">
              وضعیت فعلی: <strong>{paymentSummary.displayName}</strong>. جدول{" "}
              <code className="rounded bg-sand-100 px-1">payment_transactions</code> و
              لایه آداپتور پرداخت (<code className="rounded bg-sand-100 px-1">src/lib/payments</code>)
              ایجاد شده‌اند تا در فاز دوم، درگاه‌های ایرانی (زرین‌پال، سامان، به‌پرداخت
              ملت، آیدی‌پی یا سداد) بدون بازنویسی فرم‌ها و دیتابیس اضافه شوند.
            </p>
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-teal-800" />
          <h3 className="text-sm font-extrabold text-ink-950">
            گزارش آخرین تغییرات مدیریتی
          </h3>
        </div>
        {auditLogs.length === 0 ? (
          <p className="text-xs text-ink-500">هنوز تغییری ثبت نشده است.</p>
        ) : (
          <ul className="divide-y divide-sand-200 text-xs">
            {auditLogs.map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5"
              >
                <span className="font-semibold text-ink-900">
                  {ACTION_LABELS[log.action] ?? log.action}
                </span>
                <span className="text-ink-500">
                  {formatJalaliDateTime(log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
