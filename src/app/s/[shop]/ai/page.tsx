"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { aiApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import {
  SparklesIcon,
  CameraIcon,
  ShieldCheckIcon,
  TrashIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

export default function AILandingPage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;
  const { isAuthenticated } = useAuth();
  const [consenting, setConsenting] = useState(false);

  const handleConsent = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?next=/s/${shopSlug}/ai`);
      return;
    }
    setConsenting(true);
    try {
      await aiApi.createConsent("FACE_ANALYSIS", "1.0");
      router.push(`/s/${shopSlug}/ai/capture`);
    } catch {
      toast.error("Failed to record consent");
    } finally {
      setConsenting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <SparklesIcon className="mx-auto h-12 w-12 text-primary-500" />
        <h1 className="mt-4 text-3xl font-bold text-gray-900">AI Style Recommendations</h1>
        <p className="mt-2 text-gray-600">
          Get personalized hairstyle suggestions based on your face shape, hair type, and preferences.
        </p>
      </div>

      <div className="mt-10 space-y-4">
        <Card>
          <CardContent className="flex items-start gap-4">
            <CameraIcon className="mt-1 h-6 w-6 shrink-0 text-primary-500" />
            <div>
              <h3 className="font-medium text-gray-900">What we measure</h3>
              <p className="mt-1 text-sm text-gray-600">
                Front, left, and right photos of your face. We measure face proportions
                (length, width, jaw angle) to determine your face shape. No identity recognition.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start gap-4">
            <ShieldCheckIcon className="mt-1 h-6 w-6 shrink-0 text-success" />
            <div>
              <h3 className="font-medium text-gray-900">How we protect your data</h3>
              <p className="mt-1 text-sm text-gray-600">
                Photos are stored privately and deleted after analysis by default.
                You can keep them up to 30 days if you choose. Only you can see your photos.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-start gap-4">
            <TrashIcon className="mt-1 h-6 w-6 shrink-0 text-orange-500" />
            <div>
              <h3 className="font-medium text-gray-900">You&apos;re in control</h3>
              <p className="mt-1 text-sm text-gray-600">
                Delete your analysis, photos, and results at any time from your account settings.
                You can withdraw consent whenever you want.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 space-y-3">
        <Button size="lg" className="w-full" onClick={handleConsent} loading={consenting}>
          <CameraIcon className="h-5 w-5" />
          I Agree — Start Camera
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => {
            if (!isAuthenticated) {
              router.push(`/auth/login?next=/s/${shopSlug}/ai/questionnaire`);
            } else {
              router.push(`/s/${shopSlug}/ai/questionnaire`);
            }
          }}
        >
          <ClipboardDocumentListIcon className="h-5 w-5" />
          Skip Camera — Answer Questions Instead
        </Button>
      </div>
    </div>
  );
}
