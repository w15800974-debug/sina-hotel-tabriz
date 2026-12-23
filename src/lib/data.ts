import { createClient } from "@/lib/supabase/server";
import type { HotelSettings, RoomType } from "./types";

const FALLBACK_SETTINGS: HotelSettings = {
  id: 1,
  hotel_name: "هتل سینا تبریز",
  star_rating: 2,
  booking_mode: "phone_only",
  phone_primary: "04135516366",
  phone_secondary: null,
  address: "تبریز، خیابان امام خمینی، میدان باغ گلستان",
  check_in_time: "14:00",
  check_out_time: "12:00",
  announcement_banner:
    "اقامت اقتصادی و باسابقه در قلب تبریز، روبه‌روی باغ گلستان و نزدیک ایستگاه مترو قونقا.",
  phone_only_message:
    "در حال حاضر امکان رزرو آنلاین موقتاً در دسترس نیست. لطفاً برای استعلام قیمت و رزرو با پذیرش تماس بگیرید.",
  online_booking_note:
    "ثبت رزرو در این نسخه بدون پرداخت آنلاین انجام می‌شود؛ پس از ثبت درخواست، همکاران پذیرش با شما تماس می‌گیرند.",
  updated_at: new Date().toISOString(),
  updated_by: null,
};

export async function getHotelSettings(): Promise<HotelSettings> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("hotel_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) {
    return FALLBACK_SETTINGS;
  }
  return data as HotelSettings;
}

export async function getActiveRoomTypes(): Promise<RoomType[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("room_types")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [];
  }
  return data as RoomType[];
}

export async function getRoomTypeBySlug(slug: string): Promise<RoomType | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("room_types")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) {
    return null;
  }
  return data as RoomType;
}
