import type { Metadata } from "next";
import Image from "next/image";
import { Clock, MapPin, PhoneCall, ShieldCheck, Info } from "lucide-react";
import { SiteFrame } from "@/components/SiteFrame";
import { getHotelSettings } from "@/lib/data";
import { HOTEL_FACTS, HOTEL_POLICIES, NEARBY_LANDMARKS } from "@/lib/hotel-data";
import { formatPhoneDisplay, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "معرفی، موقعیت و قوانین",
  description:
    "اطلاعات کامل، فواصل تا جاذبه‌های تبریز و قوانین پذیرش هتل سینا تبریز.",
};

export default async function AboutPage() {
  const settings = await getHotelSettings();

  return (
    <SiteFrame settings={settings}>
      <section className="tabriz-pattern border-b border-sand-200 bg-sand-100/80 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold text-brick-600">درباره ما</span>
          <h1 className="mt-1 text-3xl font-extrabold text-ink-950">
            معرفی هتل سینا تبریز
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-8 text-ink-700">
            هتل سینا یکی از هتل‌های باسابقه و دو ستاره اقتصادی شهر تبریز است که در
            خیابان امام خمینی، میدان باغ گلستان قرار دارد و برای مسافرانی که به دنبال
            دسترسی سریع به مرکز شهر و هزینه مقرون‌به‌صرفه هستند گزینه‌ای شناخته‌شده
            محسوب می‌شود.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
        {/* Facts & Photo */}
        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="space-y-4 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-extrabold text-ink-950">
              مشخصات پایه گردآوری‌شده
            </h2>
            <dl className="divide-y divide-sand-200 text-sm">
              {[
                { label: "درجه هتل", value: "۲ ستاره (اقتصادی)" },
                { label: "سال تأسیس", value: HOTEL_FACTS.foundedNote },
                { label: "آخرین بازسازی اصلی", value: HOTEL_FACTS.renovatedYear },
                { label: "تعداد اتاق", value: HOTEL_FACTS.roomsCountNote },
                { label: "تعداد تخت", value: HOTEL_FACTS.bedsCountNote },
                { label: "تعداد طبقات", value: HOTEL_FACTS.floorsNote },
                { label: "ظرفیت لابی", value: HOTEL_FACTS.lobbyCapacity },
                { label: "رستوران", value: HOTEL_FACTS.restaurantCapacity },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <dt className="text-ink-500">{row.label}</dt>
                  <dd className="font-bold text-ink-950">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-sand-200 shadow-md">
            <Image
              src="/images/tabriz-city.jpg"
              alt="بافت تاریخی مرکز تبریز و ارگ علیشاه"
              fill
              className="object-cover"
            />
          </div>
        </section>

        {/* Honest guest expectation summary */}
        <section className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-4 flex items-center gap-2 text-teal-900">
            <Info className="h-5 w-5" />
            <h2 className="text-lg font-extrabold">
              نقاط قوت و نکات قابل توجه پیش از رزرو
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl bg-emerald-50/70 p-5">
              <h3 className="text-sm font-extrabold text-emerald-900">
                مزایای اصلی از دید مسافران
              </h3>
              <ul className="mt-3 list-inside list-disc space-y-2 text-xs leading-6 text-emerald-950">
                <li>موقعیت مرکزی عالی و نزدیکی به مترو، BRT، باغ گلستان و ارگ علیشاه</li>
                <li>قیمت اقتصادی و مقرون‌به‌صرفه نسبت به بسیاری از هتل‌های تبریز</li>
                <li>برخورد محترمانه پذیرش و پرسنل در اغلب بازخوردهای عمومی</li>
              </ul>
            </div>
            <div className="rounded-2xl bg-amber-50/70 p-5">
              <h3 className="text-sm font-extrabold text-amber-900">
                نکات صادقانه جهت مدیریت انتظار
              </h3>
              <ul className="mt-3 list-inside list-disc space-y-2 text-xs leading-6 text-amber-950">
                <li>بنای هتل قدیمی است و امکانات در حد هتل دو ستاره اقتصادی ارائه می‌شود</li>
                <li>ظرفیت پارکینگ محدود است؛ پیش از مراجعه با خودرو هماهنگ کنید</li>
                <li>صبحانه در سطح معمولی/ساده ارزیابی شده و سرویس بهداشتی اتاق‌ها متفاوت است</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Landmarks */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-ink-950">
            فاصله تا نقاط مهم و حمل‌ونقل تبریز
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NEARBY_LANDMARKS.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-sand-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-ink-950">{item.name}</h3>
                  <span className="shrink-0 rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold text-teal-800">
                    {item.distance}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-brick-700">{item.time}</p>
                <p className="mt-1 text-xs leading-6 text-ink-500">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Policies */}
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-teal-800" />
            <h2 className="text-2xl font-extrabold text-ink-950">
              قوانین اقامت و پذیرش
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {HOTEL_POLICIES.map((pol) => (
              <div
                key={pol.title}
                className="rounded-2xl border border-sand-200 bg-white p-6"
              >
                <h3 className="text-sm font-extrabold text-ink-950">{pol.title}</h3>
                <p className="mt-2 text-xs leading-7 text-ink-700">{pol.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Card */}
        <section className="rounded-3xl bg-teal-900 p-6 text-white sm:p-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold-100" />
              <div>
                <div className="text-xs text-sand-200">نشانی هتل</div>
                <div className="mt-1 text-sm font-bold leading-6">{settings.address}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <PhoneCall className="mt-1 h-5 w-5 shrink-0 text-gold-100" />
              <div>
                <div className="text-xs text-sand-200">شماره تماس مستقیم</div>
                <a
                  href={`tel:${settings.phone_primary}`}
                  className="mt-1 block text-base font-extrabold text-white hover:underline"
                  dir="ltr"
                >
                  {toPersianDigits(formatPhoneDisplay(settings.phone_primary))}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-gold-100" />
              <div>
                <div className="text-xs text-sand-200">ساعات تحویل و تخلیه</div>
                <div className="mt-1 text-sm font-bold">
                  تحویل {toPersianDigits(settings.check_in_time)} · تخلیه{" "}
                  {toPersianDigits(settings.check_out_time)}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </SiteFrame>
  );
}
