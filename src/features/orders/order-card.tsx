"use client";

import type { StyleOrder } from "@/lib/api/types";
import { OrderStatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { SmartImage } from "@/components/ui/smart-image";

interface OrderCardProps {
  order: StyleOrder;
  actions?: React.ReactNode;
}

export function OrderCard({ order, actions }: OrderCardProps) {
  return (
    <Card>
      <CardContent className="flex gap-4">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
          {order.style_snapshot.image_url ? (
            <SmartImage src={order.style_snapshot.image_url} alt={order.style_snapshot.name} purpose="thumbnail" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-gray-400">No img</div>
          )}
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium text-gray-900">{order.style_snapshot.name}</h3>
              <p className="text-sm text-gray-500">
                {format(parseISO(order.created_at), "MMM d, yyyy 'at' h:mm a")}
              </p>
            </div>
            <OrderStatusBadge status={order.status} />
          </div>
          {order.barber && (
            <p className="mt-1 text-sm text-gray-600">Barber: {order.barber.display_name}</p>
          )}
          {order.instructions && (
            <p className="mt-1 text-sm text-gray-500 line-clamp-2">{order.instructions}</p>
          )}
          {order.rejection_reason && (
            <p className="mt-1 text-sm text-red-600">Reason: {order.rejection_reason}</p>
          )}
          {actions && <div className="mt-3 flex gap-2">{actions}</div>}
        </div>
      </CardContent>
    </Card>
  );
}
