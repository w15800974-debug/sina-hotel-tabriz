import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { lookupReservationSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "فرمت درخواست نامعتبر است." },
      { status: 400 }
    );
  }

  const parsed = lookupReservationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "اطلاعات ورودی نامعتبر است." },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lookup_reservation", {
    p_tracking_code: parsed.data.trackingCode,
    p_phone: parsed.data.phone,
  });

  if (error) {
    return NextResponse.json(
      { error: "خطا در استعلام رزرو. لطفاً دوباره تلاش کنید." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      {
        error:
          "رزروی با این کد پیگیری و شماره موبایل یافت نشد. لطفاً هر دو مورد را با دقت بررسی کنید.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ reservation: data });
}
