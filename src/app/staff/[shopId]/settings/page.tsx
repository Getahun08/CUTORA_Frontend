"use client";

import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { shopAdminApi } from "@/lib/api/endpoints";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import { ShopLogoEditor } from "@/features/dashboard/shop-logo-editor";

const schema = z.object({
  name: z.string().min(2),
  address: z.string().min(2),
  description: z.string().optional(),
  timezone: z.string().min(1),
  cancellation_cutoff_hours: z.coerce.number().min(0),
  booking_buffer_min: z.coerce.number().min(0),
});

type FormValues = z.infer<typeof schema>;

export default function ShopSettingsPage() {
  const params = useParams();
  const shopId = params.shopId as string;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    try {
      await shopAdminApi.updateShop(shopId, data);
      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Shop"
        title="Shop Settings"
        description="Your shop's details and branding."
      />

      <Card className="mb-6">
        <CardHeader>
          <h2 className="text-sm font-semibold text-ivory">Branding</h2>
        </CardHeader>
        <CardContent>
          <ShopLogoEditor shopId={shopId} shopName="your shop" />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader><h2 className="font-semibold">General</h2></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Shop Name" error={errors.name?.message} {...register("name")} />
            <Input label="Address" error={errors.address?.message} {...register("address")} />
            <Textarea label="Description" {...register("description")} />
            <Input label="Timezone" placeholder="Africa/Addis_Ababa" error={errors.timezone?.message} {...register("timezone")} />
            <Input label="Cancellation Cutoff (hours)" type="number" {...register("cancellation_cutoff_hours")} />
            <Input label="Booking Buffer (minutes)" type="number" {...register("booking_buffer_min")} />
            <Button type="submit" loading={isSubmitting}>Save Settings</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
