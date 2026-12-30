"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { staffApi } from "@/lib/api/endpoints";
import { ScheduleView } from "@/features/dashboard/schedule-view";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { format } from "date-fns";

export default function SchedulePage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const today = format(new Date(), "yyyy-MM-dd");

  const { data, isLoading } = useApi(
    () => staffApi.getSchedule(shopId, { date: today }),
    [shopId, today],
  );

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="Today&apos;s Schedule" />
      <p className="mt-1 text-gray-600">{format(new Date(), "EEEE, MMMM d, yyyy")}</p>
      <div className="mt-6">
        <ScheduleView reservations={data?.results ?? []} />
      </div>
    </div>
  );
}
