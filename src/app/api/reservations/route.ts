import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createReservationSchema } from "@/lib/validation";
import { translateSupabaseError } from "@/lib/format";
import { getActivePaymentAdapter } from "@/lib/payments/registry";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "فرمت درخواست ارسالی معتبر نیست." },
      { status: 400 }
    );
  }

  const parsed = createReservationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات فرم ناقص یا نامعتبر است." },
      { status: 400 }
    );
  }

  const supabase = await createClient();

  // Application-level fast check (DB RPC also enforces this atomically)
  const { data: settings } = await supabase
    .from("hotel_settings")
    .select("booking_mode, phone_only_message")
    .eq("id", 1)
    .maybeSingle();

  if (settings?.booking_mode !== "online") {
    return NextResponse.json(
      {
        error:
          settings?.phone_only_message ??
          "در حال حاضر رزرو آنلاین غیرفعال است. لطفاً با پذیرش هتل تماس بگیرید.",
        code: "ONLINE_BOOKING_DISABLED",
      },
      { status: 403 }
    );
  }

  const d = parsed.data;
  const { data, error } = await supabase.rpc("create_online_reservation", {
    p_room_type_id: d.roomTypeId,
    p_check_in: d.checkIn,
    p_check_out: d.checkOut,
    p_guest_full_name: d.guestFullName,
    p_guest_phone: d.guestPhone,
    p_guest_email: d.guestEmail || null,
    p_adults_count: d.adultsCount,
    p_children_count: d.childrenCount,
    p_extra_bed_count: d.extraBedCount,
    p_rooms_count: d.roomsCount,
    p_special_requests: d.specialRequests || null,
  });

  if (error || !data) {
    const isDisabled = error?.message?.includes("ONLINE_BOOKING_DISABLED");
    return NextResponse.json(
      {
        error: translateSupabaseError(error?.message),
        code: isDisabled ? "ONLINE_BOOKING_DISABLED" : "RESERVATION_ERROR",
      },
      { status: isDisabled ? 403 : 400 }
    );
  }

  // Phase 2-ready payment hook (returns deferred 'pay_at_hotel' today)
  const paymentAdapter = getActivePaymentAdapter();
  const payment = await paymentAdapter.initiatePayment({
    reservationId: data.id,
    trackingCode: data.tracking_code,
    amountRial: data.estimated_total_rial,
    description: `رزرو هتل سینا تبریز — کد ${data.tracking_code}`,
    callbackUrl: `${request.nextUrl.origin}/api/payments/callback`,
    guestPhone: d.guestPhone,
    guestEmail: d.guestEmail || null,
    idempotencyKey: `pay-${data.id}`,
  });

  return NextResponse.json(
    {
      reservation: data,
      payment,
    },
    { status: 201 }
  );
}
