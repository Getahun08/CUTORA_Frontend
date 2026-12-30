export type UUID = string;

export enum PlatformRole {
  NONE = "NONE",
  SUPER_ADMIN = "SUPER_ADMIN",
}

export enum ShopStatus {
  PENDING = "PENDING",
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
}

export enum ShopRole {
  SHOP_ADMIN = "SHOP_ADMIN",
  BARBER = "BARBER",
}

export enum OrderStatus {
  PENDING = "PENDING",
  ACCEPTED = "ACCEPTED",
  IN_PROGRESS = "IN_PROGRESS",
  COMPLETED = "COMPLETED",
  REJECTED = "REJECTED",
  CANCELLED = "CANCELLED",
}

export enum ReservationStatus {
  REQUESTED = "REQUESTED",
  CONFIRMED = "CONFIRMED",
  RESCHEDULE_REQUESTED = "RESCHEDULE_REQUESTED",
  CHECKED_IN = "CHECKED_IN",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
  NO_SHOW = "NO_SHOW",
}

export enum AISessionStatus {
  QUEUED = "QUEUED",
  PROCESSING = "PROCESSING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
}

export enum ConsentPurpose {
  FACE_ANALYSIS = "FACE_ANALYSIS",
  TRY_ON = "TRY_ON",
}

export enum OrderSource {
  CATALOG = "CATALOG",
  FAVORITE = "FAVORITE",
  AI = "AI",
}

export enum CaptureView {
  FRONT = "FRONT",
  LEFT = "LEFT",
  RIGHT = "RIGHT",
}

export enum ShapeConfidence {
  CLEAR = "CLEAR",
  LIKELY = "LIKELY",
  UNCERTAIN = "UNCERTAIN",
}

export enum FaceShape {
  OVAL = "OVAL",
  ROUND = "ROUND",
  SQUARE = "SQUARE",
  OBLONG = "OBLONG",
  HEART = "HEART",
  DIAMOND = "DIAMOND",
}

export enum HairType {
  STRAIGHT = "STRAIGHT",
  WAVY = "WAVY",
  CURLY = "CURLY",
  COILY = "COILY",
}

export enum MaintenanceLevel {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
}

export enum HairLength {
  BUZZ = "BUZZ",
  SHORT = "SHORT",
  MEDIUM = "MEDIUM",
  LONG = "LONG",
}

export enum FaceFit {
  GOOD = "GOOD",
  NEUTRAL = "NEUTRAL",
  AVOID = "AVOID",
}

/** A shop the signed-in user belongs to (from GET /me/). */
export interface MyMembership {
  shop_id: UUID;
  shop_slug: string;
  shop_name: string;
  role: ShopRole;
}

export interface User {
  id: UUID;
  email: string;
  name: string;
  phone: string | null;
  platform_role: PlatformRole;
  email_verified_at?: string | null;
  created_at?: string;
  date_joined?: string;
  /** Present on GET /me/; used to route the user to the right dashboard. */
  memberships?: MyMembership[];
}

export interface CustomerProfile {
  user_id: UUID;
  hair_type: HairType | null;
  preferences: Record<string, unknown>;
}

export interface ConsentRecord {
  id: UUID;
  user_id: UUID;
  purpose: ConsentPurpose;
  policy_version: string;
  granted_at: string;
  withdrawn_at: string | null;
}

export interface Shop {
  id: UUID;
  slug: string;
  name: string;
  status: ShopStatus;
  timezone: string;
  address: string;
  logo_url: string | null;
  description: string | null;
  cancellation_cutoff_hours: number;
  booking_buffer_min: number;
  requires_booking_approval: boolean;
  created_at: string;
}

export interface ShopMembership {
  id: UUID;
  shop_id: UUID;
  user_id: UUID;
  role: ShopRole;
  is_active: boolean;
  user: User;
}

