import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getVerifiedAdmin } from "@/lib/supabase/admin-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ورود به پنل مدیریت",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const admin = await getVerifiedAdmin();
  if (admin) {
    redirect("/admin");
  }

  const sp = await searchParams;

  return (
    <div className="tabriz-pattern flex min-h-screen flex-col items-center justify-center bg-sand-100/80 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Link href="/">
            <BrandMark />
          </Link>
        </div>

        <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-xl sm:p-8">
          <div className="mb-6 space-y-1.5 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-800">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-extrabold text-ink-950">
              ورود به پنل مدیریت هتل
            </h1>
            <p className="text-xs leading-6 text-ink-500">
              فقط مدیران و پذیرش مجاز (ثبت‌شده در جدول <code>admin_users</code>)
              امکان ورود دارند.
            </p>
          </div>

          <AdminLoginForm nextPath={sp.next ?? "/admin"} />

          <div className="mt-6 rounded-2xl border border-sand-200 bg-sand-50 p-4 text-[11px] leading-6 text-ink-600">
            برای امنیت بیشتر، ثبت‌نام عمومی در پنل مدیریت غیرفعال است. اولین
            اکانت ادمین از طریق بخش Authentication در Supabase و افزودن شناسه
            کاربر به جدول <code>public.admin_users</code> ایجاد می‌شود.
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به وب‌سایت عمومی</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
