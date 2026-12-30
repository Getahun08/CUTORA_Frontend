"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { staffApi } from "@/lib/api/endpoints";
import { StatCard } from "@/features/dashboard/stat-card";
import { OrderQueue } from "@/features/dashboard/order-queue";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import {
  ClockIcon,
  CheckCircleIcon,
  ShoppingBagIcon,
  XCircleIcon,
  PlayIcon,
} from "@heroicons/react/24/outline";

export default function StaffDashboardPage() {
  const params = useParams();
  const shopId = params.shopId as string;

  const { data: stats, isLoading } = useApi(() => staffApi.getDashboard(shopId), [shopId]);
  const { data: orders, refetch: refetchOrders } = useApi(
    () => staffApi.getOrders(shopId, { status: "PENDING,ACCEPTED,IN_PROGRESS", page_size: "10" }),
    [shopId],
  );

  const handleAction = async (action: (shopId: string, orderId: string) => Promise<unknown>, orderId: string) => {
    try {
      await action(shopId, orderId);
      toast.success("Order updated");
      refetchOrders();
    } catch {
      toast.error("Failed to update order");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Dashboard" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Pending" value={stats?.pending ?? 0} icon={<ClockIcon className="h-6 w-6" />} />
        <StatCard title="Accepted" value={stats?.accepted ?? 0} icon={<ShoppingBagIcon className="h-6 w-6" />} />
        <StatCard title="In Progress" value={stats?.in_progress ?? 0} icon={<PlayIcon className="h-6 w-6" />} />
        <StatCard title="Completed" value={stats?.completed ?? 0} icon={<CheckCircleIcon className="h-6 w-6" />} />
        <StatCard title="Cancelled" value={stats?.cancelled ?? 0} icon={<XCircleIcon className="h-6 w-6" />} />
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Active Orders</h2>
        <OrderQueue
          orders={orders?.results || []}
          onAccept={(id) => handleAction(staffApi.acceptOrder, id)}
          onReject={(id) => handleAction(staffApi.rejectOrder.bind(null, shopId, id, "Rejected by staff") as unknown as typeof staffApi.acceptOrder, id)}
          onStart={(id) => handleAction(staffApi.startOrder, id)}
          onComplete={(id) => handleAction(staffApi.completeOrder, id)}
        />
      </div>
    </div>
  );
}
