"use client";

import { useParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import { useState } from "react";

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function ShopHoursPage() {
  const params = useParams();
  const shopId = params.shopId as string;
  const [saving, setSaving] = useState(false);

  const { data: hours, isLoading } = useApi(() => shopAdminApi.getHours(shopId), [shopId]);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    const data = WEEKDAYS.map((_, i) => ({
      shop_id: shopId,
      weekday: i,
      opens_at: (form.get(`opens_${i}`) as string) || "09:00",
      closes_at: (form.get(`closes_${i}`) as string) || "17:00",
    })).filter((_, i) => form.get(`open_${i}`) === "on");

    try {
      await shopAdminApi.updateHours(shopId, data);
      toast.success("Hours updated");
    } catch {
      toast.error("Failed to update hours");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="Shop Hours" />

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            {WEEKDAYS.map((day, i) => {
              const existing = hours?.find((h) => h.weekday === i);
              return (
                <div key={day} className="flex items-center gap-4 border-b pb-3 last:border-0">
                  <label className="flex w-28 items-center gap-2">
                    <input type="checkbox" name={`open_${i}`} defaultChecked={!!existing} className="rounded border-gray-300 text-primary-600" />
                    <span className="text-sm font-medium text-gray-700">{day}</span>
                  </label>
                  <Input type="time" name={`opens_${i}`} defaultValue={existing?.opens_at || "09:00"} className="w-32" />
                  <span className="text-gray-400">to</span>
                  <Input type="time" name={`closes_${i}`} defaultValue={existing?.closes_at || "17:00"} className="w-32" />
                </div>
              );
            })}
            <Button type="submit" loading={saving}>Save Hours</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
