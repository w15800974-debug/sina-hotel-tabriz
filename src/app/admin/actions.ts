"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getVerifiedAdmin } from "@/lib/supabase/admin-auth";
import { normalizeIranPhone } from "@/lib/format";
import type {
  BookingMode,
  PaymentStatus,
  ReservationSource,
  ReservationStatus,
  RoomStatus,
  ToiletType,
} from "@/lib/types";

type ActionResult<T = unknown> = { ok: true; data?: T } | { ok: false; error: string };

async function requireAdmin() {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    return null;
  }
  return admin;
}

export async function toggleBookingModeAction(
  nextMode: BookingMode
): Promise<ActionResult<{ booking_mode: BookingMode }>> {
  const admin = await requireAdmin();
  if (!admin) {
    return { ok: false, error: "دسترسی غیرمجاز. لطفاً دوباره وارد پنل شوید." };
  }

  if (nextMode !== "online" && nextMode !== "phone_only") {
    return { ok: false, error: "حالت انتخابی نامعتبر است." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("hotel_settings")
    .update({
      booking_mode: nextMode,
      updated_by: admin.userId,
    })
    .eq("id", 1);

  if (error) {
    return { ok: false, error: "ذخیره تغییر حالت رزرو انجام نشد." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: admin.userId,
    action: "booking_mode_changed",
    entity_type: "hotel_settings",
    entity_id: "1",
    details: { nextMode },
  });

  await supabase.from("admin_notifications").insert({
    type: "booking_mode_changed",
    title:
      nextMode === "online"
        ? "رزرو آنلاین فعال شد"
        : "سایت روی حالت فقط رزرو تلفنی و حضوری قرار گرفت",
    body: `این تغییر توسط ${admin.profile.full_name} اعمال شد و بلافاصله روی کل سایت اثر گذاشت.`,
    is_read: false,
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, data: { booking_mode: nextMode } };
}

const settingsSchema = z.object({
  phone_primary: z
    .string()
    .trim()
    .min(8, "شماره تماس اصلی معتبر نیست.")
    .max(20),
  phone_secondary: z.string().trim().max(20).optional().or(z.literal("")),
  address: z.string().trim().min(5, "آدرس هتل باید کامل باشد.").max(250),
  check_in_time: z.string().trim().min(3).max(10),
  check_out_time: z.string().trim().min(3).max(10),
  announcement_banner: z.string().trim().max(240).optional().or(z.literal("")),
  phone_only_message: z.string().trim().min(10).max(500),
  online_booking_note: z.string().trim().min(10).max(500),
});

export async function updateHotelSettingsAction(
  payload: z.infer<typeof settingsSchema>
): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const parsed = settingsSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "اطلاعات تنظیمات نامعتبر است.",
    };
  }

  const supabase = await createClient();
  const d = parsed.data;
  const { error } = await supabase
    .from("hotel_settings")
    .update({
      phone_primary: d.phone_primary,
      phone_secondary: d.phone_secondary || null,
      address: d.address,
      check_in_time: d.check_in_time,
      check_out_time: d.check_out_time,
      announcement_banner: d.announcement_banner || null,
      phone_only_message: d.phone_only_message,
      online_booking_note: d.online_booking_note,
      updated_by: admin.userId,
    })
    .eq("id", 1);

  if (error) {
    return { ok: false, error: "خطا در ذخیره تنظیمات." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: admin.userId,
    action: "settings_updated",
    entity_type: "hotel_settings",
    entity_id: "1",
    details: { phone_primary: d.phone_primary },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function updateReservationAction(input: {
  id: string;
  status: ReservationStatus;
  payment_status: PaymentStatus;
  assigned_room_id: string | null;
  final_total_rial: number | null;
  admin_notes: string | null;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("reservations")
    .update({
      status: input.status,
      payment_status: input.payment_status,
      assigned_room_id: input.assigned_room_id || null,
      final_total_rial:
        input.final_total_rial !== null && input.final_total_rial >= 0
          ? input.final_total_rial
          : null,
      admin_notes: input.admin_notes?.trim() || null,
    })
    .eq("id", input.id);

  if (error) {
    return { ok: false, error: "به‌روزرسانی وضعیت رزرو انجام نشد." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: admin.userId,
    action: "reservation_updated",
    entity_type: "reservations",
    entity_id: input.id,
    details: {
      status: input.status,
      payment_status: input.payment_status,
      assigned_room_id: input.assigned_room_id,
    },
  });

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function createManualReservationAction(input: {
  room_type_id: string;
  assigned_room_id: string | null;
  guest_full_name: string;
  guest_phone: string;
  check_in: string;
  check_out: string;
  adults_count: number;
  children_count: number;
  rooms_count: number;
  source: ReservationSource;
  status: ReservationStatus;
  payment_status: PaymentStatus;
  special_requests: string;
}): Promise<ActionResult<{ tracking_code: string }>> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const phone = normalizeIranPhone(input.guest_phone);
  if (!/^09\d{9}$/.test(phone) && phone.length < 8) {
    return { ok: false, error: "شماره تماس مهمان معتبر نیست." };
  }
  if (!input.guest_full_name.trim() || input.guest_full_name.trim().length < 2) {
    return { ok: false, error: "نام مهمان را وارد کنید." };
  }
  if (input.check_out <= input.check_in) {
    return { ok: false, error: "تاریخ خروج باید بعد از تاریخ ورود باشد." };
  }

  const supabase = await createClient();
  const { data: rt, error: rtError } = await supabase
    .from("room_types")
    .select("id, base_price_rial, title")
    .eq("id", input.room_type_id)
    .single();

  if (rtError || !rt) {
    return { ok: false, error: "نوع اتاق انتخابی یافت نشد." };
  }

  const d1 = new Date(`${input.check_in}T00:00:00Z`).getTime();
  const d2 = new Date(`${input.check_out}T00:00:00Z`).getTime();
  const nights = Math.max(Math.round((d2 - d1) / 86400000), 1);
  if (nights > 30) {
    return { ok: false, error: "مدت رزرو نمی‌تواند بیشتر از ۳۰ شب باشد." };
  }

  const estimatedTotal = rt.base_price_rial * input.rooms_count * nights;
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "SINA-";
  const randomBytes = crypto.getRandomValues(new Uint8Array(6));
  for (let i = 0; i < randomBytes.length; i++) {
    code += chars[randomBytes[i] % chars.length];
  }

  const { data: inserted, error } = await supabase
    .from("reservations")
    .insert({
      tracking_code: code,
      room_type_id: rt.id,
      assigned_room_id: input.assigned_room_id || null,
      guest_full_name: input.guest_full_name.trim(),
      guest_phone: phone,
      check_in: input.check_in,
      check_out: input.check_out,
      adults_count: input.adults_count,
      children_count: input.children_count,
      extra_bed_count: 0,
      rooms_count: input.rooms_count,
      source: input.source,
      status: input.status,
      payment_status: input.payment_status,
      estimated_total_rial: estimatedTotal,
      special_requests: input.special_requests.trim() || null,
      admin_notes: `ثبت دستی توسط ${admin.profile.full_name}`,
      is_demo: false,
    })
    .select("id, tracking_code")
    .single();

  if (error || !inserted) {
    return { ok: false, error: "خطا در ثبت رزرو جدید." };
  }

  await supabase.from("payment_transactions").insert({
    reservation_id: inserted.id,
    provider: "pay_at_hotel",
    amount_rial: estimatedTotal,
    status: input.payment_status === "paid" ? "verified" : "pending",
    idempotency_key: `manual-${inserted.id}`,
  });

  await supabase.from("admin_notifications").insert({
    type: "new_reservation",
    title: `ثبت رزرو دستی: ${inserted.tracking_code}`,
    body: `${input.guest_full_name.trim()} — ${rt.title} (${nights} شب)`,
    reservation_id: inserted.id,
    is_read: true,
    read_at: new Date().toISOString(),
  });

  await supabase.from("audit_logs").insert({
    actor_id: admin.userId,
    action: "manual_reservation_created",
    entity_type: "reservations",
    entity_id: inserted.id,
    details: { tracking_code: inserted.tracking_code, source: input.source },
  });

  revalidatePath("/admin", "layout");
  return { ok: true, data: { tracking_code: inserted.tracking_code } };
}

export async function updateRoomTypeAction(input: {
  id: string;
  base_price_rial: number;
  extra_bed_price_rial: number;
  is_price_confirmed: boolean;
  area_sqm: number | null;
  breakfast_included: boolean;
  is_active: boolean;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("room_types")
    .update({
      base_price_rial: Math.max(0, Math.round(input.base_price_rial)),
      extra_bed_price_rial: Math.max(0, Math.round(input.extra_bed_price_rial)),
      is_price_confirmed: input.is_price_confirmed,
      area_sqm: input.area_sqm && input.area_sqm > 0 ? Math.round(input.area_sqm) : null,
      breakfast_included: input.breakfast_included,
      is_active: input.is_active,
    })
    .eq("id", input.id);

  if (error) {
    return { ok: false, error: "به‌روزرسانی اطلاعات تیپ اتاق ناموفق بود." };
  }

  await supabase.from("audit_logs").insert({
    actor_id: admin.userId,
    action: "room_type_updated",
    entity_type: "room_types",
    entity_id: input.id,
    details: {
      base_price_rial: input.base_price_rial,
      is_price_confirmed: input.is_price_confirmed,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function createPhysicalRoomAction(input: {
  room_type_id: string;
  room_number: string;
  floor: number;
  toilet_type: ToiletType;
  status: RoomStatus;
  notes: string;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const number = input.room_number.trim();
  if (!number) return { ok: false, error: "شماره اتاق الزامی است." };

  const supabase = await createClient();
  const { error } = await supabase.from("rooms").insert({
    room_type_id: input.room_type_id,
    room_number: number,
    floor: Math.min(10, Math.max(1, input.floor)),
    toilet_type: input.toilet_type,
    status: input.status,
    notes: input.notes.trim() || null,
    is_demo: false,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "اتاقی با این شماره قبلاً ثبت شده است." };
    }
    return { ok: false, error: "افزودن اتاق انجام نشد." };
  }

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function updatePhysicalRoomStatusAction(input: {
  id: string;
  status: RoomStatus;
  toilet_type: ToiletType;
  notes: string | null;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("rooms")
    .update({
      status: input.status,
      toilet_type: input.toilet_type,
      notes: input.notes?.trim() || null,
    })
    .eq("id", input.id);

  if (error) return { ok: false, error: "تغییر وضعیت اتاق ناموفق بود." };

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deletePhysicalRoomAction(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const supabase = await createClient();
  const { error } = await supabase.from("rooms").delete().eq("id", id);
  if (error) {
    return { ok: false, error: "حذف اتاق انجام نشد." };
  }

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function markNotificationReadAction(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("admin_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("id", id);

  if (error) return { ok: false, error: "خطا در به‌روزرسانی اعلان." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, error: "دسترسی غیرمجاز." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("admin_notifications")
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq("is_read", false);

  if (error) return { ok: false, error: "خطا در خواندن اعلان‌ها." };
  revalidatePath("/admin", "layout");
  return { ok: true };
}
