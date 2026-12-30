"use client";

import { useApi } from "@/lib/hooks/use-api";
import { meApi } from "@/lib/api/endpoints";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { BellIcon } from "@heroicons/react/24/outline";
import { format, parseISO } from "date-fns";
import clsx from "clsx";
import { toast } from "sonner";

export default function NotificationsPage() {
  const { data, isLoading, refetch } = useApi(() => meApi.getNotifications(), []);

  const markAllRead = async () => {
    if (!data) return;
    const unreadIds = data.results.filter((n) => !n.read_at).map((n) => n.id);
    if (unreadIds.length === 0) return;
    try {
      await meApi.markNotificationsRead(unreadIds);
      toast.success("Marked all as read");
      refetch();
    } catch {
      toast.error("Failed to mark as read");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  const unreadCount = data?.results.filter((n) => !n.read_at).length || 0;

  return (
    <div>
      <div className="flex items-center justify-between">
        <PageHeader title="Notifications" />
        {unreadCount > 0 && (
          <Button size="sm" variant="outline" onClick={markAllRead}>
            Mark all read ({unreadCount})
          </Button>
        )}
      </div>

      {data?.results.length === 0 ? (
        <EmptyState
          icon={<BellIcon className="h-12 w-12" />}
          title="No notifications"
          description="You're all caught up."
        />
      ) : (
        <div className="mt-6 divide-y rounded-xl border bg-surface">
          {data?.results.map((notification) => (
            <div
              key={notification.id}
              className={clsx(
                "px-4 py-3",
                !notification.read_at && "bg-primary-50/50",
              )}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-900">{notification.type.replace(/_/g, " ")}</p>
                  <p className="mt-0.5 text-sm text-gray-600">
                    {JSON.stringify(notification.payload).slice(0, 100)}
                  </p>
                </div>
                <span className="text-xs text-gray-400">
                  {format(parseISO(notification.created_at), "MMM d, h:mm a")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
