import { api } from "./client";
import type {
  AIConfig,
  AISession,
  AnalyticsData,
  AuditLogEntry,
  BarberProfile,
  Category,
  ConsentRecord,
  DashboardStats,
  Favorite,
  Hairstyle,
  Notification,
  PaginatedResponse,
  QRCode,
  Reservation,
  StaffScheduleReservation,
  Service,
  Shop,
  ShopCustomer,
  ShopHours,
  ShopMembership,
  StyleOrder,
  TimeOff,
  TimeSlot,
  PublicBarber,
  AvailabilityResponse,
  User,
  WeeklyAvailability,
  PlatformUser,
  PlatformShop,
  LibraryStyle,
  PlatformMetrics,
} from "./types";

// --- Public ---

export const publicApi = {
  resolveQR: (code: string) =>
    api.get<{ shop_slug: string }>(`/public/qr/${code}/`),

  getShop: (slug: string) => api.get<Shop>(`/public/shops/${slug}/`),

  getHairstyles: (slug: string, params?: Record<string, string>) =>
    api.get<PaginatedResponse<Hairstyle>>(
      `/public/shops/${slug}/hairstyles/`,
      params,
    ),

  getHairstyle: (slug: string, id: string) =>
    api.get<Hairstyle>(`/public/shops/${slug}/hairstyles/${id}/`),

  getServices: (slug: string) =>
    api.get<PaginatedResponse<Service>>(`/public/shops/${slug}/services/`),

  getBarbers: (slug: string) =>
    api.get<PaginatedResponse<PublicBarber>>(`/public/shops/${slug}/barbers/`),

  getAvailability: (slug: string, params: Record<string, string>) =>
    api.get<AvailabilityResponse>(`/public/shops/${slug}/availability/`, params),
};

// --- Auth ---

/** allauth headless wraps everything in {status, data, meta} -- it does not
    return a bare user object. */
export interface AllauthResponse {
  status: number;
  data?: {
    user?: { id: string; display: string; email: string; has_usable_password: boolean };
    flows?: { id: string; is_pending?: boolean }[];
  };
  meta?: { is_authenticated?: boolean };
}

export const authApi = {
  signup: (data: { name: string; email: string; password: string }) =>
    api.post<AllauthResponse>("/_allauth/browser/v1/auth/signup", data),

  login: (data: { email: string; password: string }) =>
    api.post<AllauthResponse>("/_allauth/browser/v1/auth/login", data),

  logout: () => api.delete("/_allauth/browser/v1/auth/session"),

  getSession: () =>
    api.get<AllauthResponse>("/_allauth/browser/v1/auth/session"),

  verifyEmail: (key: string) =>
    api.post("/_allauth/browser/v1/auth/email/verify", { key }),

  requestPasswordReset: (email: string) =>
    api.post("/_allauth/browser/v1/auth/password/request", { email }),

  resetPassword: (data: { key: string; password: string }) =>
    api.post("/_allauth/browser/v1/auth/password/reset", data),
};

// --- Me ---

export const meApi = {
  getProfile: () => api.get<User>("/me/"),
  updateProfile: (data: Partial<User>) => api.patch<User>("/me/", data),
  exportData: () => api.get<Blob>("/me/export/"),
  deleteAccount: () => api.delete("/me/"),

  getFavorites: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<Favorite>>("/me/favorites/", params),
  addFavorite: (hairstyleId: string) =>
    api.post<Favorite>("/me/favorites/", { hairstyle_id: hairstyleId }),
  removeFavorite: (hairstyleId: string) =>
    api.delete(`/me/favorites/${hairstyleId}/`),

  getNotifications: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<Notification>>("/me/notifications/", params),
  markNotificationsRead: (ids: string[]) =>
    api.post("/me/notifications/read/", { ids }),
};

// --- AI ---

