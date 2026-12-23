"use client";

import Link from "next/link";
import { CalendarCheck2, PhoneCall, Search } from "lucide-react";
import type { HotelSettings } from "@/lib/types";

export function MobileStickyBar({ settings }: { settings: HotelSettings }) {
  const isOnline = settings.booking_mode === "online";

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand-200 bg-white/95 px-4 py-2.5 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2.5">
        <Link
          href="/track"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-sand-300 bg-sand-50 px-3 py-2.5 text-xs font-semibold text-ink-900"
        >
          <Search className="h-4 w-4 text-teal-700" />
          <span>پیگیری رزرو</span>
        </Link>

        {isOnline ? (
          <Link
            href="/reserve"
            className="inline-flex flex-[1.4] items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-3 py-2.5 text-xs font-bold text-white shadow-sm"
          >
            <CalendarCheck2 className="h-4 w-4" />
            <span>رزرو آنلاین اتاق</span>
          </Link>
        ) : (
          <a
            href={`tel:${settings.phone_primary}`}
            className="inline-flex flex-[1.4] items-center justify-center gap-1.5 rounded-xl bg-brick-600 px-3 py-2.5 text-xs font-bold text-white shadow-sm"
          >
            <PhoneCall className="h-4 w-4" />
            <span>تماس جهت رزرو</span>
          </a>
        )}
      </div>
    </div>
  );
}
