"use client";

import { Button } from "@/components/ui/button";
import { CheckIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

interface CapturePreviewProps {
  imageUrl: string;
  viewLabel: string;
  onAccept: () => void;
  onRetake: () => void;
}

export function CapturePreview({ imageUrl, viewLabel, onAccept, onRetake }: CapturePreviewProps) {
  return (
    <div>
{/* Raw <img>: this is a blob: URL of the user's own capture.
          next/image cannot optimise blobs, and this photograph is
          measurement input — it must not be resampled or filtered. */}
      <div className="relative overflow-hidden rounded-feature border border-line bg-black">
        <img
          src={imageUrl}
          alt={`${viewLabel} preview`}
          className="aspect-[3/4] w-full object-cover sm:aspect-[4/3]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm">
          {viewLabel}
        </span>
      </div>

      <p className="mt-4 text-center text-sm text-muted">
        Is your whole face visible and in focus?
      </p>

      <div className="mt-4 flex gap-3">
        <Button variant="outline" onClick={onRetake} fullWidth>
          <ArrowPathIcon />
          Retake
        </Button>
        <Button onClick={onAccept} fullWidth>
          <CheckIcon />
          Use this photo
        </Button>
      </div>
    </div>
  );
}
