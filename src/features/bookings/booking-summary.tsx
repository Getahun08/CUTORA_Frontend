import { format, parseISO } from "date-fns";
import type { Service, BarberProfile } from "@/lib/api/types";
import { Card, CardContent } from "@/components/ui/card";

interface BookingSummaryProps {
  service: Service;
  barber?: BarberProfile | null;
  startTime: string;
}

export function BookingSummary({ service, barber, startTime }: BookingSummaryProps) {
  const start = parseISO(startTime);

  return (
    <Card>
      <CardContent className="space-y-3">
        <h3 className="font-semibold text-gray-900">Booking Summary</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Service</span>
            <span className="font-medium text-gray-900">{service.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Duration</span>
            <span className="font-medium text-gray-900">{service.duration_min} minutes</span>
          </div>
          {barber && (
            <div className="flex justify-between">
              <span className="text-gray-500">Barber</span>
              <span className="font-medium text-gray-900">{barber.display_name}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">Date</span>
            <span className="font-medium text-gray-900">{format(start, "EEEE, MMMM d, yyyy")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Time</span>
            <span className="font-medium text-gray-900">{format(start, "h:mm a")}</span>
          </div>
          <div className="flex justify-between border-t pt-2">
            <span className="font-medium text-gray-900">Price</span>
            <span className="text-lg font-bold text-gray-900">
              {service.currency} {service.price}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
