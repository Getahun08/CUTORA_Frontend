"use client";

import { useEffect, useState } from "react";
import { EditableImage } from "./editable-image";
import { BRAND } from "@/lib/brand-assets";
import { platformApi } from "@/lib/api/endpoints";
import { useAuth } from "@/lib/hooks/use-auth";
import { PlatformRole } from "@/lib/api/types";

/**
 * The landing-page hero photograph.
 *
 * Ships with the brand portrait and shows it immediately — the landing page
 * is public and must not wait on an API call to render its main image. If a
 * super admin has uploaded a replacement it swaps in once loaded.
 *
 * Only a super admin sees the change control: the landing page is CUTORA's
 * own shopfront, not any one shop's.
 */
export function HeroImage() {
  const { user } = useAuth();
  const [src, setSrc] = useState<string | null>(null);

  const isSuperAdmin = user?.platform_role === PlatformRole.SUPER_ADMIN;

  useEffect(() => {
    let cancelled = false;
    platformApi
      .getBranding()
      .then((r) => {
        if (!cancelled && r.landing_hero_image) setSrc(r.landing_hero_image);
      })
      .catch(() => {
        // The shipped default is already on screen; a failed lookup changes
        // nothing the visitor can see.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <EditableImage
      src={src}
      fallbackSrc={BRAND.heroPortrait}
      alt="A client after a fresh fade at a CUTORA barber shop"
      canEdit={isSuperAdmin}
      editLabel="Change hero image"
      priority
      onUpload={async (file) => {
        const res = await platformApi.updateLandingHero(file);
        return res.landing_hero_image;
      }}
      className="aspect-[4/5] rounded-feature border border-line bg-elevated shadow-raised sm:aspect-square lg:aspect-[4/5]"
    >
      {/* Gold hairline and corner brackets, echoing the AI capture frame. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas/55 via-transparent to-transparent"
      />
      {[
        "left-4 top-4 border-l-2 border-t-2 sm:left-5 sm:top-5",
        "right-4 top-4 border-r-2 border-t-2 sm:right-5 sm:top-5",
        "bottom-4 left-4 border-b-2 border-l-2 sm:bottom-5 sm:left-5",
        "bottom-4 right-4 border-b-2 border-r-2 sm:bottom-5 sm:right-5",
      ].map((pos) => (
        <span
          key={pos}
          aria-hidden
          className={`pointer-events-none absolute size-6 border-gold/35 sm:size-7 ${pos}`}
        />
      ))}
    </EditableImage>
  );
}
