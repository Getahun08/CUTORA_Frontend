"use client";

import Link from "next/link";
import { HeartIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import { ScissorsIcon } from "@heroicons/react/24/outline";
import type { Hairstyle } from "@/lib/api/types";
import { useAuth } from "@/lib/hooks/use-auth";
import { meApi } from "@/lib/api/endpoints";
import { useState } from "react";
import { toast } from "sonner";

interface StyleCardProps {
  style: Hairstyle;
  shopSlug: string;
}

/* The photograph is the product here, so the card is mostly image: a 4:5
   frame, a quiet gradient scrim for the metadata, and chrome that only
   appears on hover. */
export function StyleCard({ style, shopSlug }: StyleCardProps) {
  const { isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(style.is_favorited ?? false);
  const [pending, setPending] = useState(false);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error("Sign in to save favourites");
      return;
    }
    const next = !isFavorited;
    setIsFavorited(next); // optimistic
    setPending(true);
    try {
      if (next) await meApi.addFavorite(style.id);
      else await meApi.removeFavorite(style.id);
    } catch {
      setIsFavorited(!next); // roll back
      toast.error("Could not update favourite");
    } finally {
      setPending(false);
    }
  };

  const primaryImage = style.primary_image || style.images?.[0];

  return (
    <Link
      href={`/s/${shopSlug}/catalog/${style.id}`}
      className="group relative block overflow-hidden rounded-card border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-gold-dim/50 hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-elevated">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.alt_text || style.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-faint">
            <ScissorsIcon className="size-7" />
            <span className="text-xs">No image</span>
          </div>
        )}

        {/* Scrim so the caption stays readable over any photograph. */}
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-canvas/90 via-canvas/40 to-transparent"
        />

        <button
          onClick={toggleFavorite}
          disabled={pending}
          aria-label={isFavorited ? `Remove ${style.name} from favourites` : `Save ${style.name}`}
          aria-pressed={isFavorited}
          className="absolute right-3 top-3 rounded-full bg-canvas/70 p-2 text-ivory opacity-0 backdrop-blur-sm transition-[opacity,background-color] duration-200 hover:bg-canvas focus-visible:opacity-100 group-hover:opacity-100 disabled:opacity-50 aria-pressed:opacity-100"
        >
          {isFavorited ? (
            <HeartSolidIcon className="size-[1.125rem] text-gold" />
          ) : (
            <HeartIcon className="size-[1.125rem]" />
          )}
        </button>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <h3 className="truncate text-[0.9375rem] font-semibold text-ivory">{style.name}</h3>
          <p className="mt-0.5 truncate text-xs text-muted">{style.category?.name}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 px-4 py-3 text-[0.6875rem] text-faint">
        <span className="text-gold">{style.typical_minutes} min</span>
        <span aria-hidden className="size-0.5 rounded-full bg-line-strong" />
        <span className="capitalize">{style.length?.toLowerCase()}</span>
        <span aria-hidden className="size-0.5 rounded-full bg-line-strong" />
        <span className="capitalize">{style.maintenance?.toLowerCase()} upkeep</span>
      </div>
    </Link>
  );
}
