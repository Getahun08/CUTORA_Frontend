import { create } from "zustand";
import type { Shop } from "@/lib/api/types";

interface ShopState {
  shop: Shop | null;
  isLoading: boolean;
  setShop: (shop: Shop) => void;
  clearShop: () => void;
}

export const useShopStore = create<ShopState>((set) => ({
  shop: null,
  isLoading: true,
  setShop: (shop: Shop) => set({ shop, isLoading: false }),
  clearShop: () => set({ shop: null, isLoading: false }),
}));
