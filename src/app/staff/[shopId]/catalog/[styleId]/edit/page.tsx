"use client";

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApi } from "@/lib/hooks/use-api";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { HairLength, HairType, MaintenanceLevel, FaceShape, FaceFit } from "@/lib/api/types";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  category_id: z.string().min(1),
  length: z.nativeEnum(HairLength),
  maintenance: z.nativeEnum(MaintenanceLevel),
  typical_minutes: z.coerce.number().min(1),
  is_active: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export default function EditStylePage() {
  const params = useParams();
  const router = useRouter();
  const shopId = params.shopId as string;
  const styleId = params.styleId as string;

  const { data: categories } = useApi(() => shopAdminApi.getCategories(shopId), [shopId]);
  const { data: style, isLoading } = useApi(
    () => shopAdminApi.getHairstyles(shopId, {}).then((r) => r.results.find((s) => s.id === styleId)),
    [shopId, styleId],
  );

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    values: style ? {
      name: style.name,
      description: style.description,
      category_id: style.category_id,
      length: style.length,
      maintenance: style.maintenance,
      typical_minutes: style.typical_minutes,
      is_active: style.is_active,
    } : undefined,
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await shopAdminApi.updateHairstyle(shopId, styleId, data);
      toast.success("Style updated");
      router.push(`/staff/${shopId}/catalog`);
    } catch {
      toast.error("Failed to update style");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  return (
    <div>
      <PageHeader title="Edit Style" />
      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="Style Name" error={errors.name?.message} {...register("name")} />
            <Textarea label="Description" error={errors.description?.message} {...register("description")} rows={3} />
            <Select
              label="Category"
              options={(categories || []).map((c) => ({ value: c.id, label: c.name }))}
              error={errors.category_id?.message}
              {...register("category_id")}
            />
            <div className="grid grid-cols-3 gap-4">
              <Select label="Length" options={Object.values(HairLength).map((v) => ({ value: v, label: v }))} {...register("length")} />
              <Select label="Maintenance" options={Object.values(MaintenanceLevel).map((v) => ({ value: v, label: v }))} {...register("maintenance")} />
              <Input label="Duration (min)" type="number" {...register("typical_minutes")} />
            </div>
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register("is_active")} className="rounded border-gray-300 text-primary-600" />
              <span className="text-sm font-medium text-gray-700">Active (visible in catalog)</span>
            </label>
            <div className="flex gap-3">
              <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>Save Changes</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
