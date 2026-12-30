"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/lib/stores/auth";

/**
 * Reads the session once per page load.
 *
 * The store object is a new reference on every state change, so depending on
 * it re-ran this effect on each render and could fire several overlapping
 * session requests. A ref pins the fetch to the first mount instead.
 */
export function useAuth() {
  const store = useAuthStore();
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    if (!store.isLoading) return;
    requested.current = true;
    void store.checkSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return store;
}
