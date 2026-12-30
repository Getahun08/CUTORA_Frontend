"use client";

import Link from "next/link";
import { HeartIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { Badge } from "@/components/ui/badge";
import type { Hairstyle } from "@/lib/api/types";
import { useAuth } from "@/lib/hooks/use-auth";
import { meApi } from "@/lib/api/endpoints";
import { useState } from "react";
import { toast } from "sonner";

interface StyleCardProps {
  style: Hairstyle;
  shopSlug: string;
}

export function StyleCard({ style, shopSlug }: StyleCardProps) {
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(style.is_favorited ?? false);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error("Sign in to save favorites");
      return;
    }
    try {
      if (isFavorited) {
        await meApi.removeFavorite(style.id);
        setIsFavorited(false);
      } else {
        await meApi.addFavorite(style.id);
        setIsFavorited(true);
      }
    } catch {
      toast.error("Failed to update favorite");
    }
  };

  const primaryImage = style.primary_image || style.images[0];

  return (
    <Link
      href={`/s/${shopSlug}/catalog/${style.id}`}
      className="group overflow-hidden rounded-xl border border-line bg-surface transition-colors duration-200 hover:border-gold"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt_text || style.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">No image</div>
        )}
        <button
          onClick={toggleFavorite}
          className="absolute right-3 top-3 rounded-full bg-canvas/70 p-2 backdrop-blur-sm transition-colors hover:bg-canvas"
        >
          {isFavorited ? (
            <HeartSolidIcon className="h-5 w-5 text-red-500" />
          ) : (
            <HeartIcon className="h-5 w-5 text-gray-600" />
          )}
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between">
          <h3 className="font-medium text-gray-900">{style.name}</h3>
          <Badge color="primary">{style.category.name}</Badge>
        </div>
        <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
          <span>{style.typical_minutes} min</span>
          <span>{style.length}</span>
          <span>{style.maintenance} maintenance</span>
        </div>
      </div>
    </Link>
  );
}