export const aiApi = {
  createConsent: (purpose: string, policyVersion: string) =>
    api.post<ConsentRecord>("/ai/consents/", {
      purpose,
      policy_version: policyVersion,
    }),
  withdrawConsent: (id: string) => api.delete(`/ai/consents/${id}/`),

  createSession: (formData: FormData) =>
    api.upload<AISession>("/ai/sessions/", formData),
  getSession: (id: string) => api.get<AISession>(`/ai/sessions/${id}/`),
  getSessions: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<AISession>>("/me/ai/sessions/", params),
  getImageLink: (sessionId: string, view: string) =>
    api.post<{ url: string }>(
      `/ai/sessions/${sessionId}/images/${view}/link/`,
    ),
  deleteSession: (id: string) => api.delete(`/ai/sessions/${id}/`),
};

// --- Orders ---

export const ordersApi = {
  create: (data: {
    shop: string;
    hairstyle_id: string;
    barber_id?: string;
    reservation_id?: string;
    source: string;
    ai_recommendation_id?: string;
    instructions?: string;
  }) => api.post<StyleOrder>("/orders/", data),

  getMyOrders: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<StyleOrder>>("/me/orders/", params),

  cancel: (id: string) => api.post<StyleOrder>(`/orders/${id}/cancel/`),
};

// --- Bookings ---

export const bookingsApi = {
  create: (data: {
    shop: string;
    service_id: string;
    barber_id?: string;
    start: string;
    notes?: string;
  }) => api.post<Reservation>("/reservations/", data),

  getMyReservations: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<Reservation>>("/me/reservations/", params),

  cancel: (id: string, reason?: string) =>
    api.post<Reservation>(`/reservations/${id}/cancel/`, {
      cancel_reason: reason,
    }),

  rescheduleRequest: (id: string, start: string) =>
    api.post<Reservation>(`/reservations/${id}/reschedule-request/`, {
      start,
    }),
};

// --- Staff ---

export const staffApi = {
  getDashboard: (shopId: string) =>
    api.get<DashboardStats>(`/staff/shops/${shopId}/dashboard/`),

  getOrders: (shopId: string, params?: Record<string, string>) =>
    api.get<PaginatedResponse<StyleOrder>>(
      `/staff/shops/${shopId}/orders/`,
      params,
    ),

  getOrder: (shopId: string, orderId: string) =>
    api.get<StyleOrder>(`/staff/shops/${shopId}/orders/${orderId}/`),

  acceptOrder: (shopId: string, orderId: string) =>
    api.post(`/staff/shops/${shopId}/orders/${orderId}/accept/`),

  rejectOrder: (shopId: string, orderId: string, reason: string) =>
    api.post(`/staff/shops/${shopId}/orders/${orderId}/reject/`, { reason }),

  startOrder: (shopId: string, orderId: string) =>
    api.post(`/staff/shops/${shopId}/orders/${orderId}/start/`),

  completeOrder: (shopId: string, orderId: string) =>
    api.post(`/staff/shops/${shopId}/orders/${orderId}/complete/`),

  getSchedule: (shopId: string, params?: Record<string, string>) =>
    api.get<PaginatedResponse<StaffScheduleReservation>>(
      `/staff/shops/${shopId}/schedule/`,
      params,
    ),

  checkIn: (shopId: string, reservationId: string) =>
    api.post(
      `/staff/shops/${shopId}/reservations/${reservationId}/check-in/`,
    ),

  completeReservation: (shopId: string, reservationId: string) =>
    api.post(
      `/staff/shops/${shopId}/reservations/${reservationId}/complete/`,
    ),

  markNoShow: (shopId: string, reservationId: string) =>
    api.post(
      `/staff/shops/${shopId}/reservations/${reservationId}/no-show/`,
    ),

  approveReservation: (shopId: string, reservationId: string) =>
    api.post(
      `/staff/shops/${shopId}/reservations/${reservationId}/approve/`,
    ),

  getBarberAvailability: (shopId: string, barberId: string) =>
    api.get<WeeklyAvailability[]>(
      `/staff/shops/${shopId}/barbers/${barberId}/availability/`,
    ),

  updateBarberAvailability: (
    shopId: string,
    barberId: string,
    data: WeeklyAvailability[],
  ) =>
    api.put<WeeklyAvailability[]>(
      `/staff/shops/${shopId}/barbers/${barberId}/availability/`,
      data,
    ),

  getBarberTimeOff: (shopId: string, barberId: string) =>
    api.get<TimeOff[]>(
      `/staff/shops/${shopId}/barbers/${barberId}/time-off/`,
    ),

  createTimeOff: (
    shopId: string,
    barberId: string,
    data: { start: string; end: string; note?: string },
  ) =>
    api.post<TimeOff>(
      `/staff/shops/${shopId}/barbers/${barberId}/time-off/`,
      data,
    ),

  deleteTimeOff: (shopId: string, barberId: string, timeOffId: string) =>
    api.delete(
      `/staff/shops/${shopId}/barbers/${barberId}/time-off/${timeOffId}/`,
    ),
};