export interface BarberProfile {
  membership_id: UUID;
  display_name: string;
  bio: string | null;
  photo_url: string | null;
  accepts_walk_ins: boolean;
  membership: ShopMembership;
}

export interface ShopHours {
  shop_id: UUID;
  weekday: number;
  opens_at: string;
  closes_at: string;
}

export interface Category {
  id: UUID;
  shop_id: UUID | null;
  name: string;
  slug: string;
}

export interface HairstyleImage {
  id: UUID;
  hairstyle_id: UUID;
  url: string;
  width: number;
  height: number;
  alt_text: string;
  is_primary: boolean;
  sort_order: number;
}

export interface Hairstyle {
  id: UUID;
  shop_id: UUID;
  category_id: UUID;
  category: Category;
  name: string;
  slug: string;
  description: string;
  length: HairLength;
  maintenance: MaintenanceLevel;
  hair_types: HairType[];
  face_fit: Record<FaceShape, FaceFit>;
  typical_minutes: number;
  is_active: boolean;
  images: HairstyleImage[];
  primary_image: HairstyleImage | null;
  is_favorited?: boolean;
}

export interface Favorite {
  customer_id: UUID;
  hairstyle_id: UUID;
  hairstyle: Hairstyle;
  created_at: string;
}

export interface Service {
  id: UUID;
  shop_id: UUID;
  name: string;
  duration_min: number;
  price: string;
  currency: string;
  is_active: boolean;
}

export interface WeeklyAvailability {
  id: UUID;
  shop_id: UUID;
  barber_id: UUID;
  weekday: number;
  starts_at: string;
  ends_at: string;
}

export interface TimeOff {
  id: UUID;
  shop_id: UUID;
  barber_id: UUID;
  start: string;
  end: string;
  note: string | null;
}

/** Mirrors backend ReservationSerializer (customer-facing).
 *  The API returns flattened names and *_time fields -- there is no nested
 *  `service` or `barber` object, and no `start`/`end`. */
export interface Reservation {
  id: UUID;
  shop_id: UUID;
  service_name: string;
  barber_name: string;
  status: ReservationStatus;
  start_time: string;
  end_time: string;
  price_snapshot: string;
  currency_snapshot: string;
  notes: string;
  cancel_reason: string;
  cancel_until: string | null;
  created_at: string;
}

/** Mirrors backend StaffReservationSerializer (GET staff/shops/<id>/schedule/). */
export interface StaffScheduleReservation {
  id: UUID;
  customer_name: string;
  service_name: string;
  status: ReservationStatus;
  start_time: string;
  end_time: string;
  notes: string;
  created_at: string;
}

export interface StyleSnapshot {
  name: string;
  image_url: string;
  description: string;
}

export interface StyleOrder {
  id: UUID;
  shop_id: UUID;
  customer_id: UUID;
  hairstyle_id: UUID;
  style_snapshot: StyleSnapshot;
  barber_id: UUID | null;
  reservation_id: UUID | null;
  source: OrderSource;
  ai_recommendation_id: UUID | null;
  instructions: string | null;
  status: OrderStatus;
  rejection_reason: string | null;
  status_changed_at: string;
  barber: BarberProfile | null;
  reservation: Reservation | null;
  created_at: string;
}

export interface OrderStatusHistory {
  id: UUID;
  order_id: UUID;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  actor_id: UUID;
  reason: string | null;
  at: string;
}

export interface AICaptureImage {
  id: UUID;
  session_id: UUID;
  view: CaptureView;
  deleted_at: string | null;
}

export interface AIRecommendation {
  id: UUID;
  session_id: UUID;
  hairstyle_id: UUID;
  hairstyle: Hairstyle;
  rank: number;
  score: number;
  reasons: string[];
  considerations: string[];
}

