"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import {
  createPhysicalRoomAction,
  deletePhysicalRoomAction,
  updatePhysicalRoomStatusAction,
  updateRoomTypeAction,
} from "@/app/admin/actions";
import type {
  PhysicalRoom,
  RoomStatus,
  RoomType,
  ToiletType,
} from "@/lib/types";
import {
  ROOM_STATUS_META,
  TOILET_TYPE_LABELS,
  toPersianDigits,
} from "@/lib/format";
import { cn } from "@/lib/cn";

export function RoomsManager({
  roomTypes,
  physicalRooms,
}: {
  roomTypes: RoomType[];
  physicalRooms: PhysicalRoom[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add new physical room form
  const [newRoomNum, setNewRoomNum] = useState("");
  const [newTypeId, setNewTypeId] = useState(roomTypes[0]?.id ?? "");
  const [newFloor, setNewFloor] = useState(1);
  const [newToilet, setNewToilet] = useState<ToiletType>("western");
  const [newNotes, setNewNotes] = useState("");

  function handleSaveType(rt: RoomType, form: HTMLFormElement) {
    const fd = new FormData(form);
    const priceToman = Number(fd.get("base_price_toman") ?? 0);
    const extraToman = Number(fd.get("extra_bed_price_toman") ?? 0);
    const areaRaw = String(fd.get("area_sqm") ?? "").trim();
    const isConfirmed = fd.get("is_price_confirmed") === "on";
    const hasBreakfast = fd.get("breakfast_included") === "on";
    const isActive = fd.get("is_active") === "on";

    setFeedback(null);
    startTransition(async () => {
      const res = await updateRoomTypeAction({
        id: rt.id,
        base_price_rial: priceToman * 10,
        extra_bed_price_rial: extraToman * 10,
        is_price_confirmed: isConfirmed,
        area_sqm: areaRaw ? Number(areaRaw) : null,
        breakfast_included: hasBreakfast,
        is_active: isActive,
      });
      setFeedback(res.ok ? `اطلاعات «${rt.title}» ذخیره شد.` : res.error);
      if (res.ok) router.refresh();
    });
  }

  function handleAddRoom(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createPhysicalRoomAction({
        room_type_id: newTypeId,
        room_number: newRoomNum,
        floor: newFloor,
        toilet_type: newToilet,
        status: "available",
        notes: newNotes,
      });
      if (res.ok) {
        setNewRoomNum("");
        setNewNotes("");
        setFeedback("اتاق جدید با موفقیت اضافه شد.");
        router.refresh();
      } else {
        setFeedback(res.error);
      }
    });
  }

  function handleRoomStatusChange(room: PhysicalRoom, nextStatus: RoomStatus) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updatePhysicalRoomStatusAction({
        id: room.id,
        status: nextStatus,
        toilet_type: room.toilet_type,
        notes: room.notes,
      });
      setFeedback(
        res.ok
          ? `وضعیت اتاق ${toPersianDigits(room.room_number)} به‌روز شد.`
          : res.error
      );
      if (res.ok) router.refresh();
    });
  }

  function handleDeleteRoom(room: PhysicalRoom) {
    if (!confirm(`آیا از حذف اتاق ${room.room_number} مطمئن هستید؟`)) return;
    startTransition(async () => {
      const res = await deletePhysicalRoomAction(room.id);
      setFeedback(res.ok ? "اتاق حذف شد." : res.error);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-900">
          <CheckCircle2 className="h-4 w-4 text-teal-700" />
          <span>{feedback}</span>
        </div>
      )}

      {/* Room Types & Pricing */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-ink-950">
            مدیریت تیپ‌های اتاق و تعرفه شبانه
          </h2>
          <p className="mt-0.5 text-xs text-ink-500">
            تیک «تعرفه تأیید شده» را پس از وارد کردن قیمت واقعی بزنید تا برچسب «نرخ
            نمونه» از روی سایت برداشته شود.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {roomTypes.map((rt) => (
            <form
              key={rt.id}
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveType(rt, e.currentTarget);
              }}
              className="space-y-4 rounded-2xl border border-sand-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-ink-950">{rt.title}</h3>
                  <p className="text-[11px] text-ink-500">{rt.bed_summary}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[10px] font-bold",
                    rt.is_price_confirmed
                      ? "bg-emerald-50 text-emerald-800"
                      : "bg-amber-100 text-amber-900"
                  )}
                >
                  {rt.is_price_confirmed ? "نرخ رسمی تأییدشده" : "نرخ نمونه"}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-ink-700">
                    نرخ هر شب (تومان)
                  </label>
                  <input
                    name="base_price_toman"
                    type="number"
                    dir="ltr"
                    min={0}
                    defaultValue={Math.round(rt.base_price_rial / 10)}
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-left text-xs font-bold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-ink-700">
                    تخت اضافه (تومان)
                  </label>
                  <input
                    name="extra_bed_price_toman"
                    type="number"
                    dir="ltr"
                    min={0}
                    defaultValue={Math.round(rt.extra_bed_price_rial / 10)}
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-left text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-ink-700">
                    متراژ (اختیاری)
                  </label>
                  <input
                    name="area_sqm"
                    type="number"
                    dir="ltr"
                    min={5}
                    defaultValue={rt.area_sqm ?? ""}
                    placeholder="متر مربع"
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-left text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-700">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="is_price_confirmed"
                    defaultChecked={rt.is_price_confirmed}
                    className="accent-teal-800"
                  />
                  <span>تعرفه تأیید شده</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="breakfast_included"
                    defaultChecked={rt.breakfast_included}
                    className="accent-teal-800"
                  />
                  <span>شامل صبحانه</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="is_active"
                    defaultChecked={rt.is_active}
                    className="accent-teal-800"
                  />
                  <span>نمایش در سایت</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-800 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900 disabled:opacity-60"
              >
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>ذخیره تغییرات</span>
              </button>
            </form>
          ))}
        </div>
      </section>

      {/* Physical Rooms Inventory */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-ink-950">
              واحدها / اتاق‌های فیزیکی ({toPersianDigits(physicalRooms.length)} واحد ثبت‌شده)
            </h2>
            <p className="mt-0.5 text-xs text-ink-500">
              در نمایش اولیه ۱۲ واحد نمونه ثبت شده است. می‌توانید اتاق‌های واقعی هتل
              (۵۵ یا ۵۶ باب) را از فرم زیر اضافه کنید.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleAddRoom}
          className="grid gap-3 rounded-2xl border border-sand-200 bg-white p-4 shadow-xs sm:grid-cols-[0.8fr_1.1fr_0.6fr_0.8fr_1.2fr_auto] sm:items-end"
        >
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-ink-700">شماره اتاق</label>
            <input
              required
              value={newRoomNum}
              onChange={(e) => setNewRoomNum(e.target.value)}
              placeholder="مثلاً 305"
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-ink-700">تیپ اتاق</label>
            <select
              value={newTypeId}
              onChange={(e) => setNewTypeId(e.target.value)}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs"
            >
              {roomTypes.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-ink-700">طبقه</label>
            <input
              type="number"
              min={1}
              max={10}
              value={newFloor}
              onChange={(e) => setNewFloor(Number(e.target.value))}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-ink-700">سرویس</label>
            <select
              value={newToilet}
              onChange={(e) => setNewToilet(e.target.value as ToiletType)}
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs"
            >
              {Object.entries(TOILET_TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-ink-700">توضیحات</label>
            <input
              value={newNotes}
              onChange={(e) => setNewNotes(e.target.value)}
              placeholder="اختیاری"
              className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-4 py-2 text-xs font-bold text-white hover:bg-teal-900"
          >
            <Plus className="h-4 w-4" />
            <span>افزودن</span>
          </button>
        </form>

        <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-sand-200 text-right text-xs">
              <thead className="bg-sand-100/80 text-ink-700">
                <tr>
                  <th className="px-4 py-3 font-bold">شماره</th>
                  <th className="px-4 py-3 font-bold">تیپ اتاق</th>
                  <th className="px-4 py-3 font-bold">طبقه</th>
                  <th className="px-4 py-3 font-bold">سرویس</th>
                  <th className="px-4 py-3 font-bold">وضعیت</th>
                  <th className="px-4 py-3 font-bold">یادداشت</th>
                  <th className="px-4 py-3 font-bold">حذف</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand-200/70">
                {physicalRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-sand-50/70">
                    <td className="px-4 py-3 font-extrabold text-ink-950">
                      {toPersianDigits(room.room_number)}
                      {room.is_demo && (
                        <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                          نمونه
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">{room.room_types?.title ?? "—"}</td>
                    <td className="px-4 py-3">طبقه {toPersianDigits(room.floor)}</td>
                    <td className="px-4 py-3">{TOILET_TYPE_LABELS[room.toilet_type]}</td>
                    <td className="px-4 py-3">
                      <select
                        value={room.status}
                        disabled={isPending}
                        onChange={(e) =>
                          handleRoomStatusChange(room, e.target.value as RoomStatus)
                        }
                        className={cn(
                          "rounded-lg border px-2 py-1 text-[11px] font-bold focus:outline-none",
                          ROOM_STATUS_META[room.status].badgeClass
                        )}
                      >
                        {Object.entries(ROOM_STATUS_META).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-ink-500">{room.notes ?? "—"}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDeleteRoom(room)}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                        title="حذف اتاق"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
