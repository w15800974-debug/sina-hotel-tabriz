import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BedDouble,
  BellRing,
  CalendarCheck2,
  Clock3,
  Users,
} from "lucide-react";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { BookingModeToggle } from "@/components/admin/BookingModeToggle";
import { NotificationsPanel } from "@/components/admin/NotificationsPanel";
import { createClient } from "@/lib/supabase/server";
import { getHotelSettings } from "@/lib/data";
import type { AdminNotification, ReservationRecord } from "@/lib/types";
import {
  RESERVATION_STATUS_META,
  formatToman,
  toPersianDigits,
} from "@/lib/format";
import { formatJalaliDate } from "@/lib/jalali";
import { cn } from "@/lib/cn";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "داشبورد مدیریت",
};

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const [
    settings,
    { data: reservationsData },
    { data: roomsData },
    { data: notificationsData },
  ] = await Promise.all([
    getHotelSettings(),
    supabase
      .from("reservations")
      .select("*, room_types(id, title, slug, is_price_confirmed)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("rooms").select("id, status"),
    supabase
      .from("admin_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const reservations = (reservationsData ?? []) as ReservationRecord[];
  const rooms = roomsData ?? [];
  const notifications = (notificationsData ?? []) as AdminNotification[];

  const pendingCount = reservations.filter((r) => r.status === "pending").length;
  const activeStayCount = reservations.filter((r) => r.status === "checked_in").length;
  const availableRoomsCount = rooms.filter((r) => r.status === "available").length;
  const unreadNotifsCount = notifications.filter((n) => !n.is_read).length;

  return (
    <AdminGuardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-950">
            داشبورد مدیریت هتل سینا تبریز
          </h1>
          <p className="mt-1 text-xs text-ink-500">
            مدیریت سریع حالت رزرو سایت، درخواست‌های جدید، اتاق‌ها و اعلان‌های داخلی.
          </p>
        </div>

        {/* Key site booking mode switch */}
        <BookingModeToggle currentMode={settings.booking_mode} />

        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "در انتظار تأیید",
              value: pendingCount,
              sub: "نیاز به تماس و تأیید پذیرش",
              icon: Clock3,
              tone: "text-amber-700 bg-amber-50",
            },
            {
              label: "اقامت‌های فعال",
              value: activeStayCount,
              sub: "مهمانان مقیم فعلی",
              icon: Users,
              tone: "text-sky-700 bg-sky-50",
            },
            {
              label: "اتاق‌های آماده تحویل",
              value: availableRoomsCount,
              sub: `از مجموع ${toPersianDigits(rooms.length)} واحد ثبت‌شده`,
              icon: BedDouble,
              tone: "text-emerald-700 bg-emerald-50",
            },
            {
              label: "اعلان‌های خوانده‌نشده",
              value: unreadNotifsCount,
              sub: "فقط داخل پنل مدیریت",
              icon: BellRing,
              tone: "text-brick-700 bg-brick-100",
            },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div
                key={kpi.label}
                className="flex items-start justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <span className="text-xs font-medium text-ink-500">
                    {kpi.label}
                  </span>
                  <div className="mt-1 text-3xl font-extrabold text-ink-950">
                    {toPersianDigits(kpi.value)}
                  </div>
                  <div className="mt-1 text-[11px] text-ink-500">{kpi.sub}</div>
                </div>
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-xl",
                    kpi.tone
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* In-panel Notifications */}
        <NotificationsPanel notifications={notifications} />

        {/* Recent Reservations */}
        <div className="overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 px-6 py-4">
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="h-5 w-5 text-teal-800" />
              <h2 className="text-base font-extrabold text-ink-950">
                آخرین رزروها
              </h2>
            </div>
            <Link
              href="/admin/reservations"
              className="inline-flex items-center gap-1 text-xs font-bold text-teal-800 hover:underline"
            >
              <span>مدیریت همه رزروها</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-sand-200 text-right text-xs">
              <thead className="bg-sand-50 text-ink-700">
                <tr>
                  <th className="px-5 py-3 font-bold">کد</th>
                  <th className="px-5 py-3 font-bold">مهمان</th>
                  <th className="px-5 py-3 font-bold">اتاق</th>
                  <th className="px-5 py-3 font-bold">تاریخ ورود</th>
                  <th className="px-5 py-3 font-bold">وضعیت</th>
                  <th className="px-5 py-3 font-bold">برآورد</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/60">
                {reservations.slice(0, 6).map((res) => (
                  <tr key={res.id} className="hover:bg-sand-50/70">
                    <td className="px-5 py-3 font-mono font-bold text-teal-900" dir="ltr">
                      {res.tracking_code}
                    </td>
                    <td className="px-5 py-3 font-semibold text-ink-950">
                      {res.guest_full_name}
                      {res.is_demo && (
                        <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                          تستی
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-ink-700">
                      {res.room_types?.title ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-ink-700">
                      {formatJalaliDate(res.check_in)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold",
                          RESERVATION_STATUS_META[res.status].badgeClass
                        )}
                      >
                        {RESERVATION_STATUS_META[res.status].label}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-bold text-ink-900">
                      {formatToman(res.final_total_rial ?? res.estimated_total_rial)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminGuardShell>
  );
}
