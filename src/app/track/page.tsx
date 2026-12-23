import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { TrackClient } from "@/components/TrackClient";
import { getHotelSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "پیگیری رزرو",
  description: "استعلام وضعیت رزرو هتل سینا تبریز با کد پیگیری و شماره موبایل.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const sp = await searchParams;
  const settings = await getHotelSettings();

  return (
    <SiteFrame settings={settings}>
      <section className="tabriz-pattern border-b border-sand-200 bg-sand-100/80 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold text-brick-600">خدمات مهمان</span>
          <h1 className="mt-1 text-3xl font-extrabold text-ink-950">پیگیری رزرو</h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-700">
            برای حفظ حریم خصوصی مهمانان، مشاهده وضعیت رزرو نیازمند وارد کردن همزمان
            <strong> کد پیگیری</strong> و <strong>شماره موبایل ثبت‌شده</strong> است.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <TrackClient settings={settings} initialCode={sp.code ?? ""} />
      </section>
    </SiteFrame>
  );
}
