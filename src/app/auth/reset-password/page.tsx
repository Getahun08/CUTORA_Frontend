"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authApi } from "@/lib/api/endpoints";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

const schema = z.object({
  password: z.string().min(10, "Password must be at least 10 characters"),
});

function ResetPasswordPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const key = searchParams.get("key") || "";
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ password: string }>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: { password: string }) => {
    setError(null);
    try {
      await authApi.resetPassword({ key, password: data.password });
      toast.success("Password reset successfully");
      router.push("/auth/login");
    } catch {
      setError("Reset link may have expired. Request a new one.");
    }
  };

  return (
    <Card>
      <CardContent className="p-8">
        <h1 className="mb-6 text-h3 font-semibold text-ivory">Set new password</h1>
        {error && <div className="mb-5 rounded-control bg-red-100 px-3.5 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-300/40">{error}</div>}
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="New Password"
            type="password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Button type="submit" loading={isSubmitting} className="w-full">
            Reset Password
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

/* useSearchParams() opts the subtree into client-side rendering, so Next
   requires an explicit Suspense boundary for the static shell. */
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>}>
      <ResetPasswordPageContent />
    </Suspense>
  );
}
