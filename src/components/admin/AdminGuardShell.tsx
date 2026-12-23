import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getVerifiedAdmin } from "@/lib/supabase/admin-auth";
import { getHotelSettings } from "@/lib/data";
import { AdminShell } from "./AdminShell";

export async function AdminGuardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getVerifiedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const supabase = await createClient();
  const [settings, { count: unreadCount }] = await Promise.all([
    getHotelSettings(),
    supabase
      .from("admin_notifications")
      .select("id", { count: "exact", head: true })
      .eq("is_read", false),
  ]);

  return (
    <AdminShell
      adminName={admin.profile.full_name}
      adminRole={admin.profile.role}
      bookingMode={settings.booking_mode}
      unreadCount={unreadCount ?? 0}
    >
      {children}
    </AdminShell>
  );
}
