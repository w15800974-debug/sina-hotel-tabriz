"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, PhoneCall, Search, CalendarCheck2, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import type { HotelSettings } from "@/lib/types";
import { formatPhoneDisplay, toPersianDigits } from "@/lib/format";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/", label: "صفحه اصلی" },
  { href: "/rooms", label: "اتاق‌ها و تعرفه" },
  { href: "/about", label: "معرفی و موقعیت" },
  { href: "/track", label: "پیگیری رزرو" },
];

export function SiteHeader({ settings }: { settings: HotelSettings }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const isOnline = settings.booking_mode === "online";

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="shrink-0" onClick={() => setMenuOpen(false)}>
          <BrandMark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="منوی اصلی">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-xl px-3.5 py-2 text-sm font-medium transition",
                  active
                    ? "bg-teal-50 text-teal-800 font-semibold"
                    : "text-ink-700 hover:bg-sand-100 hover:text-ink-950"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <a
            href={`tel:${settings.phone_primary}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-white px-3 py-2 text-xs font-semibold text-ink-700 transition hover:border-teal-700/30 hover:text-teal-800"
            dir="ltr"
            title="تماس مستقیم با پذیرش هتل"
          >
            <PhoneCall className="h-3.5 w-3.5 text-teal-700" />
            <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
          </a>

          {isOnline ? (
            <Link
              href="/reserve"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-900"
            >
              <CalendarCheck2 className="h-4 w-4" />
              <span>رزرو آنلاین</span>
            </Link>
          ) : (
            <Link
              href="/reserve"
              className="inline-flex items-center gap-2 rounded-xl bg-brick-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brick-700"
            >
              <PhoneCall className="h-4 w-4" />
              <span>رزرو تلفنی</span>
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-sand-200 bg-white text-ink-900 md:hidden"
          aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="animate-fade-in border-t border-sand-200 bg-sand-50 px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="منوی موبایل">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-medium transition",
                    active
                      ? "bg-teal-50 text-teal-800 font-semibold"
                      : "text-ink-700 hover:bg-sand-100"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-sand-200 pt-4">
            <Link
              href="/track"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sand-300 bg-white px-3 py-2.5 text-sm font-medium text-ink-900"
            >
              <Search className="h-4 w-4 text-teal-700" />
              <span>پیگیری رزرو</span>
            </Link>
            {isOnline ? (
              <Link
                href="/reserve"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-3 py-2.5 text-sm font-semibold text-white"
              >
                <CalendarCheck2 className="h-4 w-4" />
                <span>رزرو آنلاین</span>
              </Link>
            ) : (
              <a
                href={`tel:${settings.phone_primary}`}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brick-600 px-3 py-2.5 text-sm font-semibold text-white"
              >
                <PhoneCall className="h-4 w-4" />
                <span>تماس رزرو</span>
              </a>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
