import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { ReserveClient } from "@/components/ReserveClient";
import { getActiveRoomTypes, getHotelSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "رزرو اتاق",
  description: "رزرو آنلاین یا راهنمای رزرو تلفنی و حضوری در هتل سینا تبریز.",
};

export default async function ReservePage({
  searchParams,
}: {
  searchParams: Promise<{
    checkIn?: string;
    checkOut?: string;
    adults?: string;
    room?: string;
  }>;
}) {
  const sp = await searchParams;
  const [settings, roomTypes] = await Promise.all([
    getHotelSettings(),
    getActiveRoomTypes(),
  ]);

  return (
    <SiteFrame settings={settings}>
      <section className="tabriz-pattern border-b border-sand-200 bg-sand-100/80 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold text-brick-600">رزرواسیون</span>
          <h1 className="mt-1 text-3xl font-extrabold text-ink-950">
            {settings.booking_mode === "online"
              ? "رزرو آنلاین هتل سینا تبریز"
              : "رزرو تلفنی و حضوری هتل سینا تبریز"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-700">
            {settings.booking_mode === "online"
              ? "تاریخ اقامت را با تقویم شمسی انتخاب کنید، ظرفیت زنده را ببینید و بدون نیاز به پرداخت آنلاین در این مرحله درخواست رزرو خود را ثبت کنید."
              : "امکان ثبت رزرو آنلاین توسط مدیریت موقتاً غیرفعال شده است. برای هماهنگی رزرو از راه‌های زیر استفاده کنید."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <ReserveClient
          settings={settings}
          initialRoomTypes={roomTypes}
          initialCheckIn={sp.checkIn}
          initialCheckOut={sp.checkOut}
          initialAdults={sp.adults ? Number(sp.adults) : undefined}
          initialRoomSlug={sp.room}
        />
      </section>
    </SiteFrame>
  );
}