// --- Shop Admin ---

export const shopAdminApi = {
  /** Shop admins may replace their own logo. The CUTORA logo is fixed. */
  uploadLogo: (shopId: string, file: File) => {
    const fd = new FormData();
    fd.append("logo", file);
    return api.upload<{ logo_key: string; logo_url: string }>(
      `/staff/shops/${shopId}/logo/`,
      fd,
    );
  },

  updateShop: (shopId: string, data: Partial<Shop>) =>
    api.patch<Shop>(`/staff/shops/${shopId}/`, data),

  getHours: (shopId: string) =>
    api.get<ShopHours[]>(`/staff/shops/${shopId}/hours/`),

  updateHours: (shopId: string, data: ShopHours[]) =>
    api.put<ShopHours[]>(`/staff/shops/${shopId}/hours/`, data),

  getMembers: (shopId: string) =>
    api.get<ShopMembership[]>(`/staff/shops/${shopId}/members/`),

  inviteMember: (shopId: string, data: { email: string; role: string }) =>
    api.post<ShopMembership>(`/staff/shops/${shopId}/members/`, data),

  removeMember: (shopId: string, memberId: string) =>
    api.delete(`/staff/shops/${shopId}/members/${memberId}/`),

  getHairstyles: (shopId: string, params?: Record<string, string>) =>
    api.get<PaginatedResponse<Hairstyle>>(
      `/staff/shops/${shopId}/hairstyles/`,
      params,
    ),

  createHairstyle: (shopId: string, formData: FormData) =>
    api.upload<Hairstyle>(`/staff/shops/${shopId}/hairstyles/`, formData),

  updateHairstyle: (shopId: string, styleId: string, data: Partial<Hairstyle>) =>
    api.patch<Hairstyle>(
      `/staff/shops/${shopId}/hairstyles/${styleId}/`,
      data,
    ),

  deleteHairstyle: (shopId: string, styleId: string) =>
    api.delete(`/staff/shops/${shopId}/hairstyles/${styleId}/`),

  uploadHairstyleImage: (
    shopId: string,
    styleId: string,
    formData: FormData,
  ) =>
    api.upload(
      `/staff/shops/${shopId}/hairstyles/${styleId}/images/`,
      formData,
    ),

  getCategories: (shopId: string) =>
    api.get<Category[]>(`/staff/shops/${shopId}/categories/`),

  createCategory: (shopId: string, data: { name: string }) =>
    api.post<Category>(`/staff/shops/${shopId}/categories/`, data),

  updateCategory: (shopId: string, catId: string, data: { name: string }) =>
    api.patch<Category>(`/staff/shops/${shopId}/categories/${catId}/`, data),

  deleteCategory: (shopId: string, catId: string) =>
    api.delete(`/staff/shops/${shopId}/categories/${catId}/`),

  getServices: (shopId: string) =>
    api.get<Service[]>(`/staff/shops/${shopId}/services/`),

  createService: (shopId: string, data: Partial<Service>) =>
    api.post<Service>(`/staff/shops/${shopId}/services/`, data),

  updateService: (shopId: string, serviceId: string, data: Partial<Service>) =>
    api.patch<Service>(
      `/staff/shops/${shopId}/services/${serviceId}/`,
      data,
    ),

  deleteService: (shopId: string, serviceId: string) =>
    api.delete(`/staff/shops/${shopId}/services/${serviceId}/`),

  getQRCodes: (shopId: string) =>
    api.get<QRCode[]>(`/staff/shops/${shopId}/qr-codes/`),

  createQRCode: (shopId: string, data: { label: string }) =>
    api.post<QRCode>(`/staff/shops/${shopId}/qr-codes/`, data),

  deleteQRCode: (shopId: string, qrId: string) =>
    api.delete(`/staff/shops/${shopId}/qr-codes/${qrId}/`),

  downloadQR: (shopId: string, qrId: string, format: string) =>
    `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/v1/staff/shops/${shopId}/qr-codes/${qrId}/download/?format=${format}`,

  getCustomers: (shopId: string, params?: Record<string, string>) =>
    api.get<PaginatedResponse<ShopCustomer>>(
      `/staff/shops/${shopId}/customers/`,
      params,
    ),

  getAnalytics: (
    shopId: string,
    type: string,
    params?: Record<string, string>,
  ) =>
    api.get<AnalyticsData>(
      `/staff/shops/${shopId}/analytics/${type}/`,
      params,
    ),
};

