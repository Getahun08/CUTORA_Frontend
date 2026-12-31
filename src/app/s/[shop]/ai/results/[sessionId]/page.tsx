"use client";

import { useParams, useRouter } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { aiApi } from "@/lib/api/endpoints";
import { AISessionStatus, ShapeConfidence } from "@/lib/api/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { SparklesIcon, TrashIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { SmartImage } from "@/components/ui/smart-image";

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
      <div className="mx-auto max-w-lg py-16">
        <div className="relative isolate overflow-hidden rounded-feature border border-line bg-surface px-6 py-12 text-center">
          <div aria-hidden className="rule-gold absolute inset-x-0 top-0" />
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-48 w-80 -translate-x-1/2 rounded-full bg-gold/[0.08] blur-[80px]"
          />
          <div className="relative">
            {/* A ring that actually turns, rather than a generic spinner. */}
            <div className="relative mx-auto size-16">
              <div className="absolute inset-0 rounded-full border-2 border-line-strong" />
              <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-gold" />
              <SparklesIcon className="absolute inset-0 m-auto size-6 text-gold" />
            </div>

            <h2 className="mt-6 text-h3 font-semibold text-ivory">Analysing your photos</h2>
            <p className="mt-2 text-sm text-muted">
              Measuring face proportions and matching them to this shop&apos;s catalogue.
            </p>

            {/* Named stages, so the wait is legible instead of opaque. */}
            <ol className="mx-auto mt-8 max-w-xs space-y-3 text-left">
              {[
                ["Photos received", true],
                ["Detecting facial landmarks", true],
                ["Determining face shape", false],
                ["Scoring hairstyles", false],
              ].map(([label, done], i) => (
                <li key={i} className="flex items-center gap-3 text-sm">
                  <span
                    className={
                      done
                        ? "size-1.5 shrink-0 rounded-full bg-gold"
                        : "size-1.5 shrink-0 animate-pulse rounded-full bg-line-strong"
                    }
                  />
                  <span className={done ? "text-muted" : "text-faint"}>{label}</span>
                </li>
              ))}
            </ol>

            <p className="mt-8 text-xs text-faint">Usually 10&ndash;20 seconds.</p>
          </div>
        </div>
      </div>
    );
  }

  if (session.status === AISessionStatus.FAILED) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <div className="rounded-feature border border-red-300/40 bg-red-100 p-8 text-center">
          <ExclamationTriangleIcon className="mx-auto size-9 text-red-600" />
          <h2 className="mt-4 text-h3 font-semibold text-red-700">We could not read those photos</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-red-700/90">
            The face was not clear enough to measure. Even lighting, a plain
            background and no hat or glasses usually fixes it.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button onClick={() => router.push(`/s/${shopSlug}/ai/capture`)}>Retake photos</Button>
            <Button variant="outline" onClick={() => router.push(`/s/${shopSlug}/ai/questionnaire`)}>
              Answer questions instead
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <p className="eyebrow">AI Stylist</p>
        <h1 className="mt-2 text-h1 font-semibold text-ivory">Your recommendations</h1>
        <p className="mt-2 text-sm text-muted">
          Ranked for your face shape, from this shop&apos;s catalogue.
        </p>
      </div>

      {session.face_shape && (
        <div className="relative mt-8 overflow-hidden rounded-card border border-gold-dim/40 bg-primary-50 p-6 text-center">
          <span aria-hidden className="rule-gold absolute inset-x-0 top-0" />
          <p className="text-[0.6875rem] uppercase tracking-wider text-faint">Your face shape</p>
          <p className="mt-2 text-stat font-semibold capitalize text-gold">
            {session.face_shape?.toLowerCase()}
          </p>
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
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink">
                {i + 1}
              </div>
              <div className="flex-1">
                <div className="flex gap-4">
                  <div className="size-24 shrink-0 overflow-hidden rounded-card border border-line bg-elevated">
                    {rec.hairstyle.primary_image ? (
                      <SmartImage src={rec.hairstyle.primary_image?.url} alt={`${rec.hairstyle.name} hairstyle`} purpose="thumbnail" className="size-full rounded-none" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-gray-400">No img</div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-ivory">{rec.hairstyle.name}</h3>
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
