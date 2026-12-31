import type { ImagePurpose } from "@/components/ui/smart-image";

/**
 * Client-side image checks, run before anything is uploaded.
 *
 * `file.type` comes from the operating system's guess at the extension, so a
 * renamed .txt reports image/jpeg quite happily. These checks read the first
 * bytes to identify the real container, then decode the bitmap to measure it.
 * A file that cannot be decoded is corrupt, whatever its header claimed.
 *
 * This is a courtesy to the user, not a security boundary: the backend
 * re-validates every upload and remains authoritative.
 */

export const MAX_BYTES = 8 * 1024 * 1024;

type Format = "jpeg" | "png" | "webp" | "gif" | "avif" | null;

/** Identify the container from its magic bytes. */
async function sniffFormat(file: File): Promise<Format> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const u32 = (o: number) =>
    (head[o] << 24) | (head[o + 1] << 16) | (head[o + 2] << 8) | head[o + 3];

  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpeg";
  if (u32(0) === 0x89504e47) return "png";
  if (head[0] === 0x47 && head[1] === 0x49 && head[2] === 0x46) return "gif";

  // RIFF....WEBP
  const ascii = (o: number, n: number) =>
    String.fromCharCode(...Array.from(head.slice(o, o + n)));
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "webp";
  // ....ftypavif
  if (ascii(4, 4) === "ftyp" && ascii(8, 4).startsWith("avi")) return "avif";

  return null;
}

/** Decode to get true pixel dimensions; throws if the bitmap is unreadable. */
function measure(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("undecodable"));
    };
    img.src = url;
  });
}

/** Smallest sensible pixel size for each slot, and how it is displayed. */
const MINIMUMS: Record<ImagePurpose, { w: number; h: number; label: string }> = {
  hero: { w: 800, h: 1000, label: "a full-height hero" },
  hairstyle: { w: 400, h: 500, label: "a catalogue card" },
  hairstyleDetail: { w: 600, h: 750, label: "a style detail page" },
  barber: { w: 200, h: 200, label: "a barber portrait" },
  shopCover: { w: 1200, h: 520, label: "a shop cover" },
  avatar: { w: 128, h: 128, label: "an avatar" },
  aiCapture: { w: 480, h: 640, label: "face analysis" },
  thumbnail: { w: 160, h: 160, label: "a thumbnail" },
};

export interface Verdict {
  ok: boolean;
  message: string;
  /** Usable, but the user should know something. */
  warning?: string;
  width?: number;
  height?: number;
}

export async function validateImageFile(
  file: File,
  purpose: ImagePurpose,
): Promise<Verdict> {
  if (file.size === 0) {
    return { ok: false, message: "That file is empty." };
  }
  if (file.size > MAX_BYTES) {
    const mb = (file.size / 1024 / 1024).toFixed(1);
    return { ok: false, message: `That image is ${mb} MB. The limit is 8 MB.` };
  }

  const format = await sniffFormat(file);
  if (!format) {
    return {
      ok: false,
      message: "That file is not an image we can read. Use JPEG, PNG or WebP.",
    };
  }
  if (format === "gif") {
    return { ok: false, message: "GIFs are not supported. Use JPEG, PNG or WebP." };
  }
  if (format === "avif") {
    return {
      ok: false,
      message: "AVIF uploads are not supported yet. Use JPEG, PNG or WebP.",
    };
  }

  let dims: { width: number; height: number };
  try {
    dims = await measure(file);
  } catch {
    return {
      ok: false,
      message: "That image could not be opened — it may be corrupted.",
    };
  }

  const min = MINIMUMS[purpose];
  if (dims.width < min.w || dims.height < min.h) {
    return {
      ok: false,
      message:
        `That image is ${dims.width}×${dims.height}. ` +
        `${min.label} needs at least ${min.w}×${min.h}. ` +
        `Enlarging it would only make it blurry — please use a larger original.`,
      width: dims.width,
      height: dims.height,
    };
  }

  // Usable, but worth saying: an extreme shape will be cropped hard.
  const ratio = dims.width / dims.height;
  const target = min.w / min.h;
  let warning: string | undefined;
  if (ratio > target * 2.2) {
    warning = "That image is very wide, so the sides will be cropped.";
  } else if (ratio < target / 2.2) {
    warning = "That image is very tall, so the top and bottom will be cropped.";
  }

  return { ok: true, message: "Looks good.", warning, ...dims };
}
