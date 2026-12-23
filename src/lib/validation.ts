import { z } from "zod";
import { normalizeIranPhone, toLatinDigits } from "./format";

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const availabilityQuerySchema = z
  .object({
    checkIn: z.string().regex(isoDateRegex, "فرمت تاریخ ورود نامعتبر است."),
    checkOut: z.string().regex(isoDateRegex, "فرمت تاریخ خروج نامعتبر است."),
    adults: z.coerce.number().int().min(1).max(10).default(1),
  })
  .refine((v) => v.checkOut > v.checkIn, {
    message: "تاریخ خروج باید بعد از تاریخ ورود باشد.",
  });

export const createReservationSchema = z
  .object({
    roomTypeId: z.string().uuid("شناسه اتاق نامعتبر است."),
    checkIn: z.string().regex(isoDateRegex, "تاریخ ورود نامعتبر است."),
    checkOut: z.string().regex(isoDateRegex, "تاریخ خروج نامعتبر است."),
    guestFullName: z
      .string()
      .trim()
      .min(2, "نام و نام خانوادگی حداقل باید ۲ حرف باشد.")
      .max(120, "نام و نام خانوادگی بیش از حد طولانی است."),
    guestPhone: z
      .string()
      .transform((val) => normalizeIranPhone(val))
      .refine((val) => /^09\d{9}$/.test(val), {
        message: "شماره موبایل معتبر ۱۱ رقمی (با ۰۹) وارد کنید.",
      }),
    guestEmail: z
      .string()
      .trim()
      .email("آدرس ایمیل معتبر نیست.")
      .max(180)
      .optional()
      .or(z.literal("")),
    adultsCount: z.coerce.number().int().min(1).max(10).default(1),
    childrenCount: z.coerce.number().int().min(0).max(10).default(0),
    extraBedCount: z.coerce.number().int().min(0).max(3).default(0),
    roomsCount: z.coerce.number().int().min(1).max(5).default(1),
    specialRequests: z.string().trim().max(600).optional().or(z.literal("")),
  })
  .refine((v) => v.checkOut > v.checkIn, {
    message: "تاریخ خروج باید بعد از تاریخ ورود باشد.",
  });

export const lookupReservationSchema = z.object({
  trackingCode: z
    .string()
    .trim()
    .transform((v) => toLatinDigits(v).toUpperCase())
    .refine((v) => v.length >= 5 && v.length <= 24, {
      message: "کد پیگیری معتبر وارد کنید.",
    }),
  phone: z
    .string()
    .transform((v) => normalizeIranPhone(v))
    .refine((v) => /^09\d{9}$/.test(v), {
      message: "شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.",
    }),
});
