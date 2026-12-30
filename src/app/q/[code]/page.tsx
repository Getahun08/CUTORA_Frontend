"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { publicApi } from "@/lib/api/endpoints";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";

export default function QRRedirectPage() {
  const params = useParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const code = params.code as string;
    publicApi
      .resolveQR(code)
      .then(({ shop_slug }) => router.replace(`/s/${shop_slug}`))
      .catch(() => setError("This QR code is no longer active."));
  }, [params.code, router]);

  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <PageHeader title="QR Code Not Active" />
        <p className="mt-2 text-gray-600">{error}</p>
        <p className="mt-4 text-sm text-gray-500">Please ask the shop for a new QR code.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner className="h-8 w-8 text-primary-600" />
    </div>
  );
}
