"use client";

import { useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import { useShopStore } from "@/lib/stores/shop";
import { publicApi } from "@/lib/api/endpoints";
import { ApiResponseError } from "@/lib/api/client";

/**
 * Loads the shop named in the route.
 *
 * Two problems this fixes. The effect used to depend on the whole store,
 * which is a new object on every state change, so it re-ran constantly. And
 * the store is a singleton that outlives navigation: once a failed lookup
 * called clearShop(), isLoading was false with no shop, so the layout showed
 * "Shop Not Available" permanently — including while a slow first request
 * was still in flight.
 */
export function useShop() {
  const params = useParams();
  const store = useShopStore();
  const shopSlug = params?.shop as string | undefined;
  const inFlight = useRef<string | null>(null);

  const { slug, shop, beginLoad, setShop, setError } = store;

  useEffect(() => {
    if (!shopSlug) return;
    // Already resolved (or already failed) for this slug.
    if (slug === shopSlug && (shop || useShopStore.getState().error)) return;
    if (inFlight.current === shopSlug) return;

    inFlight.current = shopSlug;
    beginLoad(shopSlug);

    publicApi
      .getShop(shopSlug)
      .then(setShop)
      .catch((err: unknown) => {
        const status = err instanceof ApiResponseError ? err.status : 0;
        setError(shopSlug, status === 404 ? "not_found" : "unavailable");
      })
      .finally(() => {
        inFlight.current = null;
      });
  }, [shopSlug, slug, shop, beginLoad, setShop, setError]);

  return store;
}
