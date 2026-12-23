"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell,
  BedDouble,
  CalendarCheck2,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { BookingModeToggle } from "./BookingModeToggle";
import type { AdminUserProfile, BookingMode } from "@/lib/types";
import { toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

const NAV_ITEMS = [
  { href: "/admin", label: "داشبورد و اعلان‌ها", icon: LayoutDashboard, exact: true },
  { href: "/admin/reservations", label: "مدیریت رزروها", icon: CalendarCheck2 },
  { href: "/admin/rooms", label: "اتاق‌ها و تعرفه‌ها", icon: BedDouble },
  { href: "/admin/settings", label: "تنظیمات و حالت رزرو", icon: Settings },
];

export function AdminShell({
  adminName,
  adminRole,
  bookingMode,
  unreadCount,
  children,
}: {
  adminName: string;
  adminRole: AdminUserProfile["role"];
  bookingMode: BookingMode;
  unreadCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const roleLabel =
    adminRole === "owner" ? "مالک هتل" : adminRole === "admin" ? "مدیر سیستم" : "پذیرش";

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <Link href="/admin" onClick={() => setDrawerOpen(false)}>
          <BrandMark />
        </Link>

        <nav className="space-y-1" aria-label="منوی مدیریت">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-teal-800 text-white shadow-xs"
                    : "text-ink-700 hover:bg-sand-100 hover:text-ink-950"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4.5 w-4.5" />
                  <span>{item.label}</span>
                </span>
                {item.exact && unreadCount > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
                      active ? "bg-white text-teal-900" : "bg-brick-600 text-white"
                    )}
                  >
                    {toPersianDigits(unreadCount)}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-sand-200 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5 text-xs font-semibold text-ink-700 transition hover:bg-sand-100"
        >
          <span>مشاهده وب‌سایت عمومی</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="rounded-xl bg-sand-100/80 px-3.5 py-2.5">
          <div className="text-xs font-bold text-ink-950">{adminName}</div>
          <div className="text-[11px] text-ink-500">{roleLabel}</div>
        </div>

        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
          >
            <LogOut className="h-4 w-4" />
            <span>خروج از پنل</span>
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-sand-100/60">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 border-l border-sand-200 bg-white lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-ink-950/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="absolute left-3 top-4 rounded-lg p-1.5 text-ink-700 hover:bg-sand-100"
              aria-label="بستن منو"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-sand-200 text-ink-900 lg:hidden"
              aria-label="باز کردن منوی مدیریت"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-700">
              <Bell
                className={cn(
                  "h-4 w-4",
                  unreadCount > 0 ? "text-brick-600" : "text-ink-500"
                )}
              />
              <span>
                {unreadCount > 0
                  ? `${toPersianDigits(unreadCount)} اعلان خوانده‌نشده داخل پنل`
                  : "اعلان جدیدی وجود ندارد"}
              </span>
            </div>
          </div>

          <BookingModeToggle currentMode={bookingMode} compact />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