export interface AISession {
  id: UUID;
  customer_id: UUID;
  shop_id: UUID;
  consent_id: UUID;
  status: AISessionStatus;
  provider: string;
  provider_version: string;
  face_shape: FaceShape | null;
  shape_confidence: ShapeConfidence | null;
  questionnaire: Record<string, unknown> | null;
  keep_images_until: string | null;
  images: AICaptureImage[];
  recommendations: AIRecommendation[];
  created_at: string;
}

export interface Notification {
  id: UUID;
  user_id: UUID;
  shop_id: UUID | null;
  type: string;
  payload: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}

export interface QRCode {
  id: UUID;
  code: string;
  shop_id: UUID;
  label: string;
  is_active: boolean;
  revoked_at: string | null;
  created_at: string;
  scan_count: number;
}

export interface QRScanDaily {
  qr_id: UUID;
  date: string;
  count: number;
}

/** Mirrors backend AuditLogSerializer. The API returns the actor's email,
 *  not an actor id, and does not expose shop_id on this endpoint. */
export interface AuditLogEntry {
  id: number;
  actor_email: string;
  actor_role: string;
  action: string;
  target_type: string;
  target_id: UUID;
  metadata: Record<string, unknown>;
  at: string;
}

/** One bookable slot, as GET /public/shops/<slug>/availability/ returns it
 *  inside { slots: [...] }. The API only ever returns slots that are free —
 *  there is no `available` flag — so the UI derives that itself. */
export interface AvailabilitySlot {
  barber_id: UUID;
  barber_name: string;
  start: string;
  end: string;
}

export interface AvailabilityResponse {
  slots: AvailabilitySlot[];
}

/** What the slot picker renders. */
export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
  barber_id?: UUID;
  barber_name?: string;
}

/** Mirrors BarberPublicSerializer: the membership id plus a nested profile.
 *  There is no flat `membership_id` or `display_name` at the top level. */
export interface PublicBarber {
  id: UUID;
  profile: {
    display_name: string;
    bio: string;
    photo_key: string;
    accepts_walk_ins: boolean;
  } | null;
}

export interface DashboardStats {
  pending: number;
  accepted: number;
  in_progress: number;
  completed: number;
  cancelled: number;
}

export interface AnalyticsData {
  labels: string[];
  values: number[];
}

export interface PaginatedResponse<T> {
  results: T[];
  next_cursor: string | null;
  previous_cursor: string | null;
  count: number;
}

export interface APIError {
  error: {
    code: string;
    message: string;
    fields: Record<string, string[]>;
  };
  request_id: string;
}

/** Mirrors backend AIConfigSerializer / PlatformAIConfigView. */
export interface AIConfig {
  active_provider: string;
  face_photo_max_days: number;
  measurement_retention_days: number;
}

export interface ShopCustomer {
  shop_id: UUID;
  customer_id: UUID;
  customer: User & { profile: CustomerProfile };
  first_seen_at: string;
  last_visit_at: string;
  visit_count: number;
}


/* ── Platform administration ───────────────────────────────────────────────
   The /platform/* endpoints serialise a deliberately narrow field set. These
   mirror PlatformUserSerializer, PlatformShopSerializer,
   PlatformStyleLibrarySerializer and PlatformMetricsSerializer — do not
   substitute the richer User / Shop / Hairstyle types here. */

export interface PlatformUser {
  id: UUID;
  email: string;
  name: string;
  platform_role: PlatformRole;
  is_active: boolean;
  date_joined: string;
}

export interface PlatformShop {
  id: UUID;
  slug: string;
  name: string;
  status: ShopStatus;
  email: string;
  created_at: string;
}

export interface LibraryStyle {
  id: UUID;
  name: string;
  slug: string;
  description: string;
  length: HairLength;
  maintenance: MaintenanceLevel;
  hair_types: HairType[];
  face_fit: Record<FaceShape, FaceFit>;
  typical_minutes: number;
}

export interface PlatformMetrics {
  total_shops: number;
  active_shops: number;
  total_users: number;
  total_orders: number;
  total_reservations: number;
}
