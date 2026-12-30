"use client";

import { useAuth } from "@/lib/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { meApi } from "@/lib/api/endpoints";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import { useAuthStore } from "@/lib/stores/auth";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const { user } = useAuth();
  const setUser = useAuthStore((s) => s.setUser);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name || "", phone: user?.phone || "" },
  });

  const onSubmit = async (data: FormValues) => {
    try {
      const updated = await meApi.updateProfile(data);
      setUser(updated);
      toast.success("Profile updated");
    } catch {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" />

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900">Personal Information</h2>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Email" value={user?.email || ""} disabled />
            <Input label="Full Name" error={errors.name?.message} {...register("name")} />
            <Input label="Phone (optional)" type="tel" {...register("phone")} />
            <Button type="submit" loading={isSubmitting}>Save Changes</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
