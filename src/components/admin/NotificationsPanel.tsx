"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BellRing, Check, CheckCheck, Info, Settings2 } from "lucide-react";
import {
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/app/admin/actions";
import type { AdminNotification } from "@/lib/types";
import { formatJalaliDateTime } from "@/lib/jalali";
import { cn } from "@/lib/cn";

export function NotificationsPanel({
  notifications,
}: {
  notifications: AdminNotification[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const unread = notifications.filter((n) => !n.is_read).length;

  function markOne(id: string) {
    startTransition(async () => {
      await markNotificationReadAction(id);
      router.refresh();
    });
  }

  function markAll() {
    startTransition(async () => {
      await markAllNotificationsReadAction();
      router.refresh();
    });
  }

  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BellRing className="h-5 w-5 text-teal-800" />
          <h2 className="text-base font-extrabold text-ink-950">
            اعلان‌های داخلی پنل مدیریت
          </h2>
        </div>

        {unread > 0 && (
          <button
            type="button"
            disabled={isPending}
            onClick={markAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sand-200 bg-sand-50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition hover:bg-sand-100 disabled:opacity-50"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>علامت‌زدن همه به عنوان خوانده‌شده</span>
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="rounded-xl bg-sand-50 p-6 text-center text-xs text-ink-500">
          هنوز اعلانی ثبت نشده است.
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={cn(
                "flex flex-col gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-start sm:justify-between",
                notif.is_read
                  ? "border-sand-200 bg-sand-50/50"
                  : "border-teal-200 bg-teal-50/60"
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                    notif.type === "new_reservation"
                      ? "bg-teal-800 text-white"
                      : notif.type === "booking_mode_changed"
                      ? "bg-brick-600 text-white"
                      : "bg-sand-200 text-ink-700"
                  )}
                >
                  {notif.type === "booking_mode_changed" ? (
                    <Settings2 className="h-4 w-4" />
                  ) : notif.type === "new_reservation" ? (
                    <BellRing className="h-4 w-4" />
                  ) : (
                    <Info className="h-4 w-4" />
                  )}
                </div>

                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-extrabold text-ink-950">
                      {notif.title}
                    </h3>
                    {!notif.is_read && (
                      <span className="rounded-full bg-brick-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        جدید
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-5 text-ink-700">{notif.body}</p>
                  <div className="text-[11px] text-ink-500">
                    {formatJalaliDateTime(notif.created_at)}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {notif.reservation_id && (
                  <Link
                    href="/admin/reservations"
                    className="rounded-lg border border-sand-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink-900 hover:bg-sand-100"
                  >
                    مشاهده رزرو
                  </Link>
                )}
                {!notif.is_read && (
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => markOne(notif.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-800 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-teal-900 disabled:opacity-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>خواندم</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
