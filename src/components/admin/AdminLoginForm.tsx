"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AdminLoginForm({ nextPath = "/admin" }: { nextPath?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError("ایمیل یا رمز عبور نادرست است.");
        return;
      }

      // Check admin membership before redirecting into panel
      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        setError(
          "این حساب کاربری در فهرست مدیران مجاز (admin_users) ثبت نشده است."
        );
        return;
      }

      const safeNext =
        nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
          ? nextPath
          : "/admin";
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("خطا در ارتباط با سرویس احراز هویت.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleLogin} className="space-y-4">
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="admin-email" className="block text-xs font-bold text-ink-900">
          ایمیل مدیر
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-ink-500" />
          <input
            id="admin-email"
            type="email"
            required
            dir="ltr"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@sinahotel.ir"
            className="w-full rounded-xl border border-sand-300 bg-sand-50/60 py-3 pl-4 pr-10 text-left text-sm text-ink-950 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="admin-password"
          className="block text-xs font-bold text-ink-900"
        >
          رمز عبور
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-ink-500" />
          <input
            id="admin-password"
            type="password"
            required
            dir="ltr"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-sand-300 bg-sand-50/60 py-3 pl-4 pr-10 text-left text-sm text-ink-950 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal-900 disabled:opacity-60"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{loading ? "در حال بررسی..." : "ورود به پنل مدیریت"}</span>
      </button>
    </form>
  );
}
