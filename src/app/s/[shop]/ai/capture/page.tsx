"use client";

import { useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { CameraView } from "@/features/ai-capture/camera-view";
import { CapturePreview } from "@/features/ai-capture/capture-preview";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { PageHeader } from "@/components/ui/page-header";
import { aiApi } from "@/lib/api/endpoints";
import { toast } from "sonner";

type View = "front" | "left" | "right";
const views: View[] = ["front", "left", "right"];
const viewLabels: Record<View, string> = { front: "Front View", left: "Left Side", right: "Right Side" };

export default function CapturePage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;

  const [currentView, setCurrentView] = useState<View>("front");
  const [captures, setCaptures] = useState<Record<View, Blob | null>>({ front: null, left: null, right: null });
  const [previews, setPreviews] = useState<Record<View, string | null>>({ front: null, left: null, right: null });
  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCapture = useCallback(
    (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      setCaptures((prev) => ({ ...prev, [currentView]: blob }));
      setPreviews((prev) => ({ ...prev, [currentView]: url }));
      setShowPreview(true);
    },
    [currentView],
  );

  const handleAccept = () => {
    setShowPreview(false);
    const nextIdx = views.indexOf(currentView) + 1;
    if (nextIdx < views.length) {
      setCurrentView(views[nextIdx]);
    }
  };

  const handleRetake = () => {
    setCaptures((prev) => ({ ...prev, [currentView]: null }));
    setPreviews((prev) => {
      if (prev[currentView]) URL.revokeObjectURL(prev[currentView]!);
      return { ...prev, [currentView]: null };
    });
    setShowPreview(false);
  };

  const allCaptured = views.every((v) => captures[v] !== null);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("shop", shopSlug);
      views.forEach((v) => {
        if (captures[v]) formData.append(v, captures[v]!, `${v}.jpg`);
      });

      const session = await aiApi.createSession(formData);
      toast.success("Analysis started!");
      router.push(`/s/${shopSlug}/ai/results/${session.id}`);
    } catch {
      toast.error("Failed to submit photos");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader title="Capture Your Photos" />
      <p className="mt-1 text-gray-600">Take three photos: front, left side, and right side.</p>

      <div className="mt-4 flex gap-2">
        {views.map((v) => (
          <div
            key={v}
            className={`flex-1 rounded-full py-1 text-center text-xs font-medium ${
              captures[v]
                ? "bg-green-100 text-green-700"
                : v === currentView
                  ? "bg-primary-100 text-primary-700"
                  : "bg-gray-100 text-gray-500"
            }`}
          >
            {viewLabels[v]} {captures[v] ? "Done" : ""}
          </div>
        ))}
      </div>

      <div className="mt-6">
        {showPreview && previews[currentView] ? (
          <CapturePreview
            imageUrl={previews[currentView]!}
            viewLabel={viewLabels[currentView]}
            onAccept={handleAccept}
            onRetake={handleRetake}
          />
        ) : !allCaptured ? (
          <CameraView
            view={currentView}
            onCapture={handleCapture}
            onClose={() => router.push(`/s/${shopSlug}/ai`)}
          />
        ) : (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Review Your Photos</h2>
            <div className="grid grid-cols-3 gap-2">
              {views.map((v) => (
                <div key={v} className="overflow-hidden rounded-lg">
                  {previews[v] && <img src={previews[v]!} alt={viewLabels[v]} className="aspect-[3/4] w-full object-cover" />}
                  <p className="mt-1 text-center text-xs text-gray-500">{viewLabels[v]}</p>
                </div>
              ))}
            </div>
            <Button size="lg" className="w-full" onClick={handleSubmit} loading={submitting}>
              {submitting ? "Analyzing..." : "Submit for Analysis"}
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={() => router.push(`/s/${shopSlug}/ai/questionnaire`)}
          className="text-sm text-primary-600 hover:text-primary-500"
        >
          Skip camera — answer questions instead
        </button>
      </div>
    </div>
  );
}
