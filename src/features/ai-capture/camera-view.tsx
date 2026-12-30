"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import { FaceGuide } from "./face-guide";
import { Button } from "@/components/ui/button";
import { CameraIcon, XMarkIcon } from "@heroicons/react/24/outline";

interface CameraViewProps {
  view: "front" | "left" | "right";
  onCapture: (blob: Blob) => void;
  onClose: () => void;
}

export function CameraView({ view, onCapture, onClose }: CameraViewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } } })
      .then((s) => {
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
        }
      })
      .catch(() => setError("Camera access denied. Please allow camera access and try again."));

    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (blob) onCapture(blob);
      },
      "image/jpeg",
      0.9,
    );
  }, [onCapture]);

  if (error) {
    return (
      <div className="rounded-xl bg-red-50 p-6 text-center">
        <p className="text-red-700">{error}</p>
        <Button variant="outline" onClick={onClose} className="mt-4">Go Back</Button>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="relative overflow-hidden rounded-xl bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full -scale-x-100"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <FaceGuide view={view} className="h-64 w-48" />
        </div>
        {/* Gold corner brackets framing the capture area */}
        <div className="pointer-events-none absolute inset-4">
          <span className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 border-gold/70" />
          <span className="absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2 border-gold/70" />
          <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 border-gold/70" />
          <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 border-gold/70" />
        </div>
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-full bg-black/40 p-2 text-white hover:bg-black/60"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 flex justify-center">
        <button
          onClick={capture}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-elevated shadow-lg ring-2 ring-gold ring-offset-4 ring-offset-canvas transition-transform hover:scale-105 active:scale-95"
        >
          <CameraIcon className="h-7 w-7 text-primary-600" />
        </button>
      </div>

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
