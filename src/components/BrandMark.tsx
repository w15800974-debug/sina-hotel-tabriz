import { cn } from "@/lib/cn";

export function BrandMark({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300",
          inverted
            ? "border-white/20 bg-white/10 text-gold-100"
            : "border-teal-800/15 bg-teal-800 text-sand-50 shadow-sm"
        )}
      >
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className="h-6 w-6"
        >
          {/* Subtle architectural arch inspired by Arg-e Alishah */}
          <path
            d="M8 28V16.5C8 11.2 12.6 7.5 18 6C23.4 7.5 28 11.2 28 16.5V28"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 28V18.5C13 15.6 15.2 13.6 18 12.7C20.8 13.6 23 15.6 23 18.5V28"
            stroke={inverted ? "#f5ebd8" : "#d9cbb3"}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M6 28H30"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle
            cx="18"
            cy="20"
            r="1.8"
            fill={inverted ? "#f5ebd8" : "#d9cbb3"}
          />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            "text-base font-extrabold tracking-tight",
            inverted ? "text-white" : "text-ink-950"
          )}
        >
          هتل سینا تبریز
        </span>
        <span
          className={cn(
            "text-[11px] font-medium",
            inverted ? "text-sand-200/80" : "text-ink-500"
          )}
        >
          میدان باغ گلستان · ۲ ستاره
        </span>
      </div>
    </div>
  );
}
