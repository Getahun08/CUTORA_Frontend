"use client";

import { useEffect, useState } from "react";
import { EditableImage } from "./editable-image";
import { BRAND } from "@/lib/brand-assets";
import { platformApi } from "@/lib/api/endpoints";
import { useAuth } from "@/lib/hooks/use-auth";
import { PlatformRole } from "@/lib/api/types";

/**
 * The landing hero.
 *
 * Deliberately edgeless. The brief for this page is that the portrait reads
 * as part of the section rather than a photograph pasted into a card, so
 * there is no border, no panel and no rounded frame. Instead the bitmap is
 * masked so its left and bottom edges dissolve, and gradients of the page
 * background sit over it — the image ends without ever showing a boundary.
 *
 * Only a super admin sees the change control: this is CUTORA's own
 * shopfront, not any one shop's.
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
        // The shipped portrait is already painted; a failed lookup changes
        // nothing the visitor sees.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="relative">
      {/* Warm light behind the subject, so the photograph sits in the page's
          own lighting rather than on top of it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-10 -top-10 bottom-0 rounded-full bg-gold/[0.06] blur-[100px]"
      />

      <EditableImage
        src={src}
        fallbackSrc={BRAND.heroPortrait}
        purpose="hero"
        alt="A client after a fresh fade at a CUTORA barber shop"
        canEdit={isSuperAdmin}
        editLabel="Change hero image"
        priority
        onUpload={async (file) => {
          const res = await platformApi.updateLandingHero(file);
          return res.landing_hero_image;
        }}
        className={[
          "relative aspect-[4/5] w-full sm:aspect-square lg:aspect-[4/5]",
          // Feather all four edges so the photograph has no boundary at all.
          // Four gradients intersect: a hard edge anywhere would read as a
          // pasted-in picture, which is exactly what this page must avoid.
          "[mask-image:linear-gradient(to_right,transparent,black_20%),linear-gradient(to_top,transparent,black_18%),linear-gradient(to_bottom,transparent,black_10%),linear-gradient(to_left,transparent,black_8%)]",
          "[mask-composite:intersect] [-webkit-mask-composite:source-in]",
        ].join(" ")}
        imgClassName="bg-transparent"
      >
        {/* Darken toward the copy so the headline never fights the photo. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-canvas via-canvas/25 to-transparent"
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-canvas to-transparent"
        />
      </EditableImage>
    </div>
  );
}
