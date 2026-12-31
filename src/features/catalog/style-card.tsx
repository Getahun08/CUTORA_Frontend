"use client";

import Link from "next/link";
import { HeartIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { HeartIcon as HeartSolidIcon } from "@heroicons/react/24/solid";
import type { Hairstyle } from "@/lib/api/types";
import { useAuth } from "@/lib/hooks/use-auth";
import { meApi } from "@/lib/api/endpoints";
import { useState } from "react";
import { toast } from "sonner";
import { fallbackStyleImage } from "@/lib/brand-assets";
import { SmartImage } from "@/components/ui/smart-image";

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
      <div className="relative aspect-[4/5] overflow-hidden rounded-t-card bg-elevated">
        {/* Styles with no photograph of their own fall back to a brand
            image, so the grid is never a list of empty boxes. */}
        <SmartImage
          src={primaryImage?.url}
          fallbackSrc={fallbackStyleImage(style.id)}
          alt={primaryImage?.alt_text || `${style.name} hairstyle`}
          purpose="hairstyle"
          fill
          className="size-full rounded-none transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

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

        <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4">
          <p className="mb-1 truncate text-[0.6875rem] uppercase tracking-wider text-gold">
            {style.category?.name}
          </p>
          <h3 className="truncate text-[0.9375rem] font-semibold text-ivory">{style.name}</h3>
          {style.description && (
            <p className="mt-1 line-clamp-2 text-xs leading-snug text-muted">
              {style.description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2 text-[0.6875rem] text-faint">
          <span className="whitespace-nowrap text-gold">{style.typical_minutes} min</span>
          <span aria-hidden className="size-0.5 shrink-0 rounded-full bg-line-strong" />
          <span className="truncate capitalize">{style.length?.toLowerCase()}</span>
          <span aria-hidden className="hidden size-0.5 shrink-0 rounded-full bg-line-strong sm:block" />
          <span className="hidden truncate capitalize sm:block">
            {style.maintenance?.toLowerCase()} upkeep
          </span>
        </div>
        <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[0.6875rem] font-medium text-muted transition-colors group-hover:text-gold">
          View
          <ArrowRightIcon className="size-3 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
