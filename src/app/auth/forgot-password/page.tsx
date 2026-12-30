"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { authApi } from "@/lib/api/endpoints";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const schema = z.object({ email: z.string().email("Enter a valid email") });

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<{ email: string }>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: { email: string }) => {
    await authApi.requestPasswordReset(data.email).catch(() => {});
    setSent(true);
  };

  return (
    <Card>
      <CardContent className="p-8">
        {sent ? (
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900">Check your email</h1>
            <p className="mt-2 text-gray-600">
              If an account exists with that email, we&apos;ve sent a password reset link.
            </p>
            <Link href="/auth/login" className="mt-4 inline-block text-sm font-medium text-primary-600">
              Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-gray-900">Reset your password</h1>
            <p className="mt-1 text-sm text-gray-600">Enter your email and we&apos;ll send a reset link</p>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
              <Button type="submit" loading={isSubmitting} className="w-full">
                Send Reset Link
              </Button>
            </form>
            <p className="mt-4 text-center text-sm">
              <Link href="/auth/login" className="text-primary-600 hover:text-primary-500">
                Back to sign in
              </Link>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
