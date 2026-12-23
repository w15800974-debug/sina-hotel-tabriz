import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BedDouble,
  Check,
  Clock,
  Coffee,
  PhoneCall,
  Users,
} from "lucide-react";
import { SiteFrame } from "@/components/SiteFrame";
import { getHotelSettings, getRoomTypeBySlug } from "@/lib/data";
import { formatPhoneDisplay, formatToman, toPersianDigits } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const room = await getRoomTypeBySlug(slug);
  if (!room) return { title: "اتاق یافت نشد" };
  return {
    title: room.title,
    description: room.short_description,
  };
}

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [settings, room] = await Promise.all([
    getHotelSettings(),
    getRoomTypeBySlug(slug),
  ]);

  if (!room) {
    notFound();
  }

  const isOnline = settings.booking_mode === "online";

  return (
    <SiteFrame settings={settings}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/rooms"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-800 hover:underline"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به لیست اتاق‌ها</span>
        </Link>

        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.9fr]">
          <div className="space-y-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-sand-200 shadow-md">
              <Image
                src={room.image_url}
                alt={room.title}
                fill
                priority
                className="object-cover"
              />
              {!room.is_price_confirmed && (
                <span className="absolute right-4 top-4 rounded-full bg-amber-100/95 px-3 py-1 text-xs font-bold text-amber-900">
                  نرخ نمایشی (نیازمند تأیید مالک)
                </span>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-sand-200 bg-white p-6">
              <h2 className="text-lg font-extrabold text-ink-950">معرفی اتاق</h2>
              <p className="text-sm leading-8 text-ink-700">{room.description}</p>
              {room.bathroom_note && (
                <p className="rounded-xl bg-sand-50 p-3.5 text-xs leading-6 text-ink-700">
                  <strong>سرویس بهداشتی:</strong> {room.bathroom_note}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-sand-200 bg-white p-6">
              <h2 className="mb-4 text-lg font-extrabold text-ink-950">
                امکانات این اتاق
              </h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {room.amenities.map((am) => (
                  <li key={am} className="flex items-center gap-2 text-sm text-ink-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-800">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>{am}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-5 rounded-3xl border border-sand-200 bg-white p-6 shadow-md">
              <div>
                <h1 className="text-2xl font-extrabold text-ink-950">{room.title}</h1>
                <p className="mt-1 text-xs text-ink-500">{room.short_description}</p>
              </div>

              <div className="space-y-2.5 rounded-2xl bg-sand-50 p-4 text-xs text-ink-700">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-ink-500">
                    <Users className="h-4 w-4 text-teal-800" />
                    ظرفیت استاندارد
                  </span>
                  <span className="font-bold text-ink-950">
                    {toPersianDigits(room.capacity_adults)} نفر بزرگسال
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-ink-500">
                    <BedDouble className="h-4 w-4 text-teal-800" />
                    تخت‌ها
                  </span>
                  <span className="font-bold text-ink-950">{room.bed_summary}</span>
                </div>
                {room.extra_bed_capacity > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-ink-500">ظرفیت نفر اضافه</span>
                    <span className="font-bold text-ink-950">
                      تا {toPersianDigits(room.extra_bed_capacity)} نفر (
                      {formatToman(room.extra_bed_price_rial)})
                    </span>
                  </div>
                )}
                {room.breakfast_included && (
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-ink-500">
                      <Coffee className="h-4 w-4 text-teal-800" />
                      صبحانه
                    </span>
                    <span className="font-bold text-emerald-700">موجود / شامل اتاق</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-ink-500">
                    <Clock className="h-4 w-4 text-teal-800" />
                    تحویل / تخلیه
                  </span>
                  <span className="font-bold text-ink-950">
                    {toPersianDigits(settings.check_in_time)} /{" "}
                    {toPersianDigits(settings.check_out_time)}
                  </span>
                </div>
              </div>

              <div className="border-t border-sand-200 pt-4">
                <span className="block text-xs text-ink-500">
                  {room.is_price_confirmed
                    ? "تعرفه هر شب اقامت"
                    : "تعرفه نمونه هر شب (استعلام نهایی با پذیرش)"}
                </span>
                <div className="mt-1 text-2xl font-extrabold text-teal-900">
                  {formatToman(room.base_price_rial)}
                </div>
              </div>

              {isOnline ? (
                <Link
                  href={`/reserve?room=${encodeURIComponent(room.slug)}`}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-teal-800 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900"
                >
                  رزرو آنلاین این اتاق
                </Link>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border border-brick-600/20 bg-brick-100/60 p-3.5 text-xs leading-6 text-brick-700">
                    {settings.phone_only_message}
                  </div>
                  <a
                    href={`tel:${settings.phone_primary}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brick-600 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-brick-700"
                    dir="ltr"
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>{toPersianDigits(formatPhoneDisplay(settings.phone_primary))}</span>
                  </a>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </SiteFrame>
  );
}
