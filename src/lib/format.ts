import type {
  PaymentStatus,
  ReservationSource,
  ReservationStatus,
  RoomStatus,
  ToiletType,
} from "./types";

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function toLatinDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

export function normalizeIranPhone(raw: string): string {
  let cleaned = toLatinDigits(raw).replace(/[^0-9+]/g, "");
  if (cleaned.startsWith("+98")) {
    cleaned = "0" + cleaned.slice(3);
  } else if (cleaned.startsWith("0098")) {
    cleaned = "0" + cleaned.slice(4);
  } else if (/^9\d{9}$/.test(cleaned)) {
    cleaned = "0" + cleaned;
  }
  return cleaned;
}

export function formatPhoneDisplay(phone: string | null | undefined): string {
  if (!phone) return "";
  const cleaned = toLatinDigits(phone).replace(/\D/g, "");
  if (cleaned.length === 11 && cleaned.startsWith("041")) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
  }
  if (cleaned.length === 11 && cleaned.startsWith("09")) {
    return `${cleaned.slice(0, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
  }
  return cleaned;
}

export function rialToToman(rial: number): number {
  return Math.round(rial / 10);
}

export function formatToman(rial: number): string {
  const toman = rialToToman(rial);
  return `${toPersianDigits(new Intl.NumberFormat("en-US").format(toman))} تومان`;
}

export function formatRial(rial: number): string {
  return `${toPersianDigits(new Intl.NumberFormat("en-US").format(rial))} ریال`;
}

export function formatNumberFa(num: number): string {
  return toPersianDigits(new Intl.NumberFormat("en-US").format(num));
}

export const RESERVATION_STATUS_META: Record<
  ReservationStatus,
  { label: string; badgeClass: string; dotClass: string; description: string }
> = {
  pending: {
    label: "در انتظار تأیید",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    dotClass: "bg-amber-500",
    description: "درخواست شما ثبت شده و در صف بررسی پذیرش است.",
  },
  confirmed: {
    label: "تأیید شده",
    badgeClass: "bg-teal-50 text-teal-800 border-teal-200",
    dotClass: "bg-teal-600",
    description: "رزرو شما از سوی پذیرش تأیید شده است.",
  },
  checked_in: {
    label: "اقامت فعال",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
    dotClass: "bg-sky-600",
    description: "اتاق تحویل مهمان شده و اقامت در حال انجام است.",
  },
  checked_out: {
    label: "تخلیه‌شده",
    badgeClass: "bg-stone-100 text-stone-700 border-stone-200",
    dotClass: "bg-stone-500",
    description: "اقامت به پایان رسیده و اتاق تحویل گرفته شده است.",
  },
  cancelled: {
    label: "لغو شده",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
    dotClass: "bg-rose-500",
    description: "این رزرو لغو شده است.",
  },
  no_show: {
    label: "عدم حضور",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
    dotClass: "bg-orange-500",
    description: "مهمان در تاریخ مقرر مراجعه نکرده است.",
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  pay_at_hotel: {
    label: "پرداخت در هتل",
    badgeClass: "bg-stone-100 text-stone-700 border-stone-200",
  },
  unpaid: {
    label: "پرداخت‌نشده",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  awaiting_payment: {
    label: "در انتظار پرداخت",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  partially_paid: {
    label: "پرداخت جزئی",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  paid: {
    label: "تسویه‌شده",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  refunded: {
    label: "مستردشده",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
  },
};

export const SOURCE_LABELS: Record<ReservationSource, string> = {
  online: "آنلاین",
  phone: "تلفنی",
  walk_in: "حضوری",
};

export const ROOM_STATUS_META: Record<
  RoomStatus,
  { label: string; badgeClass: string }
> = {
  available: {
    label: "آماده تحویل",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  occupied: {
    label: "اشغال",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  cleaning: {
    label: "در حال نظافت",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  maintenance: {
    label: "در حال تعمیر",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
};

export const TOILET_TYPE_LABELS: Record<ToiletType, string> = {
  iranian: "ایرانی",
  western: "فرنگی",
  mixed: "ایرانی و فرنگی",
};

export function translateSupabaseError(message?: string): string {
  if (!message) return "خطایی در پردازش درخواست رخ داد. لطفاً دوباره تلاش کنید.";
  const known = [
    "تاریخ خروج باید بعد از تاریخ ورود باشد.",
    "تاریخ ورود نمی‌تواند در گذشته باشد.",
    "حداکثر مدت رزرو آنلاین ۳۰ شب است.",
    "در حال حاضر رزرو آنلاین غیرفعال است. لطفاً برای رزرو تلفنی با پذیرش هتل تماس بگیرید.",
    "لطفاً نام و نام خانوادگی معتبر وارد کنید.",
    "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.",
    "آدرس ایمیل وارد شده معتبر نیست.",
    "تعداد اتاق انتخابی نامعتبر است.",
    "تعداد مهمان بزرگسال نامعتبر است.",
    "تعداد کودک نامعتبر است.",
    "تعداد تخت اضافه نامعتبر است.",
    "نوع اتاق انتخابی یافت نشد یا غیرفعال است.",
    "تعداد تخت اضافه بیشتر از ظرفیت اتاق‌های انتخابی است.",
    "تعداد مهمانان بزرگسال بیشتر از ظرفیت اتاق انتخابی است.",
    "متأسفانه در بازه تاریخ انتخاب‌شده ظرفیت کافی برای این اتاق باقی نمانده است.",
    "خطا در تولید کد پیگیری. لطفاً دوباره تلاش کنید.",
  ];
  for (const k of known) {
    if (message.includes(k)) return k;
  }
  return "خطایی در ارتباط با سرور رخ داد. لطفاً دوباره تلاش کنید.";
}
