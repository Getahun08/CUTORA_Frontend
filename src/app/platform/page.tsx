"use client";

import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import { StatCard } from "@/features/dashboard/stat-card";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import {
  BuildingStorefrontIcon,
  UsersIcon,
  ShoppingBagIcon,
  CalendarDaysIcon,
} from "@heroicons/react/24/outline";

export default function PlatformDashboardPage() {
  const { data: metrics, isLoading } = useApi(() => platformApi.getMetrics(), []);

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="Platform Dashboard" />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Shops" value={metrics?.total_shops ?? 0} icon={<BuildingStorefrontIcon className="h-6 w-6" />} />
        <StatCard title="Active Shops" value={metrics?.active_shops ?? 0} icon={<BuildingStorefrontIcon className="h-6 w-6" />} />
        <StatCard title="Total Users" value={metrics?.total_users ?? 0} icon={<UsersIcon className="h-6 w-6" />} />
        <StatCard title="Total Orders" value={metrics?.total_orders ?? 0} icon={<ShoppingBagIcon className="h-6 w-6" />} />
        <StatCard title="Reservations" value={metrics?.total_reservations ?? 0} icon={<CalendarDaysIcon className="h-6 w-6" />} />
      </div>
    </div>
  );
}
