import { create } from "zustand";
import type { Shop } from "@/lib/api/types";

interface ShopState {
  shop: Shop | null;
  /** Slug the current shop/error belongs to, so a different shop refetches. */
  slug: string | null;
  isLoading: boolean;
  /** Set when the lookup failed, so the UI can tell "missing" from "broken". */
  error: "not_found" | "unavailable" | null;
  beginLoad: (slug: string) => void;
  setShop: (shop: Shop) => void;
  setError: (slug: string, error: "not_found" | "unavailable") => void;
  clearShop: () => void;
}

export const useShopStore = create<ShopState>((set) => ({
  shop: null,
  slug: null,
  isLoading: true,
  error: null,
  beginLoad: (slug) => set({ isLoading: true, error: null, slug }),
  setShop: (shop) => set({ shop, slug: shop.slug, isLoading: false, error: null }),
  setError: (slug, error) => set({ shop: null, slug, isLoading: false, error }),
  clearShop: () => set({ shop: null, slug: null, isLoading: false, error: null }),
}));
