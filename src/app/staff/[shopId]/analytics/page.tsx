"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/features/dashboard/stat-card";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import {
  UsersIcon,
  CalendarDaysIcon,
  ScissorsIcon,
  CheckCircleIcon,
  CurrencyDollarIcon,
} from "@heroicons/react/24/outline";

function SimpleBarChart({ data }: { data: { labels: string[]; values: number[] } }) {
  const max = Math.max(...data.values, 1);
  return (
    <div className="flex items-end gap-1" style={{ height: 120 }}>
      {data.values.map((val, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1">
          <div
            className="w-full rounded-t bg-primary-500 transition-all"
            style={{ height: `${(val / max) * 100}%`, minHeight: val > 0 ? 4 : 0 }}
          />
          <span className="text-[10px] text-gray-500 truncate max-w-full">{data.labels[i]}</span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const params = useParams();
  const shopId = params.shopId as string;

  const { data: customers } = useApi(() => shopAdminApi.getAnalytics(shopId, "customers"), [shopId]);
  const { data: appointments } = useApi(() => shopAdminApi.getAnalytics(shopId, "appointments"), [shopId]);
  const { data: styles } = useApi(() => shopAdminApi.getAnalytics(shopId, "styles"), [shopId]);
  const { data: completion } = useApi(() => shopAdminApi.getAnalytics(shopId, "completion"), [shopId]);
  const { data: revenue } = useApi(() => shopAdminApi.getAnalytics(shopId, "revenue"), [shopId]);

  const isLoading = !customers && !appointments;

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Analytics" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Customers" value={customers?.values.reduce((a, b) => a + b, 0) ?? 0} icon={<UsersIcon className="h-6 w-6" />} />
        <StatCard title="Appointments" value={appointments?.values.reduce((a, b) => a + b, 0) ?? 0} icon={<CalendarDaysIcon className="h-6 w-6" />} />
        <StatCard title="Popular Styles" value={styles?.labels[0] ?? "N/A"} icon={<ScissorsIcon className="h-6 w-6" />} />
        <StatCard title="Completion Rate" value={completion ? `${completion.values[0] ?? 0}%` : "N/A"} icon={<CheckCircleIcon className="h-6 w-6" />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {customers && (
          <Card>
            <CardHeader><h3 className="font-semibold">Customer Growth</h3></CardHeader>
            <CardContent><SimpleBarChart data={customers} /></CardContent>
          </Card>
        )}
        {appointments && (
          <Card>
            <CardHeader><h3 className="font-semibold">Appointments</h3></CardHeader>
            <CardContent><SimpleBarChart data={appointments} /></CardContent>
          </Card>
        )}
        {styles && (
          <Card>
            <CardHeader><h3 className="font-semibold">Popular Styles</h3></CardHeader>
            <CardContent><SimpleBarChart data={styles} /></CardContent>
          </Card>
        )}
        {revenue && (
          <Card>
            <CardHeader><h3 className="font-semibold">Revenue</h3></CardHeader>
            <CardContent><SimpleBarChart data={revenue} /></CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
