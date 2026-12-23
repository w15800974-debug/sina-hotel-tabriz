import type { Metadata, Viewport } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "هتل سینا تبریز | اقامت اقتصادی در قلب تبریز",
    template: "%s | هتل سینا تبریز",
  },
  description:
    "هتل دو ستاره سینا تبریز، واقع در خیابان امام خمینی، میدان باغ گلستان. دسترسی سریع به مترو قونقا، ارگ علیشاه و بازار تاریخی تبریز؛ رزرو و پیگیری اقامت.",
  keywords: [
    "هتل سینا تبریز",
    "رزرو هتل تبریز",
    "هتل دو ستاره تبریز",
    "هتل باغ گلستان تبریز",
    "اقامت اقتصادی تبریز",
  ],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    title: "هتل سینا تبریز | اقامت اقتصادی و اصیل در قلب تبریز",
    description:
      "هتل دو ستاره باسابقه روبه‌روی باغ گلستان تبریز با دسترسی سریع به بازار تاریخی، ارگ علیشاه و مترو قونقا.",
    images: [{ url: "/images/hero-hotel.jpg", width: 1408, height: 768 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#14535c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable}>
      <body className="min-h-screen font-sans antialiased bg-sand-50 text-ink-900 selection:bg-teal-100 selection:text-teal-900">
        {children}
      </body>
    </html>
  );
}
