"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { authApi } from "@/lib/api/endpoints";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { EnvelopeIcon, CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";

function VerifyEmailPageContent() {
  const searchParams = useSearchParams();
  const key = searchParams.get("key");
  const [status, setStatus] = useState<"pending" | "verifying" | "success" | "error">(
    key ? "verifying" : "pending",
  );

  useEffect(() => {
    if (key) {
      authApi
        .verifyEmail(key)
        .then(() => setStatus("success"))
        .catch(() => setStatus("error"));
    }
  }, [key]);

  return (
    <Card>
      <CardContent className="p-8 text-center">
        {status === "pending" && (
          <>
            <EnvelopeIcon className="mx-auto h-12 w-12 text-primary-500" />
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Check your email</h1>
            <p className="mt-2 text-gray-600">
              We&apos;ve sent you a verification link. Click the link in the email to verify your account.
            </p>
          </>
        )}
        {status === "verifying" && (
          <>
            <Spinner className="mx-auto h-8 w-8 text-primary-600" />
            <p className="mt-4 text-gray-600">Verifying your email...</p>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircleIcon className="mx-auto h-12 w-12 text-success" />
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Email verified!</h1>
            <p className="mt-2 text-gray-600">Your account is now active. You can sign in.</p>
            <a href="/auth/login" className="mt-4 inline-block text-sm font-medium text-primary-600 hover:text-primary-500">
              Go to Sign In
            </a>
          </>
        )}
        {status === "error" && (
          <>
            <XCircleIcon className="mx-auto h-12 w-12 text-danger" />
            <h1 className="mt-4 text-2xl font-bold text-gray-900">Verification failed</h1>
            <p className="mt-2 text-gray-600">The link may have expired. Try signing up again.</p>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/* useSearchParams() opts the subtree into client-side rendering, so Next
   requires an explicit Suspense boundary for the static shell. */
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>}>
      <VerifyEmailPageContent />
    </Suspense>
  );
}
