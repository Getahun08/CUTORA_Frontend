"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore, homePathFor } from "@/lib/stores/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ApiResponseError } from "@/lib/api/client";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormValues) => {
    setError(null);
    try {
      const user = await login(data.email, data.password);
      // Honour ?next= when present, otherwise go to the dashboard that matches
      // this user's role rather than dropping them on the marketing page.
      router.push(searchParams.get("next") || homePathFor(user));
      router.refresh();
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
          <h1 className="text-h3 font-semibold text-ivory">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted">Sign in to your CUTORA account</p>
        </div>

        {error && (
          <div className="mb-5 rounded-control bg-red-100 px-3.5 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-300/40">{error}</div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <div className="flex items-center justify-between">
            <Link href="/auth/forgot-password" className="text-sm text-gold transition-colors hover:text-gold-light">
              Forgot password?
            </Link>
          </div>
          <Button type="submit" loading={isSubmitting} className="w-full">
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/auth/signup" className="font-medium text-gold transition-colors hover:text-gold-light">
            Sign up
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

/* useSearchParams() opts the subtree into client-side rendering, so Next
   requires an explicit Suspense boundary for the static shell. */
export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>}>
      <LoginPageContent />
    </Suspense>
  );
}
