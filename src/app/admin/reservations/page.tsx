import type { Metadata } from "next";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { ReservationsManager } from "@/components/admin/ReservationsManager";
import { createClient } from "@/lib/supabase/server";
import type { PhysicalRoom, ReservationRecord, RoomType } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مدیریت رزروها",
};

export default async function AdminReservationsPage() {
  const supabase = await createClient();
  const [
    { data: reservationsData },
    { data: roomTypesData },
    { data: physicalRoomsData },
  ] = await Promise.all([
    supabase
      .from("reservations")
      .select(
        "*, room_types(id, title, slug, is_price_confirmed), rooms(id, room_number, floor)"
      )
      .order("created_at", { ascending: false }),
    supabase.from("room_types").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("rooms")
      .select("*, room_types(id, title, slug)")
      .order("room_number", { ascending: true }),
  ]);

  return (
    <AdminGuardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-950">مدیریت رزروها</h1>
          <p className="mt-1 text-xs text-ink-500">
            بررسی، تأیید، تخصیص اتاق، ثبت رزرو تلفنی/حضوری و پیگیری وضعیت پرداخت.
          </p>
        </div>

        <ReservationsManager
          reservations={(reservationsData ?? []) as ReservationRecord[]}
          roomTypes={(roomTypesData ?? []) as RoomType[]}
          physicalRooms={(physicalRoomsData ?? []) as PhysicalRoom[]}
        />
      </div>
    </AdminGuardShell>
  );
}
