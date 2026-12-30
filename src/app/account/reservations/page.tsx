"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { bookingsApi } from "@/lib/api/endpoints";
import { ReservationStatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/features/orders/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { PageHeader } from "@/components/ui/page-header";
import { CalendarIcon } from "@heroicons/react/24/outline";
import { ReservationStatus } from "@/lib/api/types";
import { format, parseISO } from "date-fns";
import { toast } from "sonner";

export default function ReservationsPage() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const { data, isLoading, refetch } = useApi(
    () => bookingsApi.getMyReservations(cursor ? { cursor } : undefined),
    [cursor],
  );

  const handleCancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    try {
      await bookingsApi.cancel(cancelId);
      toast.success("Reservation cancelled");
      setCancelId(null);
      refetch();
    } catch {
      toast.error("Cannot cancel this reservation. It may be past the cutoff.");
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="My Reservations" />

      {data?.results.length === 0 ? (
        <EmptyState
          icon={<CalendarIcon className="h-12 w-12" />}
          title="No reservations"
          description="Book an appointment to see it here."
        />
      ) : (
        <div className="mt-6 space-y-4">
          {data?.results.map((res) => (
            <Card key={res.id}>
              <CardContent className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-gray-900">{res.service_name}</h3>
                    <ReservationStatusBadge status={res.status} />
                  </div>
                  <p className="text-sm text-gray-600">
                    {format(parseISO(res.start_time), "EEEE, MMM d, yyyy 'at' h:mm a")}
                  </p>
                  <p className="text-sm text-gray-500">with {res.barber_name}</p>
                  <p className="text-sm font-medium text-gray-900">
                    {res.currency_snapshot} {res.price_snapshot}
                  </p>
                </div>
                {(res.status === ReservationStatus.CONFIRMED || res.status === ReservationStatus.REQUESTED) && (
                  <Button size="sm" variant="outline" onClick={() => setCancelId(res.id)}>
                    Cancel
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
          {data && (
            <Pagination
              hasNext={!!data.next_cursor}
              hasPrevious={!!data.previous_cursor}
              onNext={() => setCursor(data.next_cursor)}
              onPrevious={() => setCursor(data.previous_cursor)}
              count={data.count}
            />
          )}
        </div>
      )}

      <ConfirmDialog
        open={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={handleCancel}
        title="Cancel Reservation"
        message="Are you sure you want to cancel this reservation?"
        confirmLabel="Cancel Reservation"
        loading={cancelling}
        destructive
      />
    </div>
  );
}
