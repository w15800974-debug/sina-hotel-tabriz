import type { Metadata } from "next";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { RoomsManager } from "@/components/admin/RoomsManager";
import { createClient } from "@/lib/supabase/server";
import type { PhysicalRoom, RoomType } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مدیریت اتاق‌ها و تعرفه‌ها",
};

export default async function AdminRoomsPage() {
  const supabase = await createClient();
  const [{ data: roomTypesData }, { data: physicalRoomsData }] = await Promise.all([
    supabase.from("room_types").select("*").order("sort_order", { ascending: true }),
    supabase
      .from("rooms")
      .select("*, room_types(id, title, slug)")
      .order("floor", { ascending: true })
      .order("room_number", { ascending: true }),
  ]);

  return (
    <AdminGuardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-950">
            مدیریت اتاق‌ها و تعرفه‌ها
          </h1>
          <p className="mt-1 text-xs text-ink-500">
            تعیین نرخ واقعی، برداشتن برچسب «نرخ نمونه» و مدیریت وضعیت واحدهای فیزیکی
            هتل.
          </p>
        </div>

        <RoomsManager
          roomTypes={(roomTypesData ?? []) as RoomType[]}
          physicalRooms={(physicalRoomsData ?? []) as PhysicalRoom[]}
        />
      </div>
    </AdminGuardShell>
  );
}
