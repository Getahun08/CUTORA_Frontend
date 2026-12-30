"use client";

import { useParams, useRouter } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { aiApi } from "@/lib/api/endpoints";
import { AISessionStatus, ShapeConfidence } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { SparklesIcon, TrashIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { useEffect, useState } from "react";

const confidenceColors: Record<ShapeConfidence, "green" | "blue" | "yellow"> = {
  [ShapeConfidence.CLEAR]: "green",
  [ShapeConfidence.LIKELY]: "blue",
  [ShapeConfidence.UNCERTAIN]: "yellow",
};

export default function AIResultsPage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;
  const sessionId = params.sessionId as string;
  const [polling, setPolling] = useState(true);

  const { data: session, isLoading, refetch } = useApi(
    () => aiApi.getSession(sessionId),
    [sessionId],
  );

  useEffect(() => {
    if (!session || !polling) return;
    if (session.status === AISessionStatus.QUEUED || session.status === AISessionStatus.PROCESSING) {
      const timer = setTimeout(() => refetch(), 3000);
      return () => clearTimeout(timer);
    }
    setPolling(false);
  }, [session, polling, refetch]);

  const handleDelete = async () => {
    try {
      await aiApi.deleteSession(sessionId);
      toast.success("Analysis deleted");
      router.push(`/s/${shopSlug}/ai`);
    } catch {
      toast.error("Failed to delete analysis");
    }
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Spinner className="h-8 w-8 text-primary-600" /></div>;
  }

  if (!session) {
    return <div className="py-12 text-center text-gray-500">Session not found</div>;
  }

  if (session.status === AISessionStatus.QUEUED || session.status === AISessionStatus.PROCESSING) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <Spinner className="mx-auto h-10 w-10 text-primary-600" />
        <h2 className="mt-4 text-xl font-bold text-gray-900">Analyzing your photos...</h2>
        <p className="mt-2 text-gray-600">This usually takes 10-20 seconds.</p>
      </div>
    );
  }

  if (session.status === AISessionStatus.FAILED) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h2 className="text-xl font-bold text-red-700">Analysis Failed</h2>
        <p className="mt-2 text-gray-600">We couldn&apos;t analyze the photos. Please try again with clearer images.</p>
        <Button onClick={() => router.push(`/s/${shopSlug}/ai/capture`)} className="mt-4">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <SparklesIcon className="mx-auto h-10 w-10 text-primary-500" />
        <h1 className="mt-3 text-2xl font-bold text-gray-900">Your Recommendations</h1>
      </div>

      {session.face_shape && (
        <div className="mt-6 rounded-xl bg-primary-50 p-4 text-center">
          <p className="text-sm text-gray-600">Your face shape</p>
          <p className="mt-1 text-2xl font-bold text-primary-700">{session.face_shape}</p>
          {session.shape_confidence && (
            <Badge color={confidenceColors[session.shape_confidence]} className="mt-2">
              {session.shape_confidence} confidence
            </Badge>
          )}
        </div>
      )}

      <div className="mt-8 space-y-6">
        {session.recommendations.map((rec, i) => (
          <Card key={rec.id}>
            <CardContent className="flex gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-700">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="flex gap-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {rec.hairstyle.primary_image ? (
                      <img src={rec.hairstyle.primary_image.url} alt={rec.hairstyle.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">No img</div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{rec.hairstyle.name}</h3>
                    <div className="mt-1 space-y-1">
                      {rec.reasons.map((reason, ri) => (
                        <p key={ri} className="text-sm text-green-700">+ {reason}</p>
                      ))}
                      {rec.considerations.map((con, ci) => (
                        <p key={ci} className="text-sm text-orange-600">Note: {con}</p>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <Button
                    size="sm"
                    onClick={() => router.push(`/s/${shopSlug}/order?style=${rec.hairstyle.id}&source=AI&rec=${rec.id}`)}
                  >
                    Choose This Style
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Button variant="ghost" size="sm" onClick={handleDelete} className="text-red-600 hover:text-red-700">
          <TrashIcon className="h-4 w-4" />
          Delete this analysis
        </Button>
      </div>
    </div>
  );
}
