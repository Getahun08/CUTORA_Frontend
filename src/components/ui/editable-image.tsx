"use client";

import { useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
import { PhotoIcon, ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { toast } from "sonner";
import { SmartImage, type ImagePurpose } from "./smart-image";
import { validateImageFile } from "@/lib/image-validation";

interface EditableImageProps {
  /** Current image. Falls back to `fallbackSrc` when empty. */
  src?: string | null;
  /** Shipped default — used until someone uploads a replacement. */
  fallbackSrc?: string;
  /** Drives aspect, cropping and treatment. */
  purpose: ImagePurpose;
  /** Stored focal point, e.g. "50% 20%". */
  focalPoint?: string;
  alt: string;
  /** Show the change control. Callers pass the role check. */
  canEdit?: boolean;
  /** Receives the chosen file; should persist it and return the new URL. */
  onUpload?: (file: File) => Promise<string | void>;
  /** Wording on the control, e.g. "Change hero image". */
  editLabel?: string;
  className?: string;
  imgClassName?: string;
  /** Rendered over the image, e.g. corner brackets. */
  children?: ReactNode;
  priority?: boolean;
}


/**
 * An image that an authorised user can replace in place.
 *
 * The control sits at the top-right of the image and opens the operating
 * system's file picker. It is only rendered when `canEdit` is true — the
 * caller decides that, so the same component serves a super admin editing
 * the landing hero and a shop admin editing their own logo.
 *
 * The CUTORA logo never uses this: it ships as an SVG component so the
 * product identity cannot be replaced at runtime.
 */
export function EditableImage({
  src,
  fallbackSrc,
  purpose,
  focalPoint,
  alt,
  canEdit = false,
  onUpload,
  editLabel = "Change image",
  className,
  imgClassName,
  children,
  priority,
}: EditableImageProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const shown = preview ?? src ?? fallbackSrc ?? null;

  const pick = async (file: File) => {
    // Sniffs the real format and measures the bitmap; a renamed .txt or a
    // 40px logo is rejected here rather than after a pointless upload.
    const verdict = await validateImageFile(file, purpose);
    if (!verdict.ok) {
      toast.error(verdict.message);
      return;
    }
    if (verdict.warning) toast.warning(verdict.warning);

    // Show it immediately; the upload confirms or rolls back.
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setBusy(true);

    try {
      const saved = await onUpload?.(file);
      if (typeof saved === "string" && saved) {
        setPreview(saved);
        URL.revokeObjectURL(localUrl);
      }
      toast.success("Image updated");
    } catch {
      setPreview(null);
      URL.revokeObjectURL(localUrl);
      toast.error("Could not save that image. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={clsx("group/img relative overflow-hidden", className)}>
      <SmartImage
        src={shown}
        alt={alt}
        purpose={purpose}
        focalPoint={focalPoint}
        fallbackSrc={fallbackSrc}
        priority={priority}
        fill
        className={clsx("size-full rounded-none bg-transparent", imgClassName)}
      >
        {children}
      </SmartImage>

      {canEdit && (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className={clsx(
              "absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full",
              "bg-canvas/80 px-3 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm",
              "ring-1 ring-line-strong transition-[opacity,background-color] duration-200",
              "hover:bg-canvas hover:ring-gold-dim focus-visible:opacity-100",
              // Stay out of the way until the image is hovered, but always
              // reachable by keyboard and always visible on touch.
              "opacity-0 group-hover/img:opacity-100 focus-visible:opacity-100 [@media(hover:none)]:opacity-100",
              busy && "pointer-events-none opacity-100",
            )}
          >
            {busy ? (
              <span className="size-3.5 animate-spin rounded-full border-2 border-line border-t-gold" />
            ) : (
              <ArrowUpTrayIcon className="size-3.5" />
            )}
            <span className="hidden sm:inline">{busy ? "Uploading…" : editLabel}</span>
            <span className="sm:hidden">{busy ? "…" : "Change"}</span>
          </button>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              // Reset so picking the same file twice still fires change.
              e.target.value = "";
              if (file) void pick(file);
            }}
          />
        </>
      )}
    </div>
  );
}

/** Placeholder for a slot with no image and no upload rights. */
export function ImagePlaceholder({ label = "No image" }: { label?: string }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 bg-elevated text-faint">
      <PhotoIcon className="size-7" />
      <span className="text-xs">{label}</span>
    </div>
  );
}
