import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { availabilityQuerySchema } from "@/lib/validation";
import { translateSupabaseError } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    checkIn: searchParams.get("checkIn") ?? "",
    checkOut: searchParams.get("checkOut") ?? "",
    adults: searchParams.get("adults") ?? "1",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ورودی نامعتبر است." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data: settings } = await supabase
    .from("hotel_settings")
    .select("booking_mode, phone_primary, phone_only_message")
    .eq("id", 1)
    .maybeSingle();

  const { data, error } = await supabase.rpc("check_room_availability", {
    p_check_in: parsed.data.checkIn,
    p_check_out: parsed.data.checkOut,
    p_adults: parsed.data.adults,
  });

  if (error) {
    return NextResponse.json(
      { error: translateSupabaseError(error.message) },
      { status: 400 }
    );
  }

  return NextResponse.json({
    bookingMode: settings?.booking_mode ?? "phone_only",
    phonePrimary: settings?.phone_primary ?? "04135516366",
    rooms: data ?? [],
  });
}
