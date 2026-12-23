import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Briefcase,
  CarFront,
  Clock,
  MapPin,
  PhoneCall,
  Search,
  ShieldCheck,
  Star,
  TrainFront,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";
import { SiteFrame } from "@/components/SiteFrame";
import { BookingSearchBar } from "@/components/BookingSearchBar";
import { RoomCard } from "@/components/RoomCard";
import { getActiveRoomTypes, getHotelSettings } from "@/lib/data";
import { HOTEL_AMENITIES, NEARBY_LANDMARKS } from "@/lib/hotel-data";
import { formatPhoneDisplay, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

const AMENITY_ICONS = {
  Clock,
  UtensilsCrossed,
  TrainFront,
  Building2,
  CarFront,
  Briefcase,
  ShieldCheck,
  Wifi,
};

export default async function HomePage() {
  const [settings, rooms] = await Promise.all([
    getHotelSettings(),
    getActiveRoomTypes(),
  ]);
  const isOnline = settings.booking_mode === "online";

  return (
    <SiteFrame settings={settings}>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="relative min-h-[560px] lg:min-h-[640px]">
          <Image
            src="/images/hero-hotel.jpg"
            alt="هتل سینا تبریز در میدان باغ گلستان"
            fill
            priority
            className="animate-hero-zoom object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/55 to-ink-950/45" />
          <div className="absolute inset-0 bg-gradient-to-l from-ink-950/75 via-transparent to-ink-950/20" />

          <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl flex-col justify-end px-4 pb-10 pt-24 sm:px-6 lg:min-h-[640px] lg:px-8 lg:pb-12">
            <div className="max-w-2xl space-y-5 text-white">
              <div className="animate-fade-up flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1 rounded-full border border-gold-100/30 bg-white/10 px-3 py-1 text-xs font-semibold text-gold-100 backdrop-blur-sm">
                  <Star className="h-3.5 w-3.5 fill-gold-100 text-gold-100" />
                  <Star className="h-3.5 w-3.5 fill-gold-100 text-gold-100" />
                  <span className="mr-1">هتل دو ستاره اقتصادی</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-sand-100 backdrop-blur-sm">
                  <MapPin className="h-3.5 w-3.5 text-gold-100" />
                  میدان باغ گلستان، تبریز
                </span>
              </div>

              <h1 className="animate-fade-up-delay-1 text-3xl font-extrabold leading-[1.3] tracking-tight sm:text-5xl lg:text-[54px]">
                اقامتی گرم، اقتصادی و
                <span className="block text-gold-100">در قلب تاریخی تبریز</span>
              </h1>

              <p className="animate-fade-up-delay-1 max-w-xl text-sm leading-8 text-sand-100/90 sm:text-base">
                هتل باسابقه سینا با دسترسی چنددقیقه‌ای به باغ گلستان، ایستگاه مترو
                قونقا، ارگ علیشاه و بازار بزرگ تبریز؛ همراهی ساده و قابل اعتماد برای
                سفرهای کاری و خانوادگی.
              </p>

              <div className="animate-fade-up-delay-2 flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/rooms"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <span>مشاهده اتاق‌ها</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/track"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-sand-100 transition hover:bg-white/10"
                >
                  <Search className="h-4 w-4" />
                  <span>پیگیری رزرو</span>
                </Link>
              </div>
            </div>

            <div className="animate-fade-up-delay-2 mt-10">
              <BookingSearchBar settings={settings} />
            </div>
          </div>
        </div>
      </section>

      {/* Key factual strip */}
      <section className="border-b border-sand-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-sand-200/70 sm:grid-cols-4 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
          {[
            { label: "واحدهای اقامتی", value: "۵۵ تا ۵۶ اتاق" },
            { label: "سابقه و بازسازی", value: "بازسازی ۱۳۹۳" },
            { label: "ساعت تحویل / تخلیه", value: "۱۴:۰۰ · ۱۲:۰۰" },
            { label: "دسترسی مترو", value: "نزدیک ایستگاه قونقا" },
          ].map((stat) => (
            <div key={stat.label} className="px-4 py-5 text-center sm:px-6">
              <div className="text-base font-extrabold text-teal-900 sm:text-lg">
                {stat.value}
              </div>
              <div className="mt-1 text-xs text-ink-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Rooms showcase */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <span className="inline-block text-xs font-bold tracking-wide text-brick-600">
              اتاق‌ها و اقامت
            </span>
            <h2 className="text-2xl font-extrabold text-ink-950 sm:text-3xl">
              انتخاب متناسب با سفر شما
            </h2>
            <p className="max-w-xl text-sm leading-7 text-ink-500">
              از اتاق یک‌تخته برای سفرهای کاری تا اتاق‌های دبل، توئین و سه‌تخته
              مناسب خانواده‌ها. تعرفه‌های بدون علامت تأیید، صرفاً نرخ نمونه برای
              نمایش اولیه سیستم هستند.
            </p>
          </div>
          <Link
            href="/rooms"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-sand-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-sand-100"
          >
            <span>مقایسه همه اتاق‌ها</span>
            <ArrowLeft className="h-4 w-4 text-teal-800" />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={room}
              bookingMode={settings.booking_mode}
              phonePrimary={settings.phone_primary}
            />
          ))}
        </div>
      </section>

      {/* Amenities & spaces */}
      <section className="tabriz-pattern border-y border-sand-200 bg-sand-100/70 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="inline-block text-xs font-bold text-brick-600">
                  امکانات هتل دو ستاره
                </span>
                <h2 className="text-2xl font-extrabold text-ink-950 sm:text-3xl">
                  فضایی صمیمی، کاربردی و صادقانه
                </h2>
                <p className="text-sm leading-7 text-ink-700">
                  هتل سینا یک اقامتگاه لوکس نیست؛ بلکه انتخابی اقتصادی با
                  امکانات ضروری، پرسنل ۲۴ ساعته و موقعیتی بی‌نظیر در مرکز شهر
                  تبریز است که نیاز یک استراحت آرام و دسترسی سریع را پوشش می‌دهد.
                </p>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {HOTEL_AMENITIES.map((item) => {
                  const Icon = AMENITY_ICONS[item.icon];
                  return (
                    <div
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl border border-sand-200/90 bg-white p-4 shadow-xs"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h3 className="text-xs font-extrabold text-ink-950">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-5 text-ink-500">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="relative aspect-[16/11] overflow-hidden rounded-2xl border border-sand-200 shadow-md sm:col-span-2">
                <Image
                  src="/images/lobby.jpg"
                  alt="فضای لابی و پذیرش هتل سینا تبریز (تصویر نمایشی)"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/75 to-transparent p-4 text-white">
                  <div className="text-sm font-bold">لابی و پذیرش ۲۴ ساعته</div>
                  <div className="text-[11px] text-sand-100/85">
                    مجهز به مبلمان و اینترنت وای‌فای · ظرفیت حدود ۲۵ نفر
                  </div>
                </div>
              </div>

              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-sand-200 shadow-md sm:col-span-2">
                <Image
                  src="/images/restaurant.jpg"
                  alt="رستوران و صبحانه ایرانی هتل سینا تبریز (تصویر نمایشی)"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/75 to-transparent p-4 text-white">
                  <div className="text-sm font-bold">رستوران طبقه همکف</div>
                  <div className="text-[11px] text-sand-100/85">
                    سرو غذاهای ایرانی و صبحانه ساده · ظرفیت تقریبی ۵۰ نفر
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Location & nearby landmarks */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-sand-200 shadow-lg lg:aspect-[4/3]">
            <Image
              src="/images/tabriz-city.jpg"
              alt="ارگ علیشاه و بافت تاریخی مرکز تبریز در نزدیکی هتل سینا"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/85 via-ink-950/35 to-transparent p-6 text-white">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gold-100">
                <MapPin className="h-4 w-4" />
                <span>{settings.address}</span>
              </div>
              <p className="mt-1 text-sm font-bold">
                مهم‌ترین نقطه قوت هتل سینا: موقعیت مکانی در مرکز شهر تبریز
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <span className="inline-block text-xs font-bold text-brick-600">
                فواصل واقعی تا جاذبه‌ها و حمل‌ونقل
              </span>
              <h2 className="text-2xl font-extrabold text-ink-950 sm:text-3xl">
                نزدیک به تاریخ، بازار و مترو
              </h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {NEARBY_LANDMARKS.slice(0, 8).map((lm) => (
                <div
                  key={lm.name}
                  className="rounded-2xl border border-sand-200 bg-white p-4 transition hover:border-teal-700/30"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-ink-950">{lm.name}</h3>
                    <span className="shrink-0 rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800">
                      {lm.distance}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink-500">{lm.time}</p>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-800 hover:underline"
            >
              <span>مطالعه کامل معرفی، قوانین اقامت و مدارک پذیرش</span>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA section (adapts instantly to booking_mode) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`overflow-hidden rounded-3xl px-6 py-12 text-white shadow-xl sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10 ${
            isOnline ? "tabriz-pattern-dark bg-teal-900" : "tabriz-pattern-dark bg-brick-700"
          }`}
        >
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <span
                className={`h-2 w-2 rounded-full ${
                  isOnline ? "bg-emerald-300" : "bg-amber-300"
                }`}
              />
              {isOnline ? "رزرو آنلاین فعال است" : "حالت فعلی: رزرو تلفنی و حضوری"}
            </span>
            <h2 className="text-2xl font-extrabold sm:text-3xl">
              {isOnline
                ? "آماده رزرو اقامت خود در تبریز هستید؟"
                : "برای استعلام قیمت روز و رزرو اتاق تماس بگیرید"}
            </h2>
            <p className="text-sm leading-7 text-sand-100/90">
              {isOnline
                ? settings.online_booking_note
                : settings.phone_only_message}
            </p>
          </div>

          <div className="mt-6 flex shrink-0 flex-wrap gap-3 lg:mt-0">
            {isOnline ? (
              <Link
                href="/reserve"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-teal-900 shadow-sm transition hover:bg-sand-100"
              >
                شروع رزرو آنلاین
              </Link>
            ) : (
              <a
                href={`tel:${settings.phone_primary}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-brick-700 shadow-sm transition hover:bg-sand-100"
                dir="ltr"
              >
                <PhoneCall className="h-4 w-4" />
                <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
              </a>
            )}
            <Link
              href="/track"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              <Search className="h-4 w-4" />
              <span>پیگیری رزرو</span>
            </Link>
          </div>
        </div>
      </section>
    </SiteFrame>
  );
}
