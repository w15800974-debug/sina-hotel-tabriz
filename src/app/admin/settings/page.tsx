import type { Metadata } from "next";
import { AdminGuardShell } from "@/components/admin/AdminGuardShell";
import { SettingsManager } from "@/components/admin/SettingsManager";
import { createClient } from "@/lib/supabase/server";
import { getHotelSettings } from "@/lib/data";
import { getPaymentReadinessSummary } from "@/lib/payments/registry";
import type { AuditLog } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "تنظیمات و حالت رزرو",
};

export default async function AdminSettingsPage() {
  const supabase = await createClient();
  const [settings, { data: logsData }] = await Promise.all([
    getHotelSettings(),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <AdminGuardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-ink-950">
            تنظیمات سایت و حالت رزرواسیون
          </h1>
          <p className="mt-1 text-xs text-ink-500">
            جابه‌جایی آنی بین رزرو آنلاین و تلفنی/حضوری، ویرایش اطلاعات تماس و پیام‌ها.
          </p>
        </div>

        <SettingsManager
          settings={settings}
          auditLogs={(logsData ?? []) as AuditLog[]}
          paymentSummary={getPaymentReadinessSummary()}
        />
      </div>
    </AdminGuardShell>
  );
}
