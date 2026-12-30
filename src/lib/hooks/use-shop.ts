"use client";

import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useShopStore } from "@/lib/stores/shop";
import { publicApi } from "@/lib/api/endpoints";

export function useShop() {
  const params = useParams();
  const store = useShopStore();
  const shopSlug = params?.shop as string | undefined;

  useEffect(() => {
    if (shopSlug && (!store.shop || store.shop.slug !== shopSlug)) {
      publicApi.getShop(shopSlug).then(store.setShop).catch(() => store.clearShop());
    }
  }, [shopSlug, store]);

  return store;
}
