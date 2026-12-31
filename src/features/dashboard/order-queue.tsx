"use client";

import type { StyleOrder } from "@/lib/api/types";
import { OrderStatus } from "@/lib/api/types";
import { OrderStatusBadge } from "@/components/ui/status-badge";
import { Button } from "@/components/ui/button";
import { format, parseISO } from "date-fns";
import { SmartImage } from "@/components/ui/smart-image";

interface OrderQueueProps {
  orders: StyleOrder[];
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
  onStart?: (id: string) => void;
  onComplete?: (id: string) => void;
}

export function OrderQueue({ orders, onAccept, onReject, onStart, onComplete }: OrderQueueProps) {
  return (
    <div className="divide-y rounded-xl border bg-surface">
      {orders.map((order) => (
        <div key={order.id} className="flex gap-4 p-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            {order.style_snapshot.image_url ? (
              <SmartImage src={order.style_snapshot.image_url} alt={order.style_snapshot.name || "Style"} purpose="thumbnail" className="size-full rounded-none" />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-gray-400">No img</div>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-medium text-gray-900">{order.style_snapshot.name}</p>
                <p className="text-xs text-gray-500">
                  {format(parseISO(order.created_at), "h:mm a")}
                </p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>
            {order.instructions && (
              <p className="mt-1 text-sm text-gray-600 line-clamp-1">{order.instructions}</p>
            )}
            <div className="mt-2 flex gap-2">
              {order.status === OrderStatus.PENDING && (
                <>
                  {onAccept && <Button size="sm" onClick={() => onAccept(order.id)}>Accept</Button>}
                  {onReject && <Button size="sm" variant="outline" onClick={() => onReject(order.id)}>Reject</Button>}
                </>
              )}
              {order.status === OrderStatus.ACCEPTED && onStart && (
                <Button size="sm" onClick={() => onStart(order.id)}>Start</Button>
              )}
              {order.status === OrderStatus.IN_PROGRESS && onComplete && (
                <Button size="sm" onClick={() => onComplete(order.id)}>Complete</Button>
              )}
            </div>
          </div>
        </div>
      ))}
      {orders.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-500">No orders in queue</p>
      )}
    </div>
  );
}
