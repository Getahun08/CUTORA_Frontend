"use client";

import { useState } from "react";
import { EditableImage } from "@/components/ui/editable-image";
import { Logo } from "@/components/ui/logo";
import { BRAND } from "@/lib/brand-assets";
import { shopAdminApi } from "@/lib/api/endpoints";

/**
 * A shop admin replacing their own shop logo.
 *
 * The CUTORA mark sits beside it, deliberately not editable — the platform
 * identity is fixed, the shop's own branding is theirs.
 */
export function ShopLogoEditor({
  shopId,
  logoUrl,
  shopName,
}: {
  shopId: string;
  logoUrl?: string | null;
  shopName: string;
}) {
  const [current, setCurrent] = useState<string | null>(logoUrl ?? null);

  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
      <div className="shrink-0">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-faint">
          Shop logo
        </p>
        <EditableImage
          src={current}
          fallbackSrc={BRAND.shopInterior}
          alt={`${shopName} logo`}
          purpose="avatar"
          canEdit
          editLabel="Change logo"
          className="size-28 rounded-card border border-line sm:size-32"
          onUpload={async (file) => {
            const res = await shopAdminApi.uploadLogo(shopId, file);
            setCurrent(res.logo_url);
            return res.logo_url;
          }}
        />
        <p className="mt-2 max-w-[8rem] text-[0.6875rem] leading-snug text-faint">
          Square works best. JPEG, PNG or WebP, up to 8&nbsp;MB.
        </p>
      </div>

      <div className="min-w-0 border-line pt-0 sm:border-l sm:pl-6">
        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-faint">
          Platform mark
        </p>
        <div className="flex h-28 items-center sm:h-32">
          <Logo variant="full" size="md" />
        </div>
        <p className="mt-2 max-w-xs text-[0.6875rem] leading-snug text-faint">
          The CUTORA mark is fixed and appears alongside your branding across
          the platform. It cannot be changed.
        </p>
      </div>
    </div>
  );
}
