"use client";

import NextImage from "next/image";
import { useState } from "react";
import clsx from "clsx";
import { BRAND } from "@/lib/brand-assets";

/**
 * One image component, several purposes.
 *
 * Every image slot in CUTORA goes through here so that aspect ratio,
 * cropping, radius, loading and failure behave the same way everywhere —
 * while still letting a hero, a hairstyle portrait and a round avatar look
 * like the different things they are.
 *
 * Two rules the presets deliberately encode:
 *
 *  - Nothing is ever distorted. Uploads arrive in any shape, so every preset
 *    uses object-cover with a purpose-appropriate focal position rather than
 *    stretching to fit.
 *  - Treatment follows purpose, not a global filter. A hero earns a scrim so
 *    text stays readable; a hairstyle keeps its natural colour; an AI capture
 *    gets nothing at all, because altering it would corrupt the measurement.
 */

export type ImagePurpose =
  | "hero"
  | "hairstyle"
  | "hairstyleDetail"
  | "barber"
  | "shopCover"
  | "avatar"
  | "aiCapture"
  | "thumbnail";

interface PurposePreset {
  /** CSS aspect-ratio for the frame. */
  aspect: string;
  /** Where to anchor the crop — faces sit high, so most portraits use "top". */
  position: string;
  radius: string;
  /** Gradient for text legibility. Never applied to photographs that are data. */
  scrim?: "bottom" | "side" | "none";
  /** Responsive hint for the optimiser. */
  sizes: string;
  fallback: string;
}

const PRESETS: Record<ImagePurpose, PurposePreset> = {
  hero: {
    aspect: "4 / 5",
    // Cinematic: hold the subject's eyeline near the upper third.
    position: "50% 30%",
    radius: "rounded-feature",
    scrim: "bottom",
    sizes: "(max-width: 1024px) 100vw, 45vw",
    fallback: BRAND.heroPortrait,
  },
  hairstyle: {
    aspect: "4 / 5",
    // The cut is the product: anchor to the top so hair is never cropped off.
    position: "50% 18%",
    radius: "rounded-none",
    scrim: "bottom",
    sizes: "(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 25vw",
    fallback: BRAND.styles[0],
  },
  hairstyleDetail: {
    aspect: "4 / 5",
    position: "50% 20%",
    radius: "rounded-feature",
    scrim: "none",
    sizes: "(max-width: 1024px) 100vw, 50vw",
    fallback: BRAND.styles[0],
  },
  barber: {
    aspect: "1 / 1",
    position: "50% 25%",
    radius: "rounded-full",
    scrim: "none",
    sizes: "96px",
    fallback: BRAND.shopInterior,
  },
  shopCover: {
    aspect: "21 / 9",
    position: "50% 45%",
    radius: "rounded-feature",
    scrim: "bottom",
    sizes: "100vw",
    fallback: BRAND.shopInterior,
  },
  avatar: {
    aspect: "1 / 1",
    position: "50% 25%",
    radius: "rounded-full",
    scrim: "none",
    sizes: "48px",
    fallback: BRAND.shopInterior,
  },
  aiCapture: {
    aspect: "3 / 4",
    // Centre, and nothing else: this photograph is measurement input.
    position: "50% 50%",
    radius: "rounded-card",
    scrim: "none",
    sizes: "(max-width: 640px) 33vw, 200px",
    fallback: BRAND.aiExamples.front,
  },
  thumbnail: {
    aspect: "1 / 1",
    position: "50% 20%",
    radius: "rounded-card",
    scrim: "none",
    sizes: "96px",
    fallback: BRAND.styles[0],
  },
};

interface SmartImageProps {
  src?: string | null;
  alt: string;
  purpose: ImagePurpose;
  /** Overrides the preset, e.g. a stored focal point like "50% 15%". */
  focalPoint?: string;
  /** Overrides the preset fallback for this category. */
  fallbackSrc?: string;
  /** Above the fold — skips lazy loading and raises fetch priority. */
  priority?: boolean;
  /** Applied to the frame, e.g. sizing or an extra ring. */
  className?: string;
  /** Rendered above the image inside the frame. */
  children?: React.ReactNode;
  /** Ignore the preset aspect and fill the parent instead. */
  fill?: boolean;
}

export function SmartImage({
  src,
  alt,
  purpose,
  focalPoint,
  fallbackSrc,
  priority,
  className,
  children,
  fill,
}: SmartImageProps) {
  const preset = PRESETS[purpose];
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const fallback = fallbackSrc ?? preset.fallback;
  // An empty string is a real value from the API meaning "no image".
  const candidate = src && src.trim() ? src : null;
  const resolved = failed || !candidate ? fallback : candidate;

  return (
    <div
      className={clsx(
        "relative isolate overflow-hidden bg-elevated",
        preset.radius,
        className,
      )}
      style={fill ? undefined : { aspectRatio: preset.aspect }}
    >
      {/* Tinted placeholder until the bitmap paints, so nothing flashes white
          and the box never collapses. */}
      <div
        aria-hidden
        className={clsx(
          "absolute inset-0 bg-gradient-to-br from-elevated to-surface transition-opacity duration-500",
          loaded ? "opacity-0" : "opacity-100",
        )}
      />

      <NextImage
        src={resolved}
        alt={alt}
        fill
        sizes={preset.sizes}
        priority={priority}
        loading={priority ? undefined : "lazy"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          // A dead URL shows the category default rather than a broken icon.
          if (!failed) setFailed(true);
          setLoaded(true);
        }}
        style={{ objectFit: "cover", objectPosition: focalPoint ?? preset.position }}
        className={clsx("transition-opacity duration-500", loaded ? "opacity-100" : "opacity-0")}
      />

      {/* Purpose-specific treatment. Never a blanket filter: the scrim is a
          gradient of the page background, so the photograph keeps its own
          colour and the frame melts into the surface behind it. */}
      {preset.scrim === "bottom" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-canvas/85 via-canvas/25 to-transparent"
        />
      )}
      {preset.scrim === "side" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-canvas/80 via-canvas/20 to-transparent"
        />
      )}

      {children}
    </div>
  );
}
