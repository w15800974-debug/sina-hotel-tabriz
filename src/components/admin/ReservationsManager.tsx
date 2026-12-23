"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  createManualReservationAction,
  updateReservationAction,
} from "@/app/admin/actions";
import type {
  PaymentStatus,
  PhysicalRoom,
  ReservationRecord,
  ReservationSource,
  ReservationStatus,
  RoomType,
} from "@/lib/types";
import {
  PAYMENT_STATUS_META,
  RESERVATION_STATUS_META,
  SOURCE_LABELS,
  formatPhoneDisplay,
  formatToman,
  toPersianDigits,
} from "@/lib/format";
import {
  addDaysISO,
  formatJalaliDate,
  getTehranTodayISO,
} from "@/lib/jalali";
import { cn } from "@/lib/cn";

export function ReservationsManager({
  reservations,
  roomTypes,
  physicalRooms,
}: {
  reservations: ReservationRecord[];
  roomTypes: RoomType[];
  physicalRooms: PhysicalRoom[];
}) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<ReservationRecord | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Edit state
  const [editStatus, setEditStatus] = useState<ReservationStatus>("pending");
  const [editPayment, setEditPayment] = useState<PaymentStatus>("pay_at_hotel");
  const [editRoomId, setEditRoomId] = useState<string>("");
  const [editFinalToman, setEditFinalToman] = useState<string>("");
  const [editNotes, setEditNotes] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Manual create state
  const todayISO = getTehranTodayISO();
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRoomTypeId, setNewRoomTypeId] = useState(roomTypes[0]?.id ?? "");
  const [newRoomId, setNewRoomId] = useState("");
  const [newCheckIn, setNewCheckIn] = useState(todayISO);
  const [newCheckOut, setNewCheckOut] = useState(addDaysISO(todayISO, 1));
  const [newAdults, setNewAdults] = useState(2);
  const [newRoomsCount, setNewRoomsCount] = useState(1);
  const [newSource, setNewSource] = useState<ReservationSource>("phone");
  const [newStatus, setNewStatus] = useState<ReservationStatus>("confirmed");
  const [newNotes, setNewNotes] = useState("");
  const [createError, setCreateError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reservations.filter((res) => {
      if (statusFilter !== "all" && res.status !== statusFilter) return false;
      if (!q) return true;
      return (
        res.tracking_code.toLowerCase().includes(q) ||
        res.guest_full_name.toLowerCase().includes(q) ||
        res.guest_phone.includes(q)
      );
    });
  }, [reservations, statusFilter, searchQuery]);

  function openEdit(res: ReservationRecord) {
    setSelected(res);
    setEditStatus(res.status);
    setEditPayment(res.payment_status);
    setEditRoomId(res.assigned_room_id ?? "");
    setEditFinalToman(
      res.final_total_rial !== null ? String(Math.round(res.final_total_rial / 10)) : ""
    );
    setEditNotes(res.admin_notes ?? "");
    setMessage(null);
  }

  function handleSaveUpdate() {
    if (!selected) return;
    setMessage(null);
    startTransition(async () => {
      const parsedToman = editFinalToman.trim()
        ? Number(editFinalToman.replace(/,/g, ""))
        : null;
      const res = await updateReservationAction({
        id: selected.id,
        status: editStatus,
        payment_status: editPayment,
        assigned_room_id: editRoomId || null,
        final_total_rial:
          parsedToman !== null && !Number.isNaN(parsedToman)
            ? Math.round(parsedToman * 10)
            : null,
        admin_notes: editNotes || null,
      });
      if (res.ok) {
        setMessage("تغییرات رزرو با موفقیت ذخیره شد.");
        router.refresh();
      } else {
        setMessage(res.error);
      }
    });
  }

  function handleCreateManual(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    startTransition(async () => {
      const res = await createManualReservationAction({
        room_type_id: newRoomTypeId,
        assigned_room_id: newRoomId || null,
        guest_full_name: newName,
        guest_phone: newPhone,
        check_in: newCheckIn,
        check_out: newCheckOut,
        adults_count: newAdults,
        children_count: 0,
        rooms_count: newRoomsCount,
        source: newSource,
        status: newStatus,
        payment_status: "pay_at_hotel",
        special_requests: newNotes,
      });
      if (res.ok) {
        setShowCreate(false);
        setNewName("");
        setNewPhone("");
        setNewNotes("");
        router.refresh();
      } else {
        setCreateError(res.error);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-sand-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-ink-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجو بر اساس کد پیگیری، نام یا موبایل..."
              className="w-full rounded-xl border border-sand-200 bg-sand-50 py-2 pl-3 pr-9 text-xs text-ink-950 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs font-semibold text-ink-900 focus:border-teal-700 focus:outline-none"
          >
            <option value="all">همه وضعیت‌ها ({toPersianDigits(reservations.length)})</option>
            {Object.entries(RESERVATION_STATUS_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-teal-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-900"
        >
          <Plus className="h-4 w-4" />
          <span>ثبت رزرو تلفنی / حضوری</span>
        </button>
      </div>

      {/* Reservations Table */}
      <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-sand-200 text-right text-xs">
            <thead className="bg-sand-100/80 text-ink-700">
              <tr>
                <th className="px-4 py-3 font-bold">کد پیگیری</th>
                <th className="px-4 py-3 font-bold">مهمان</th>
                <th className="px-4 py-3 font-bold">اتاق / واحد</th>
                <th className="px-4 py-3 font-bold">تاریخ اقامت</th>
                <th className="px-4 py-3 font-bold">منبع</th>
                <th className="px-4 py-3 font-bold">وضعیت</th>
                <th className="px-4 py-3 font-bold">مبلغ برآوردی</th>
                <th className="px-4 py-3 font-bold">مدیریت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200/70">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-ink-500">
                    رزروی با این فیلتر پیدا نشد.
                  </td>
                </tr>
              ) : (
                filtered.map((res) => (
                  <tr key={res.id} className="transition hover:bg-sand-50/70">
                    <td className="px-4 py-3.5">
                      <span
                        className="font-mono font-bold text-teal-900"
                        dir="ltr"
                      >
                        {res.tracking_code}
                      </span>
                      {res.is_demo && (
                        <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                          تستی
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-ink-950">{res.guest_full_name}</div>
                      <div className="text-[11px] text-ink-500" dir="ltr">
                        {toPersianDigits(formatPhoneDisplay(res.guest_phone))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-ink-900">
                        {res.room_types?.title ?? "—"}
                      </div>
                      <div className="text-[11px] text-ink-500">
                        {res.rooms?.room_number
                          ? `اتاق ${toPersianDigits(res.rooms.room_number)}`
                          : "واحد تخصیص نیافته"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div>{formatJalaliDate(res.check_in)} تا {formatJalaliDate(res.check_out)}</div>
                      <div className="text-[11px] text-ink-500">
                        {toPersianDigits(res.nights)} شب · {toPersianDigits(res.adults_count)} نفر
                      </div>
                    </td>
                    <td className="px-4 py-3.5">{SOURCE_LABELS[res.source]}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap",
                          RESERVATION_STATUS_META[res.status].badgeClass
                        )}
                      >
                        {RESERVATION_STATUS_META[res.status].label}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap font-bold text-ink-900">
                      {formatToman(res.final_total_rial ?? res.estimated_total_rial)}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => openEdit(res)}
                        className="rounded-lg border border-sand-300 bg-white px-3 py-1.5 text-[11px] font-bold text-teal-800 hover:bg-teal-50"
                      >
                        ویرایش
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Reservation Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/45 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-sand-200 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-ink-950">
                  مدیریت رزرو {selected.tracking_code}
                </h3>
                <p className="text-xs text-ink-500">
                  {selected.guest_full_name} · {selected.room_types?.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-ink-500 hover:bg-sand-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.special_requests && (
              <div className="mb-4 rounded-xl bg-sand-50 p-3 text-xs text-ink-700">
                <strong>درخواست مهمان:</strong> {selected.special_requests}
              </div>
            )}

            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink-900">وضعیت رزرو</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as ReservationStatus)}
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2.5 text-xs font-semibold"
                  >
                    {Object.entries(RESERVATION_STATUS_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink-900">وضعیت پرداخت</label>
                  <select
                    value={editPayment}
                    onChange={(e) => setEditPayment(e.target.value as PaymentStatus)}
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2.5 text-xs font-semibold"
                  >
                    {Object.entries(PAYMENT_STATUS_META).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink-900">
                    تخصیص شماره اتاق
                  </label>
                  <select
                    value={editRoomId}
                    onChange={(e) => setEditRoomId(e.target.value)}
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2.5 text-xs"
                  >
                    <option value="">تخصیص نیافته</option>
                    {physicalRooms
                      .filter((r) => r.room_type_id === selected.room_type_id)
                      .map((r) => (
                        <option key={r.id} value={r.id}>
                          اتاق {toPersianDigits(r.room_number)} (طبقه{" "}
                          {toPersianDigits(r.floor)})
                        </option>
                      ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-ink-900">
                    مبلغ نهایی توافقی (تومان)
                  </label>
                  <input
                    type="number"
                    dir="ltr"
                    min={0}
                    value={editFinalToman}
                    onChange={(e) => setEditFinalToman(e.target.value)}
                    placeholder={String(Math.round(selected.estimated_total_rial / 10))}
                    className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2.5 text-left text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">
                  یادداشت داخلی پذیرش
                </label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs"
                />
              </div>

              {message && (
                <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-xs font-semibold text-teal-900">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{message}</span>
                </div>
              )}

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleSaveUpdate}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-900 disabled:opacity-60"
                >
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>ذخیره تغییرات</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-sand-300 px-4 py-2.5 text-xs font-semibold text-ink-700 hover:bg-sand-100"
                >
                  بستن
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Phone/Walk-in Reservation Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateManual}
            className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-sand-200 pb-3">
              <h3 className="text-base font-extrabold text-ink-950">
                ثبت رزرو تلفنی یا حضوری
              </h3>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-lg p-1.5 text-ink-500 hover:bg-sand-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {createError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
                {createError}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">نام مهمان *</label>
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full rounded-xl border border-sand-300 px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">شماره تماس *</label>
                <input
                  required
                  dir="ltr"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="0914..."
                  className="w-full rounded-xl border border-sand-300 px-3 py-2 text-left text-xs"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">نوع اتاق</label>
                <select
                  value={newRoomTypeId}
                  onChange={(e) => {
                    setNewRoomTypeId(e.target.value);
                    setNewRoomId("");
                  }}
                  className="w-full rounded-xl border border-sand-300 px-3 py-2 text-xs"
                >
                  {roomTypes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">شماره اتاق (اختیاری)</label>
                <select
                  value={newRoomId}
                  onChange={(e) => setNewRoomId(e.target.value)}
                  className="w-full rounded-xl border border-sand-300 px-3 py-2 text-xs"
                >
                  <option value="">بعداً مشخص شود</option>
                  {physicalRooms
                    .filter((r) => r.room_type_id === newRoomTypeId)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        اتاق {toPersianDigits(r.room_number)}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">تاریخ ورود (میلادی)</label>
                <input
                  type="date"
                  required
                  dir="ltr"
                  value={newCheckIn}
                  onChange={(e) => setNewCheckIn(e.target.value)}
                  className="w-full rounded-xl border border-sand-300 px-3 py-2 text-left text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">تاریخ خروج (میلادی)</label>
                <input
                  type="date"
                  required
                  dir="ltr"
                  value={newCheckOut}
                  onChange={(e) => setNewCheckOut(e.target.value)}
                  className="w-full rounded-xl border border-sand-300 px-3 py-2 text-left text-xs"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">روش ثبت</label>
                <select
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value as ReservationSource)}
                  className="w-full rounded-xl border border-sand-300 px-2 py-2 text-xs"
                >
                  <option value="phone">تلفنی</option>
                  <option value="walk_in">حضوری</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">وضعیت</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ReservationStatus)}
                  className="w-full rounded-xl border border-sand-300 px-2 py-2 text-xs"
                >
                  <option value="pending">در انتظار</option>
                  <option value="confirmed">تأییدشده</option>
                  <option value="checked_in">اقامت فعال</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">بزرگسال</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={newAdults}
                  onChange={(e) => setNewAdults(Number(e.target.value))}
                  className="w-full rounded-xl border border-sand-300 px-2 py-2 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-ink-900">تعداد اتاق</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={newRoomsCount}
                  onChange={(e) => setNewRoomsCount(Number(e.target.value))}
                  className="w-full rounded-xl border border-sand-300 px-2 py-2 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-ink-900">توضیحات</label>
              <textarea
                rows={2}
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                className="w-full rounded-xl border border-sand-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-teal-900 disabled:opacity-60"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>ثبت رزرو</span>
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-sand-300 px-4 py-2.5 text-xs font-semibold text-ink-700"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
