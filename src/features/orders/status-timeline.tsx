import { OrderStatus } from "@/lib/api/types";
import type { OrderStatusHistory } from "@/lib/api/types";
import { format, parseISO } from "date-fns";
import clsx from "clsx";
import { CheckCircleIcon } from "@heroicons/react/24/solid";

interface StatusTimelineProps {
  history: OrderStatusHistory[];
}

export function StatusTimeline({ history }: StatusTimelineProps) {
  return (
    <div className="space-y-4">
      {history.map((entry, i) => (
        <div key={entry.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <CheckCircleIcon
              className={clsx(
                "h-6 w-6",
                i === 0 ? "text-primary-600" : "text-gray-300",
              )}
            />
            {i < history.length - 1 && <div className="mt-1 h-full w-0.5 bg-gray-200" />}
          </div>
          <div className="pb-4">
            <p className="text-sm font-medium text-gray-900">
              {entry.to_status.replace(/_/g, " ")}
            </p>
            <p className="text-xs text-gray-500">
              {format(parseISO(entry.at), "MMM d, yyyy 'at' h:mm a")}
            </p>
            {entry.reason && (
              <p className="mt-0.5 text-xs text-gray-500">{entry.reason}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
