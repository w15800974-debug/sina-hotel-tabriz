export type BookingMode = "online" | "phone_only";

export type AdminRole = "owner" | "admin" | "reception";

export type RoomStatus = "available" | "occupied" | "cleaning" | "maintenance";
export type ToiletType = "iranian" | "western" | "mixed";

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled"
  | "no_show";

export type ReservationSource = "online" | "phone" | "walk_in";

export type PaymentStatus =
  | "unpaid"
  | "awaiting_payment"
  | "paid"
  | "partially_paid"
  | "refunded"
  | "pay_at_hotel";

export interface HotelSettings {
  id: number;
  hotel_name: string;
  star_rating: number;
  booking_mode: BookingMode;
  phone_primary: string;
  phone_secondary: string | null;
  address: string;
  check_in_time: string;
  check_out_time: string;
  announcement_banner: string | null;
  phone_only_message: string;
  online_booking_note: string;
  updated_at: string;
  updated_by: string | null;
}

export interface RoomType {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  description: string;
  capacity_adults: number;
  extra_bed_capacity: number;
  bed_summary: string;
  area_sqm: number | null;
  base_price_rial: number;
  is_price_confirmed: boolean;
  extra_bed_price_rial: number;
  breakfast_included: boolean;
  bathroom_note: string | null;
  amenities: string[];
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface AvailableRoomType {
  room_type_id: string;
  slug: string;
  title: string;
  short_description: string;
  capacity_adults: number;
  extra_bed_capacity: number;
  bed_summary: string;
  area_sqm: number | null;
  base_price_rial: number;
  is_price_confirmed: boolean;
  extra_bed_price_rial: number;
  breakfast_included: boolean;
  bathroom_note: string | null;
  amenities: string[];
  image_url: string;
  total_active_units: number;
  reserved_units: number;
  available_units: number;
  nights: number;
  estimated_stay_price_rial: number;
}

export interface PhysicalRoom {
  id: string;
  room_type_id: string;
  room_number: string;
  floor: number;
  toilet_type: ToiletType;
  status: RoomStatus;
  notes: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  room_types?: {
    id: string;
    title: string;
    slug: string;
  } | null;
}

export interface ReservationRecord {
  id: string;
  tracking_code: string;
  room_type_id: string;
  assigned_room_id: string | null;
  guest_full_name: string;
  guest_phone: string;
  guest_national_code: string | null;
  guest_email: string | null;
  check_in: string;
  check_out: string;
  nights: number;
  adults_count: number;
  children_count: number;
  extra_bed_count: number;
  rooms_count: number;
  source: ReservationSource;
  status: ReservationStatus;
  payment_status: PaymentStatus;
  estimated_total_rial: number;
  final_total_rial: number | null;
  special_requests: string | null;
  admin_notes: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  room_types?: {
    id: string;
    title: string;
    slug: string;
    is_price_confirmed: boolean;
  } | null;
  rooms?: {
    id: string;
    room_number: string;
    floor: number;
  } | null;
}

export interface GuestReservationLookup {
  tracking_code: string;
  guest_full_name: string;
  room_type_title: string;
  room_type_slug: string;
  room_type_image_url: string;
  is_price_confirmed: boolean;
  breakfast_included: boolean;
  check_in: string;
  check_out: string;
  nights: number;
  adults_count: number;
  children_count: number;
  extra_bed_count: number;
  rooms_count: number;
  source: ReservationSource;
  status: ReservationStatus;
  payment_status: PaymentStatus;
  estimated_total_rial: number;
  final_total_rial: number | null;
  special_requests: string | null;
  created_at: string;
  updated_at: string;
  is_demo: boolean;
}

export interface AdminNotification {
  id: string;
  type: "new_reservation" | "status_change" | "booking_mode_changed" | "system";
  title: string;
  body: string;
  reservation_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminUserProfile {
  user_id: string;
  full_name: string;
  role: AdminRole;
  created_at: string;
}
