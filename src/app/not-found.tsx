import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="tabriz-pattern flex min-h-screen flex-col items-center justify-center bg-sand-50 px-4 text-center">
      <div className="max-w-md space-y-4 rounded-3xl border border-sand-200 bg-white p-10 shadow-sm">
        <span className="text-5xl font-extrabold text-teal-800">۴۰۴</span>
        <h1 className="text-xl font-extrabold text-ink-950">صفحه مورد نظر یافت نشد</h1>
        <p className="text-sm leading-7 text-ink-500">
          ممکن است نشانی صفحه تغییر کرده باشد یا لینک واردشده نادرست باشد.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-teal-900"
        >
          <ArrowRight className="h-4 w-4" />
          <span>بازگشت به صفحه اصلی</span>
        </Link>
      </div>
    </div>
  );
}