// --- Platform ---

export const platformApi = {
  getShops: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<PlatformShop>>("/platform/shops/", params),

  approveShop: (shopId: string) =>
    api.post(`/platform/shops/${shopId}/approve/`),

  suspendShop: (shopId: string) =>
    api.post(`/platform/shops/${shopId}/suspend/`),

  getUsers: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<PlatformUser>>("/platform/users/", params),

  createUser: (data: Partial<PlatformUser>) =>
    api.post<PlatformUser>("/platform/users/", data),

  updateUser: (userId: string, data: Partial<PlatformUser>) =>
    api.patch<PlatformUser>(`/platform/users/${userId}/`, data),

  deleteUser: (userId: string) => api.delete(`/platform/users/${userId}/`),

  getCategories: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<Category>>("/platform/categories/", params),

  createCategory: (data: { name: string }) =>
    api.post<Category>("/platform/categories/", data),

  updateCategory: (catId: string, data: { name: string }) =>
    api.patch<Category>(`/platform/categories/${catId}/`, data),

  deleteCategory: (catId: string) =>
    api.delete(`/platform/categories/${catId}/`),

  getStyleLibrary: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<LibraryStyle>>(
      "/platform/style-library/",
      params,
    ),

  createLibraryStyle: (formData: FormData) =>
    api.upload<LibraryStyle>("/platform/style-library/", formData),

  updateLibraryStyle: (styleId: string, data: Partial<LibraryStyle>) =>
    api.patch<LibraryStyle>(`/platform/style-library/${styleId}/`, data),

  deleteLibraryStyle: (styleId: string) =>
    api.delete(`/platform/style-library/${styleId}/`),

  getAIConfig: () => api.get<AIConfig>("/platform/ai-config/"),

  updateAIConfig: (data: Partial<AIConfig>) =>
    api.patch<AIConfig>("/platform/ai-config/", data),

  getAuditLog: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<AuditLogEntry>>(
      "/platform/audit-log/",
      params,
    ),

  getSecurityEvents: (params?: Record<string, string>) =>
    api.get<PaginatedResponse<AuditLogEntry>>(
      "/platform/security-events/",
      params,
    ),

  getMetrics: () => api.get<PlatformMetrics>("/platform/metrics/"),

  /** Public read: the landing page needs the hero before anyone signs in. */
  getBranding: () =>
    api.get<{ landing_hero_image: string | null }>("/platform/branding/"),

  /** Super admin only. */
  updateLandingHero: (file: File) => {
    const fd = new FormData();
    fd.append("image", file);
    return api.upload<{ landing_hero_image: string }>("/platform/branding/", fd, "PUT");
  },
};
