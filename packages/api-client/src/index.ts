export type {
  paths,
  components,
  operations,
  external,
} from "./schema";

export type UUID = string;

export type PaginatedResponse<T> = {
  results: T[];
  next: string | null;
  previous: string | null;
  count: number;
};

export type ErrorResponse = {
  error: {
    code: string;
    message: string;
    fields: Record<string, string[]>;
  };
  request_id: string;
};

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type ReservationStatus =
  | "REQUESTED"
  | "CONFIRMED"
  | "RESCHEDULE_REQUESTED"
  | "CHECKED_IN"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export type PlatformRole = "NONE" | "SUPER_ADMIN";
export type ShopRole = "SHOP_ADMIN" | "BARBER";
export type ShopStatus = "PENDING" | "ACTIVE" | "SUSPENDED";

export type FaceShape =
  | "oval"
  | "round"
  | "square"
  | "oblong"
  | "heart"
  | "diamond";

export type ShapeConfidence = "clear" | "likely" | "uncertain";

export type HairType = "straight" | "wavy" | "curly" | "coily";
export type MaintenanceLevel = "low" | "medium" | "high";
export type StyleLength = "buzz" | "short" | "medium" | "long";

export type ConsentPurpose = "FACE_ANALYSIS" | "TRY_ON";
export type AISessionStatus = "QUEUED" | "PROCESSING" | "SUCCEEDED" | "FAILED";
export type OrderSource = "CATALOG" | "FAVORITE" | "AI";
