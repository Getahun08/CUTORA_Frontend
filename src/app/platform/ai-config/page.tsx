"use client";

import { useState } from "react";
import { useApi } from "@/lib/hooks/use-api";
import { platformApi } from "@/lib/api/endpoints";
import type { AIConfig } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

export default function PlatformAIConfigPage() {
  const { data, isLoading, refetch } = useApi(() => platformApi.getAIConfig(), []);
  const config = data ?? undefined;

  const [formData, setFormData] = useState<Partial<AIConfig>>({});

  // Form value for a field: the pending edit, else the server value, else blank.
  const valueOf = (key: keyof AIConfig): string | number =>
    formData[key] ?? config?.[key] ?? "";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await platformApi.updateAIConfig(formData);
      toast.success("AI configuration updated");
      setFormData({});
      refetch();
    } catch {
      toast.error("Failed to update configuration");
    }
  }

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">AI Configuration</h1>
      <p className="mt-1 text-sm text-gray-500">
        Face-analysis provider and data-retention policy.
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Face Analysis</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Active Provider"
              value={valueOf("active_provider")}
              helperText="Face-analysis provider currently serving requests."
              onChange={(e) =>
                setFormData((p) => ({ ...p, active_provider: e.target.value }))
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Privacy &amp; Retention</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Face Photo Retention (days)"
              type="number"
              min="1"
              max="90"
              value={valueOf("face_photo_max_days")}
              helperText="How long captured face photos are kept before deletion. Max 90."
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  face_photo_max_days: Number(e.target.value),
                }))
              }
            />
            <Input
              label="Measurement Retention (days)"
              type="number"
              min="30"
              value={valueOf("measurement_retention_days")}
              helperText="How long derived face measurements are kept. Minimum 30."
              onChange={(e) =>
                setFormData((p) => ({
                  ...p,
                  measurement_retention_days: Number(e.target.value),
                }))
              }
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" disabled={Object.keys(formData).length === 0}>
            Save Configuration
          </Button>
        </div>
      </form>
    </div>
  );
}
