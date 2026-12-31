"use client";

import { useParams, useRouter } from "next/navigation";
import { useApi } from "@/lib/hooks/use-api";
import { publicApi } from "@/lib/api/endpoints";
import { useAuth } from "@/lib/hooks/use-auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { FaceShape, FaceFit } from "@/lib/api/types";
import {
  ClockIcon,
  ScissorsIcon,
  HeartIcon,
} from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolid } from "@heroicons/react/24/solid";
import { useState } from "react";
import { meApi } from "@/lib/api/endpoints";
import { toast } from "sonner";
import { SmartImage } from "@/components/ui/smart-image";
import { fallbackStyleImage } from "@/lib/brand-assets";

const faceFitColors: Record<FaceFit, "green" | "gray" | "red"> = {
  [FaceFit.GOOD]: "green",
  [FaceFit.NEUTRAL]: "gray",
  [FaceFit.AVOID]: "red",
};

export default function StyleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const shopSlug = params.shop as string;
  const styleId = params.id as string;
  const { isAuthenticated } = useAuth();
  const [isFav, setIsFav] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data: style, isLoading } = useApi(
    () => publicApi.getHairstyle(shopSlug, styleId),
    [shopSlug, styleId],
  );

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner className="h-8 w-8 text-primary-600" />
      </div>
    );
  }

  if (!style) {
    return <div className="py-12 text-center text-gray-500">Style not found</div>;
  }

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?next=/s/${shopSlug}/catalog/${styleId}`);
      return;
    }
    try {
      if (isFav) {
        await meApi.removeFavorite(style.id);
        setIsFav(false);
      } else {
        await meApi.addFavorite(style.id);
        setIsFav(true);
      }
    } catch {
      toast.error("Failed to update favorite");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <SmartImage
          src={style.images[selectedImage]?.url}
          fallbackSrc={fallbackStyleImage(style.id)}
          alt={style.images[selectedImage]?.alt_text || `${style.name} hairstyle`}
          purpose="hairstyleDetail"
          priority
          className="border border-line"
        />
        {style.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {style.images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => setSelectedImage(i)}
                aria-label={`View image ${i + 1}`}
                aria-pressed={i === selectedImage}
                className={`size-16 shrink-0 overflow-hidden rounded-card ring-2 transition-[box-shadow] ${
                  i === selectedImage ? "ring-gold" : "ring-transparent hover:ring-line-strong"
                }`}
              >
                <SmartImage
                  src={img.url}
                  alt=""
                  purpose="thumbnail"
                  className="size-full rounded-none"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex items-start justify-between">
            <div>
              <Badge color="primary">{style.category.name}</Badge>
              <h1 className="mt-2 text-3xl font-bold text-gray-900">{style.name}</h1>
            </div>
            <button onClick={toggleFavorite} className="rounded-full p-2 hover:bg-gray-100">
              {isFav ? (
                <HeartSolid className="h-6 w-6 text-red-500" />
              ) : (
                <HeartIcon className="h-6 w-6 text-gray-400" />
              )}
            </button>
          </div>
          <p className="mt-3 text-gray-600">{style.description}</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-lg bg-gray-50 p-3 text-center">
            <ClockIcon className="mx-auto h-5 w-5 text-gray-400" />
            <p className="mt-1 text-sm font-medium text-gray-900">{style.typical_minutes} min</p>
            <p className="text-xs text-gray-500">Duration</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3 text-center">
            <ScissorsIcon className="mx-auto h-5 w-5 text-gray-400" />
            <p className="mt-1 text-sm font-medium text-gray-900">{style.length}</p>
            <p className="text-xs text-gray-500">Length</p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3 text-center">
            <div className="mx-auto h-5 w-5 text-gray-400">M</div>
            <p className="mt-1 text-sm font-medium text-gray-900">{style.maintenance}</p>
            <p className="text-xs text-gray-500">Maintenance</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900">Hair Types</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {style.hair_types.map((ht) => (
              <Badge key={ht} color="blue">{ht}</Badge>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-900">Face Shape Fit</h3>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {Object.entries(style.face_fit).map(([shape, fit]) => (
              <div key={shape} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
                <Badge color={faceFitColors[fit as FaceFit]}>{fit as string}</Badge>
                <span className="text-gray-600">{shape}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-3 border-t pt-6">
          <Button
            size="lg"
            className="flex-1"
            onClick={() => {
              if (!isAuthenticated) {
                router.push(`/auth/login?next=/s/${shopSlug}/order?style=${style.id}`);
              } else {
                router.push(`/s/${shopSlug}/order?style=${style.id}&source=CATALOG`);
              }
            }}
          >
            Choose This Style
          </Button>
        </div>
      </div>
    </div>
  );
}
