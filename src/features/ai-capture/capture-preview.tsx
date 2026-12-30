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
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-xl">
        <img src={imageUrl} alt={`${viewLabel} preview`} className="w-full" />
        <div className="absolute bottom-3 left-3 rounded-full bg-black/50 px-3 py-1 text-sm font-medium text-white">
          {viewLabel}
        </div>
      </div>
      <div className="flex gap-3">
        <Button variant="outline" onClick={onRetake} className="flex-1">
          <ArrowPathIcon className="h-4 w-4" />
          Retake
        </Button>
        <Button onClick={onAccept} className="flex-1">
          <CheckIcon className="h-4 w-4" />
          Accept
        </Button>
      </div>
    </div>
  );
}
