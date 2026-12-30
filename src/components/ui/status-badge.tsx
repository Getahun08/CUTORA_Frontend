import { Badge } from "./badge";
import { OrderStatus, ReservationStatus } from "@/lib/api/types";

const orderStatusColors: Record<OrderStatus, "gray" | "blue" | "yellow" | "green" | "red" | "orange"> = {
  [OrderStatus.PENDING]: "yellow",
  [OrderStatus.ACCEPTED]: "blue",
  [OrderStatus.IN_PROGRESS]: "orange",
  [OrderStatus.COMPLETED]: "green",
  [OrderStatus.REJECTED]: "red",
  [OrderStatus.CANCELLED]: "gray",
};

const reservationStatusColors: Record<ReservationStatus, "gray" | "blue" | "yellow" | "green" | "red" | "orange" | "purple"> = {
  [ReservationStatus.REQUESTED]: "yellow",
  [ReservationStatus.CONFIRMED]: "blue",
  [ReservationStatus.RESCHEDULE_REQUESTED]: "orange",
  [ReservationStatus.CHECKED_IN]: "purple",
  [ReservationStatus.COMPLETED]: "green",
  [ReservationStatus.CANCELLED]: "gray",
  [ReservationStatus.NO_SHOW]: "red",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge color={orderStatusColors[status]}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}

export function ReservationStatusBadge({ status }: { status: ReservationStatus }) {
  return (
    <Badge color={reservationStatusColors[status]}>
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
