"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { staffApi } from "@/lib/api/endpoints";
import { OrderQueue } from "@/features/dashboard/order-queue";
import { Spinner } from "@/components/ui/spinner";
import { Pagination } from "@/components/ui/pagination";
import { Tabs } from "@/components/ui/tabs";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";

const statusFilters = [
  { label: "Active", value: "PENDING,ACCEPTED,IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED,REJECTED" },
];

export default function StaffOrdersPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [statusFilter, setStatusFilter] = useState(statusFilters[0].value);
  const [cursor, setCursor] = useState<string | null>(null);

  const { data, isLoading, refetch } = useApi(
    () => staffApi.getOrders(shopId, { status: statusFilter, ...(cursor ? { cursor } : {}) }),
    [shopId, statusFilter, cursor],
  );

  const handleAction = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      toast.success("Order updated");
      refetch();
    } catch {
      toast.error("Failed to update order");
    }
  };

  return (
    <div>
      <PageHeader title="Orders" />

      <Tabs
        className="mt-4"
        items={statusFilters.map((f) => ({
          label: f.label,
          content: null,
        }))}
      />

      <div className="mt-2 flex gap-2">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => { setStatusFilter(f.value); setCursor(null); }}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              statusFilter === f.value ? "bg-primary-100 text-primary-700" : "text-gray-500 hover:bg-gray-100"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {isLoading ? (
          <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>
        ) : (
          <>
            <OrderQueue
              orders={data?.results || []}
              onAccept={(id) => handleAction(() => staffApi.acceptOrder(shopId, id))}
              onReject={(id) => handleAction(() => staffApi.rejectOrder(shopId, id, "Rejected"))}
              onStart={(id) => handleAction(() => staffApi.startOrder(shopId, id))}
              onComplete={(id) => handleAction(() => staffApi.completeOrder(shopId, id))}
            />
            {data && (
              <Pagination
                hasNext={!!data.next_cursor}
                hasPrevious={!!data.previous_cursor}
                onNext={() => setCursor(data.next_cursor)}
                onPrevious={() => setCursor(data.previous_cursor)}
                count={data.count}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
