import type { ReactNode } from "react";
import { BookingModeBanner } from "./BookingModeBanner";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { MobileStickyBar } from "./MobileStickyBar";
import type { HotelSettings } from "@/lib/types";

export function SiteFrame({
  settings,
  children,
}: {
  settings: HotelSettings;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <BookingModeBanner settings={settings} />
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
      <MobileStickyBar settings={settings} />
    </div>
  );
}
