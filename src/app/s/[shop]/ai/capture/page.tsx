"use client";

import { useState, useCallback, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { CameraView } from "@/features/ai-capture/camera-view";
import { CapturePreview } from "@/features/ai-capture/capture-preview";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/ui/stepper";
import { aiApi } from "@/lib/api/endpoints";
import { toast } from "sonner";
import { ArrowPathIcon, SparklesIcon } from "@heroicons/react/24/outline";

type View = "front" | "left" | "right";
const views: View[] = ["front", "left", "right"];
const viewLabels: Record<View, string> = {
  front: "Front",
  left: "Left side",
  right: "Right side",
};

const steps = [
  { id: "front", label: "Front", hint: "Face the camera" },
  { id: "left", label: "Left", hint: "Turn left" },
  { id: "right", label: "Right", hint: "Turn right" },
  { id: "review", label: "Review", hint: "Check & submit" },
];

export default function CapturePage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;

  const [currentView, setCurrentView] = useState<View>("front");
  const [captures, setCaptures] = useState<Record<View, Blob | null>>({
    front: null,
    left: null,
    right: null,
  });
  const [previews, setPreviews] = useState<Record<View, string | null>>({
    front: null,
    left: null,
    right: null,
  });
  const [showPreview, setShowPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /* Object URLs survive unmount unless revoked, so a few retakes leak the
     full-resolution frames. Release whatever is left when we leave. */
  useEffect(() => {
    return () => {
      Object.values(previews).forEach((url) => url && URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = useCallback(
    (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      setCaptures((prev) => ({ ...prev, [currentView]: blob }));
      setPreviews((prev) => {
        if (prev[currentView]) URL.revokeObjectURL(prev[currentView]!);
        return { ...prev, [currentView]: url };
      });
      setShowPreview(true);
    },
    [currentView],
  );

  const handleAccept = () => {
    setShowPreview(false);
    const nextIdx = views.indexOf(currentView) + 1;
    if (nextIdx < views.length) setCurrentView(views[nextIdx]);
  };

  const handleRetake = () => {
    setCaptures((prev) => ({ ...prev, [currentView]: null }));
    setPreviews((prev) => {
      if (prev[currentView]) URL.revokeObjectURL(prev[currentView]!);
      return { ...prev, [currentView]: null };
    });
    setShowPreview(false);
  };

  const retakeView = (v: View) => {
    setCurrentView(v);
    setCaptures((prev) => ({ ...prev, [v]: null }));
    setPreviews((prev) => {
      if (prev[v]) URL.revokeObjectURL(prev[v]!);
      return { ...prev, [v]: null };
    });
    setShowPreview(false);
  };

  const allCaptured = views.every((v) => captures[v] !== null);
  const stepIndex = allCaptured ? 3 : views.indexOf(currentView);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("shop", shopSlug);
      views.forEach((v) => {
        if (captures[v]) formData.append(v, captures[v]!, `${v}.jpg`);
      });

      const session = await aiApi.createSession(formData);
      router.push(`/s/${shopSlug}/ai/results/${session.id}`);
    } catch {
      toast.error("Could not submit your photos. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="text-center">
        <p className="eyebrow">AI Stylist</p>
        <h1 className="mt-2 text-h2 font-semibold text-ivory">
          {allCaptured ? "Review your photos" : `Capture your ${viewLabels[currentView].toLowerCase()}`}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {allCaptured
            ? "Check all three are clear, then start the analysis."
            : "Three photos let us measure your face proportions accurately."}
        </p>
      </div>

      <Stepper
        steps={steps}
        current={stepIndex}
        className="mt-8"
        onStepClick={(i) => i < 3 && retakeView(views[i])}
      />

      <div className="mt-10">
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
          <div>
            <div className="grid grid-cols-3 gap-3">
              {views.map((v) => (
                <figure key={v} className="group relative">
{/* Raw <img>: this is a blob: URL of the user's own capture.
          next/image cannot optimise blobs, and this photograph is
          measurement input — it must not be resampled or filtered. */}
                  <div className="overflow-hidden rounded-card border border-line bg-elevated">
                    {previews[v] && (
                      <img
                        src={previews[v]!}
                        alt={viewLabels[v]}
                        className="aspect-[3/4] w-full object-cover"
                      />
                    )}
                  </div>
                  <figcaption className="mt-2 text-center text-xs text-muted">
                    {viewLabels[v]}
                  </figcaption>
                  <button
                    onClick={() => retakeView(v)}
                    className="absolute inset-x-0 top-0 flex aspect-[3/4] items-center justify-center gap-1.5 rounded-card bg-canvas/80 text-xs font-medium text-ivory opacity-0 backdrop-blur-sm transition-opacity hover:opacity-100 focus-visible:opacity-100"
                  >
                    <ArrowPathIcon className="size-4" />
                    Retake
                  </button>
                </figure>
              ))}
            </div>

            <Button
              size="lg"
              fullWidth
              className="mt-8"
              onClick={handleSubmit}
              loading={submitting}
            >
              {!submitting && <SparklesIcon />}
              {submitting ? "Starting analysis…" : "Start analysis"}
            </Button>
          </div>
        )}
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={() => router.push(`/s/${shopSlug}/ai/questionnaire`)}
          className="text-sm text-muted underline-offset-4 transition-colors hover:text-ivory hover:underline"
        >
          Skip the camera and answer questions instead
        </button>
      </div>
    </div>
  );
}
