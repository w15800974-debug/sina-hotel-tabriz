import Link from "next/link";
import { PhoneCall, Info } from "lucide-react";
import type { HotelSettings } from "@/lib/types";
import { formatPhoneDisplay, toPersianDigits } from "@/lib/format";

export function BookingModeBanner({ settings }: { settings: HotelSettings }) {
  if (settings.booking_mode === "online") {
    if (!settings.announcement_banner) return null;
    return (
      <div className="border-b border-teal-900/10 bg-teal-900 text-sand-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-sand-100/95">{settings.announcement_banner}</span>
          </div>
          <Link
            href="/reserve"
            className="font-semibold text-gold-100 underline-offset-4 transition hover:underline"
          >
            رزرو آنلاین فعال است ←
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-brick-600/20 bg-brick-700 text-sand-50">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-gold-100" />
          <span className="font-medium">
            حالت فعلی: <strong>فقط رزرو تلفنی و حضوری</strong> — ثبت رزرو آنلاین
            موقتاً غیرفعال است.
          </span>
        </div>
        <a
          href={`tel:${settings.phone_primary}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-semibold text-white transition hover:bg-white/25"
          dir="ltr"
        >
          <PhoneCall className="h-3.5 w-3.5" />
          <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
        </a>
      </div>
    </div>
  );
}
