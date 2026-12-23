import Link from "next/link";
import { Clock, MapPin, PhoneCall, ShieldCheck } from "lucide-react";
import { BrandMark } from "./BrandMark";
import type { HotelSettings } from "@/lib/types";
import { formatPhoneDisplay, toPersianDigits } from "@/lib/format";

export function SiteFooter({ settings }: { settings: HotelSettings }) {
  return (
    <footer className="tabriz-pattern-dark mt-20 bg-ink-950 text-sand-100 pb-20 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandMark inverted />
            <p className="text-sm leading-7 text-sand-200/80">
              هتل دو ستاره باسابقه و اقتصادی در مرکز شهر تبریز با دسترسی سریع به
              باغ گلستان، ایستگاه مترو قونقا، ارگ علیشاه و بازار تاریخی تبریز.
            </p>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                settings.booking_mode === "online"
                  ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                  : "border-brick-500/40 bg-brick-600/20 text-brick-100"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  settings.booking_mode === "online"
                    ? "bg-emerald-400"
                    : "bg-amber-400"
                }`}
              />
              {settings.booking_mode === "online"
                ? "رزرو آنلاین فعال است"
                : "فعلاً فقط رزرو تلفنی و حضوری"}
            </span>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">دسترسی سریع</h3>
            <ul className="space-y-2.5 text-sm text-sand-200/80">
              <li>
                <Link href="/" className="transition hover:text-white">
                  صفحه اصلی
                </Link>
              </li>
              <li>
                <Link href="/rooms" className="transition hover:text-white">
                  اتاق‌ها و تعرفه‌ها
                </Link>
              </li>
              <li>
                <Link href="/reserve" className="transition hover:text-white">
                  {settings.booking_mode === "online"
                    ? "ثبت رزرو آنلاین"
                    : "راهنمای رزرو تلفنی"}
                </Link>
              </li>
              <li>
                <Link href="/track" className="transition hover:text-white">
                  پیگیری رزرو مهمان
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-white">
                  معرفی، دسترسی‌ها و قوانین
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">ارتباط با پذیرش</h3>
            <ul className="space-y-3 text-sm text-sand-200/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-100" />
                <span className="leading-6">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <PhoneCall className="h-4 w-4 shrink-0 text-gold-100" />
                <a
                  href={`tel:${settings.phone_primary}`}
                  className="font-semibold text-white hover:underline"
                  dir="ltr"
                >
                  {toPersianDigits(formatPhoneDisplay(settings.phone_primary))}
                </a>
              </li>
              {settings.phone_secondary && (
                <li className="flex items-center gap-2.5">
                  <PhoneCall className="h-4 w-4 shrink-0 text-gold-100" />
                  <a
                    href={`tel:${settings.phone_secondary}`}
                    className="text-sand-100 hover:underline"
                    dir="ltr"
                  >
                    {toPersianDigits(formatPhoneDisplay(settings.phone_secondary))}
                  </a>
                </li>
              )}
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-gold-100" />
                <span>
                  تحویل: {toPersianDigits(settings.check_in_time)} · تخلیه:{" "}
                  {toPersianDigits(settings.check_out_time)}
                </span>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white">شفافیت و مدیریت</h3>
            <p className="text-xs leading-6 text-sand-200/75">
              اطلاعات پایه از منابع عمومی معتبر گردآوری شده‌اند. تصاویر فعلی و
              نرخ‌های دارای برچسب «نمونه» برای نمایش اولیه سیستم هستند و باید توسط
              مدیریت هتل تأیید و جایگزین شوند.
            </p>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-sand-100 transition hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4 text-gold-100" />
              <span>ورود به پنل مدیریت</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-sand-200/60 sm:flex-row">
          <span>© ۱۴۰۵ {settings.hotel_name} — تمامی حقوق محفوظ است.</span>
          <span>پرداخت آنلاین در فاز بعدی فعال خواهد شد.</span>
        </div>
      </div>
    </footer>
  );
}
