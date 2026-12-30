"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { useAuth } from "@/lib/hooks/use-auth";
import { staffApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import { useState } from "react";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AvailabilityPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const { user } = useAuth();
  const barberId = user?.id || "";
  const [saving, setSaving] = useState(false);

  const { data: availability, isLoading } = useApi(
    () => staffApi.getBarberAvailability(shopId, barberId),
    [shopId, barberId],
  );

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    try {
      const form = new FormData(e.currentTarget);
      const slots = WEEKDAYS.map((_, i) => ({
        id: "",
        shop_id: shopId,
        barber_id: barberId,
        weekday: i,
        starts_at: (form.get(`start_${i}`) as string) || "09:00",
        ends_at: (form.get(`end_${i}`) as string) || "17:00",
      })).filter((_, i) => form.get(`enabled_${i}`) === "on");

      await staffApi.updateBarberAvailability(shopId, barberId, slots);
      toast.success("Availability updated");
    } catch {
      toast.error("Failed to update availability");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="My Availability" />
      <p className="mt-1 text-gray-600">Set your working hours for each day of the week.</p>

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            {WEEKDAYS.map((day, i) => {
              const existing = availability?.find((a) => a.weekday === i);
              return (
                <div key={day} className="flex items-center gap-4 border-b pb-3 last:border-0">
                  <label className="flex w-28 items-center gap-2">
                    <input
                      type="checkbox"
                      name={`enabled_${i}`}
                      defaultChecked={!!existing}
                      className="rounded border-gray-300 text-primary-600"
                    />
                    <span className="text-sm font-medium text-gray-700">{day}</span>
                  </label>
                  <Input
                    type="time"
                    name={`start_${i}`}
                    defaultValue={existing?.starts_at || "09:00"}
                    className="w-32"
                  />
                  <span className="text-gray-400">to</span>
                  <Input
                    type="time"
                    name={`end_${i}`}
                    defaultValue={existing?.ends_at || "17:00"}
                    className="w-32"
                  />
                </div>
              );
            })}
            <Button type="submit" loading={saving}>Save Availability</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
