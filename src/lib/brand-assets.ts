/**
 * Shipped default imagery, cropped from the CUTORA brand sheet in src/docs.
 *
 * These are the fallbacks every image slot uses until someone uploads a
 * replacement. They live in /public so they are served statically and need
 * no database row or network round-trip.
 *
 * The CUTORA logo is NOT here — it is an SVG component (components/ui/logo),
 * fixed in code, and cannot be replaced at runtime.
 */
export const BRAND = {
  /** Landing hero. A super admin can replace this via /platform/branding/. */
  heroPortrait: "/brand/hero-portrait.jpg",
  /** Shop interior, used where a shop has no imagery of its own. */
  shopInterior: "/brand/shop-interior.jpg",
  /** Example captures shown on the AI consent screen. */
  aiExamples: {
    front: "/brand/ai-front.jpg",
    left: "/brand/ai-left.jpg",
    right: "/brand/ai-right.jpg",
  },
  /** Catalogue fallbacks, in order, for styles with no photograph yet. */
  styles: [
    "/brand/styles/classic-fade.jpg",
    "/brand/styles/modern-quiff.jpg",
    "/brand/styles/textured-crop.jpg",
    "/brand/styles/curly-fade.jpg",
  ],
} as const;

/** Deterministic fallback so a given style always shows the same photo. */
export function fallbackStyleImage(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return BRAND.styles[hash % BRAND.styles.length];
}
