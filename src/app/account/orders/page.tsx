"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { ordersApi } from "@/lib/api/endpoints";
import { OrderCard } from "@/features/orders/order-card";
import { ConfirmDialog } from "@/features/orders/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { PageHeader } from "@/components/ui/page-header";
import { ShoppingBagIcon } from "@heroicons/react/24/outline";
import { OrderStatus } from "@/lib/api/types";
import { toast } from "sonner";

export default function OrdersPage() {
  const [cursor, setCursor] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const { data, isLoading, refetch } = useApi(
    () => ordersApi.getMyOrders(cursor ? { cursor } : undefined),
    [cursor],
  );

  const handleCancel = async () => {
    if (!cancelId) return;
    setCancelling(true);
    try {
      await ordersApi.cancel(cancelId);
      toast.success("Order cancelled");
      setCancelId(null);
      refetch();
    } catch {
      toast.error("Failed to cancel order");
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="My Orders" />

      {data?.results.length === 0 ? (
        <EmptyState
          icon={<ShoppingBagIcon className="h-12 w-12" />}
          title="No orders yet"
          description="When you order a style, it will appear here."
        />
      ) : (
        <div className="mt-6 space-y-4">
          {data?.results.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              actions={
                order.status === OrderStatus.PENDING ? (
                  <Button size="sm" variant="outline" onClick={() => setCancelId(order.id)}>
                    Cancel
                  </Button>
                ) : undefined
              }
            />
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
        title="Cancel Order"
        message="Are you sure you want to cancel this order?"
        confirmLabel="Cancel Order"
        loading={cancelling}
        destructive
      />
    </div>
  );
}
