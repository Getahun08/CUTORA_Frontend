"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authApi, meApi } from "@/lib/api/endpoints";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiResponseError } from "@/lib/api/client";
import { useAuthStore, homePathFor } from "@/lib/stores/auth";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(10, "Password must be at least 10 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const setUser = useAuthStore((s) => s.setUser);

  async function checkSessionAndGetUser() {
    const user = await meApi.getProfile();
    setUser(user);
    return user;
  }

  const onSubmit = async (data: FormValues) => {
    setError(null);
    try {
      const res = await authApi.signup(data);
      if (res.meta?.is_authenticated) {
        // Verification is optional in this environment: allauth signed the
        // user straight in, so take them to their dashboard.
        const user = await checkSessionAndGetUser();
        router.push(homePathFor(user));
        router.refresh();
      } else {
        // Verification is mandatory: the account exists but is gated.
        router.push("/auth/verify-email");
      }
    } catch (err) {
      if (err instanceof ApiResponseError) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <Card>
      <CardContent className="p-8">
        <div className="mb-6">
          <h1 className="text-h3 font-semibold text-ivory">Create your account</h1>
          <p className="mt-1.5 text-sm text-muted">Join CUTORA to find your perfect style</p>
        </div>

        {error && (
          <div className="mb-5 rounded-control bg-red-100 px-3.5 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-300/40">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input label="Full Name" autoComplete="name" error={errors.name?.message} {...register("name")} />
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <Input label="Password" type="password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
          <p className="text-xs text-gray-500">Must be at least 10 characters</p>
          <Button type="submit" loading={isSubmitting} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-medium text-gold transition-colors hover:text-gold-light">
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
