import type { Metadata } from "next";
import { SiteFrame } from "@/components/SiteFrame";
import { RoomCard } from "@/components/RoomCard";
import { getActiveRoomTypes, getHotelSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "اتاق‌ها و تعرفه",
  description:
    "مشاهده انواع اتاق‌های یک‌تخته، دوتخته دبل، توئین و سه‌تخته هتل سینا تبریز.",
};

export default async function RoomsPage() {
  const [settings, rooms] = await Promise.all([
    getHotelSettings(),
    getActiveRoomTypes(),
  ]);

  return (
    <SiteFrame settings={settings}>
      <section className="tabriz-pattern border-b border-sand-200 bg-sand-100/80 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold text-brick-600">واحدهای اقامتی</span>
          <h1 className="mt-1 text-3xl font-extrabold text-ink-950">
            اتاق‌های هتل سینا تبریز
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-ink-700">
            هتل در مجموع حدود ۵۵ تا ۵۶ باب اتاق (با حدود ۱۱۳ تا ۱۱۵ تخت) دارد.
            در جدول زیر تیپ‌های اصلی اتاق نمایش داده شده است.
            {settings.booking_mode === "online"
              ? " می‌توانید تاریخ اقامت خود را برای بررسی ظرفیت آنلاین انتخاب کنید."
              : " در حال حاضر رزرو فقط به‌صورت تلفنی و حضوری انجام می‌شود."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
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

        <div className="mt-10 rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-xs leading-6 text-amber-900">
          <strong>یادداشت شفافیت:</strong> قیمت‌های دارای برچسب «نرخ نمونه» برای
          نمایش زنده و تست سیستم رزرو ثبت شده‌اند و قیمت رسمی و به‌روز اتاق‌ها
          باید پس از ورود به پنل مدیریت توسط مالک هتل تأیید و به‌روزرسانی شوند.
          نوع سرویس بهداشتی (ایرانی یا فرنگی) نیز بسته به واحد انتخاب‌شده متغیر
          است و هنگام پذیرش نهایی می‌شود.
        </div>
      </section>
    </SiteFrame>
  );
}
