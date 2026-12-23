# وب‌سایت و سامانه مدیریت هتل سینا تبریز

وب‌سایت فول‌استک فارسی، راست‌به‌چپ (RTL) و ریسپانسیو برای **هتل سینا تبریز**، ساخته‌شده با **Next.js 16**، **Tailwind CSS 4** و **Supabase (PostgreSQL + Auth + RLS)** و مستقر روی **Vercel**.

## امکانات نسخه فعلی
- معرفی هتل با اطلاعات واقعی و مستند (آدرس، تلفن، ستاره، امکانات، فواصل واقعی و قوانین پذیرش).
- نمایش اتاق‌های یک‌تخته، دوتخته دبل، دوتخته توئین و سه‌تخته با برچسب شفاف «نرخ نمونه» تا زمان تأیید قیمت واقعی توسط مالک.
- مسیر کامل رزرو آنلاین با تقویم شمسی واقعی (`jalaali-js`)، بررسی زنده ظرفیت از دیتابیس و تولید کد پیگیری اختصاصی (`SINA-XXXXXXXX`).
- صفحه پیگیری رزرو برای مهمان با تطبیق همزمان کد پیگیری و شماره موبایل.
- پنل مدیریت (`/admin`) با احراز هویت امن Supabase و جدول `public.admin_users`:
  - داشبورد و اعلان‌های داخلی رزرو جدید (بدون اتصال به پیامک یا ربات خارجی).
  - مدیریت رزروها، تخصیص شماره اتاق، تغییر وضعیت اقامت و ثبت رزرو تلفنی/حضوری.
  - مدیریت تعرفه اتاق‌ها، تأیید نرخ واقعی و مدیریت واحدهای فیزیکی.
  - **تنظیم کلیدی جابه‌جایی آنی حالت سایت** بین «رزرو آنلاین از طریق سایت» و «فقط رزرو تلفنی و حضوری» (اعمال‌شده در UI و هم‌زمان در سطح API و RPC دیتابیس).
- زیرساخت آماده برای اتصال درگاه پرداخت آنلاین در فاز بعدی (`public.payment_transactions` و لایه `src/lib/payments/*`).

## ساخت اولین اکانت ادمین
1. در داشبورد Supabase به بخش **Authentication → Users** بروید و با **Add user → Create new user** یک کاربر جدید با ایمیل و رمز عبور قوی بسازید (تیک Auto Confirm User را فعال کنید).
2. سپس در **SQL Editor** دستور زیر را با ایمیل همان کاربر اجرا کنید:

```sql
insert into public.admin_users (user_id, full_name, role)
select id, 'مدیر هتل سینا تبریز', 'owner'
from auth.users
where email = 'YOUR_ADMIN_EMAIL@example.com'
on conflict (user_id) do nothing;
```

3. وارد آدرس `/admin/login` شوید.

## اتصال درگاه پرداخت در فاز بعدی
- فایل آداپتور جدید را در `src/lib/payments/` مطابق قرارداد `PaymentGatewayAdapter` (`src/lib/payments/types.ts`) اضافه کنید.
- آن را در `src/lib/payments/registry.ts` ثبت کنید و متغیر `PAYMENT_PROVIDER` (و کلیدهای درگاه مثل `ZARINPAL_MERCHANT_ID`) را در Vercel تنظیم کنید.
- یک route handler برای `/api/payments/callback` اضافه کنید تا متد `verifyPayment` را اجرا کرده و رکوردهای `payment_transactions` و `reservations.payment_status` را به‌روز کند.
