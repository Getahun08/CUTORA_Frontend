import type { StaffScheduleReservation } from "@/lib/api/types";
import { ReservationStatusBadge } from "@/components/ui/status-badge";
import { format, parseISO } from "date-fns";

interface ScheduleViewProps {
  reservations: StaffScheduleReservation[];
}

export function ScheduleView({ reservations }: ScheduleViewProps) {
  return (
    <div className="divide-y rounded-xl border bg-surface">
      {reservations.map((res) => (
        <div key={res.id} className="flex items-center justify-between p-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium text-primary-700">
                {format(parseISO(res.start_time), "h:mm a")}
              </span>
              <span className="text-gray-400">—</span>
              <span className="text-sm text-gray-500">
                {format(parseISO(res.end_time), "h:mm a")}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-900">{res.service_name}</p>
            <p className="text-xs text-gray-500">{res.customer_name}</p>
            {res.notes && <p className="text-xs text-gray-500">{res.notes}</p>}
          </div>
          <ReservationStatusBadge status={res.status} />
        </div>
      ))}
      {reservations.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-500">No appointments today</p>
      )}
    </div>
  );
}
