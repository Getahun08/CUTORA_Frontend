"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { FaceGuide } from "./face-guide";
import { Button } from "@/components/ui/button";
import { CameraIcon, XMarkIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";

interface CameraViewProps {
  view: "front" | "left" | "right";
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}

const instruction: Record<CameraViewProps["view"], string> = {
  front: "Look straight at the camera. Keep your whole face inside the outline.",
  left: "Turn your head to show your left profile.",
  right: "Turn your head to show your right profile.",
};

export function CameraView({ view, onCapture, onClose }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    let cancelled = false;

    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        // Tell the user which problem they have — the fix differs.
        const name = err instanceof DOMException ? err.name : "";
        setError(
          name === "NotAllowedError"
            ? "Camera access was blocked. Allow camera for this site in your browser settings, then try again."
            : name === "NotFoundError"
              ? "No camera was found on this device. You can answer the questionnaire instead."
              : "The camera could not be started. Close any other app using it and try again.",
        );
      });

    /* The previous cleanup read `stream` from the closure, which was still
       null on the first run, so the camera stayed on after unmount. A ref
       always holds the live track. */
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !video.videoWidth) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // The preview is mirrored for comfort; un-mirror before saving so the
    // analyser receives the real geometry.
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    setFlash(true);
    setTimeout(() => setFlash(false), 180);

    canvas.toBlob((blob) => blob && onCapture(blob), "image/jpeg", 0.92);
  }, [onCapture]);

  if (error) {
    return (
      <div className="rounded-card border border-red-300/40 bg-red-100 p-6 text-center">
        <ExclamationTriangleIcon className="mx-auto size-8 text-red-600" />
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-red-700">{error}</p>
        <Button variant="outline" onClick={onClose} className="mt-5">
          Go back
        </Button>
      </div>
    );
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-feature border border-line bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={() => setReady(true)}
          className="aspect-[3/4] w-full -scale-x-100 object-cover sm:aspect-[4/3]"
        />

        {/* Face outline */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <FaceGuide view={view} className="h-[70%] w-auto" />
        </div>

        {/* Gold corner brackets — the signature of the capture screen */}
        <div aria-hidden className="pointer-events-none absolute inset-4">
          {[
            "left-0 top-0 border-l-2 border-t-2",
            "right-0 top-0 border-r-2 border-t-2",
            "bottom-0 left-0 border-b-2 border-l-2",
            "bottom-0 right-0 border-b-2 border-r-2",
          ].map((pos) => (
            <span key={pos} className={`absolute size-8 border-gold/70 ${pos}`} />
          ))}
        </div>

        {/* Instruction, over a scrim so it stays readable on any image */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-5 pb-5 pt-10">
          <p className="text-center text-sm font-medium text-ivory">{instruction[view]}</p>
        </div>

        <button
          onClick={onClose}
          aria-label="Cancel capture"
          className="absolute right-3 top-3 rounded-full bg-black/50 p-2 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
        >
          <XMarkIcon className="size-5" />
        </button>

        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-canvas/80">
            <p className="text-sm text-muted">Starting camera…</p>
          </div>
        )}

        {/* Shutter flash */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-150 ${
            flash ? "opacity-70" : "opacity-0"
          }`}
        />
      </div>

      <div className="mt-6 flex justify-center">
        <button
          onClick={capture}
          disabled={!ready}
          aria-label="Take photo"
          className="flex size-16 items-center justify-center rounded-full bg-elevated ring-2 ring-gold ring-offset-4 ring-offset-canvas transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:hover:scale-100"
        >
          <CameraIcon className="size-7 text-gold" />
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
