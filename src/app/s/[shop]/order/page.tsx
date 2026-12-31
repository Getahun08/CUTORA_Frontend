"use client";

import { Suspense, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi, ordersApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { toast } from "sonner";
import clsx from "clsx";
import { SmartImage } from "@/components/ui/smart-image";

function OrderPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const shopSlug = params.shop as string;
  const styleId = searchParams.get("style")!;
  const source = searchParams.get("source") || "CATALOG";
  const recId = searchParams.get("rec") || undefined;

  const [selectedBarber, setSelectedBarber] = useState<string | null>(null);
  const [instructions, setInstructions] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: style, isLoading: styleLoading } = useApi(
    () => publicApi.getHairstyle(shopSlug, styleId),
    [shopSlug, styleId],
  );
  const { data: barbers } = useApi(() => publicApi.getBarbers(shopSlug), [shopSlug]);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await ordersApi.create({
        shop: shopSlug,
        hairstyle_id: styleId,
        barber_id: selectedBarber || undefined,
        source,
        ai_recommendation_id: recId,
        instructions: instructions || undefined,
      });
      toast.success("Order confirmed! Your barber will be notified.");
      router.push("/account/orders");
    } catch {
      toast.error("Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (styleLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-6 w-6 text-primary-600" /></div>;
  }

  if (!style) {
    return <div className="py-12 text-center text-gray-500">Style not found</div>;
  }

  const primaryImage = style.primary_image || style.images[0];

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Confirm Your Style" />

      <Card className="mt-6">
        <CardContent className="flex gap-4">
          <div className="h-28 w-28 shrink-0 overflow-hidden rounded-lg bg-gray-100">
            {primaryImage ? (
              <SmartImage src={primaryImage?.url} alt={`${style.name} hairstyle`} purpose="thumbnail" className="size-full rounded-none" />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-400">No img</div>
            )}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{style.name}</h2>
            <p className="mt-1 text-sm text-gray-500">{style.category.name}</p>
            <p className="mt-1 text-sm text-gray-500">{style.typical_minutes} min • {style.maintenance} maintenance</p>
          </div>
        </CardContent>
      </Card>

      <div className="mt-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">Choose a barber (optional)</h3>
          <div className="mt-2 space-y-2">
            <button
              onClick={() => setSelectedBarber(null)}
              className={clsx(
                "flex w-full items-center gap-3 rounded-card border p-3 text-left transition-colors",
                !selectedBarber ? "border-primary-500 bg-primary-50" : "border-gray-200 hover:border-gray-300",
              )}
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-sm text-gray-500">?</div>
              <span className="text-sm font-medium text-gray-700">Any available barber</span>
            </button>
            {barbers?.results.map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBarber(b.id)}
                className={clsx(
                  "flex w-full items-center gap-3 rounded-card border p-3 text-left transition-colors",
                  selectedBarber === b.id ? "border-gold bg-primary-50" : "border-line hover:border-line-strong",
                )}
              >
                <Avatar name={b.profile?.display_name ?? "Barber"} size="sm" />
                <span className="text-sm font-medium text-gray-700">{(b.profile?.display_name ?? "Barber")}</span>
              </button>
            ))}
          </div>
        </div>

        <Textarea
          label="Instructions for your barber"
          placeholder="Any special requests, details, or preferences..."
          value={instructions}
          onChange={(e) => setInstructions(e.target.value.slice(0, 1000))}
          rows={4}
          helperText={`${instructions.length}/1000`}
        />

        <Button size="lg" className="w-full" onClick={handleSubmit} loading={submitting}>
          Confirm Order
        </Button>
      </div>
    </div>
  );
}

/* useSearchParams() opts the subtree into client-side rendering, so Next
   requires an explicit Suspense boundary for the static shell. */
export default function OrderPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-line border-t-gold" />
    </div>}>
      <OrderPageContent />
    </Suspense>
  );
}
