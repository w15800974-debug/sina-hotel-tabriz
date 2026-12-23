import Link from "next/link";
import Image from "next/image";
import { BedDouble, Coffee, PhoneCall, Users, ArrowLeft } from "lucide-react";
import type { BookingMode, RoomType } from "@/lib/types";
import { formatToman, toPersianDigits } from "@/lib/format";

export function RoomCard({
  room,
  bookingMode,
  phonePrimary,
}: {
  room: RoomType;
  bookingMode: BookingMode;
  phonePrimary: string;
}) {
  const isOnline = bookingMode === "online";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/rooms/${room.slug}`} className="relative aspect-[4/3] overflow-hidden bg-sand-100">
        <Image
          src={room.image_url}
          alt={room.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          {room.breakfast_included && (
            <span className="inline-flex items-center gap-1 rounded-full bg-ink-950/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              <Coffee className="h-3 w-3 text-gold-100" />
              همراه با صبحانه
            </span>
          )}
          {!room.is_price_confirmed && (
            <span className="rounded-full bg-amber-100/95 px-2.5 py-1 text-[10px] font-bold text-amber-900 backdrop-blur-sm">
              نرخ نمونه
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-start justify-between gap-2">
          <Link href={`/rooms/${room.slug}`}>
            <h3 className="text-lg font-extrabold text-ink-950 transition group-hover:text-teal-800">
              {room.title}
            </h3>
          </Link>
        </div>

        <p className="mb-4 line-clamp-2 text-xs leading-6 text-ink-500">
          {room.short_description}
        </p>

        <div className="mb-5 flex flex-wrap gap-2 text-xs text-ink-700">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sand-100 px-2.5 py-1.5">
            <Users className="h-3.5 w-3.5 text-teal-800" />
            {toPersianDigits(room.capacity_adults)} نفر
            {room.extra_bed_capacity > 0
              ? ` (+${toPersianDigits(room.extra_bed_capacity)} اضافه)`
              : ""}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-sand-100 px-2.5 py-1.5">
            <BedDouble className="h-3.5 w-3.5 text-teal-800" />
            {room.bed_summary}
          </span>
        </div>

        <div className="mt-auto border-t border-sand-200 pt-4">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <div>
              <span className="block text-[11px] text-ink-500">
                {room.is_price_confirmed ? "هر شب اقامت" : "تعرفه نمونه هر شب"}
              </span>
              <span className="text-base font-extrabold text-teal-900">
                {formatToman(room.base_price_rial)}
              </span>
            </div>
            <Link
              href={`/rooms/${room.slug}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 hover:underline"
            >
              جزئیات
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isOnline ? (
            <Link
              href={`/reserve?room=${room.slug}`}
              className="inline-flex w-full items-center justify-center rounded-xl bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-900"
            >
              رزرو آنلاین این اتاق
            </Link>
          ) : (
            <a
              href={`tel:${phonePrimary}`}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-brick-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brick-700"
            >
              <PhoneCall className="h-4 w-4" />
              <span>استعلام و رزرو تلفنی</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
