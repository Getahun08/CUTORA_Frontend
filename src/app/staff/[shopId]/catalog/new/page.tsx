"use client";

import { useState } from "react";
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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ImageUpload } from "@/components/ui/image-upload";
import { PageHeader } from "@/components/ui/page-header";
import { HairLength, HairType, MaintenanceLevel } from "@/lib/api/types";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  category_id: z.string().min(1, "Required"),
  length: z.string().min(1, "Required"),
  maintenance: z.string().min(1, "Required"),
  typical_minutes: z.coerce.number().min(1),
  hair_types: z.array(z.string()).min(1, "Select at least one"),
});

type FormValues = z.infer<typeof schema>;

export default function NewStylePage() {
  const params = useParams();
  const router = useRouter();
  const shopId = params.shopId as string;
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);

  const { data: categories } = useApi(() => shopAdminApi.getCategories(shopId), [shopId]);

  const { register, handleSubmit, formState: { errors, isSubmitting }, setValue, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { hair_types: [] },
  });

  const selectedHairTypes = watch("hair_types");

  const toggleHairType = (type: string) => {
    const current = selectedHairTypes || [];
    setValue(
      "hair_types",
      current.includes(type) ? current.filter((t) => t !== type) : [...current, type],
    );
  };

  const handleImages = (files: File[]) => {
    setImages((prev) => [...prev, ...files]);
    setPreviews((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const onSubmit = async (data: FormValues) => {
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => {
        if (Array.isArray(val)) {
          val.forEach((v) => formData.append(key, v));
        } else {
          formData.append(key, String(val));
        }
      });
      images.forEach((img) => formData.append("images", img));

      await shopAdminApi.createHairstyle(shopId, formData);
      toast.success("Style created");
      router.push(`/staff/${shopId}/catalog`);
    } catch {
      toast.error("Failed to create style");
    }
  };

  return (
    <div>
      <PageHeader title="Add New Style" />

      <Card className="mt-6">
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input label="Style Name" error={errors.name?.message} {...register("name")} />
            <Textarea label="Description" error={errors.description?.message} {...register("description")} rows={3} />

            <Select
              label="Category"
              options={(categories || []).map((c) => ({ value: c.id, label: c.name }))}
              placeholder="Select category"
              error={errors.category_id?.message}
              {...register("category_id")}
            />

            <div className="grid grid-cols-3 gap-4">
              <Select
                label="Length"
                options={Object.values(HairLength).map((v) => ({ value: v, label: v }))}
                placeholder="Select"
                error={errors.length?.message}
                {...register("length")}
              />
              <Select
                label="Maintenance"
                options={Object.values(MaintenanceLevel).map((v) => ({ value: v, label: v }))}
                placeholder="Select"
                error={errors.maintenance?.message}
                {...register("maintenance")}
              />
              <Input label="Duration (min)" type="number" error={errors.typical_minutes?.message} {...register("typical_minutes")} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Compatible Hair Types</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {Object.values(HairType).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => toggleHairType(type)}
                    className={`rounded-full border px-3 py-1 text-sm ${
                      selectedHairTypes?.includes(type)
                        ? "border-primary-500 bg-primary-50 text-primary-700"
                        : "border-gray-300 text-gray-600 hover:border-gray-400"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              {errors.hair_types && <p className="mt-1 text-sm text-red-600">{errors.hair_types.message}</p>}
            </div>

            <ImageUpload
              onFilesSelected={handleImages}
              maxFiles={5}
              previews={previews}
              onRemove={(i) => {
                setImages((prev) => prev.filter((_, idx) => idx !== i));
                setPreviews((prev) => prev.filter((_, idx) => idx !== i));
              }}
            />

            <div className="flex gap-3">
              <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" loading={isSubmitting}>Create Style</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
