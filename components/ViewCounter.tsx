"use client";

import { api } from "@/lib/axios";
import { useEffect } from "react";

interface ViewCounterProps {
  type: "products" | "articles";
  slug: string;
}

export default function ViewCounter({ type, slug }: ViewCounterProps) {
  useEffect(() => {
    if (!slug) return;

    const storageKey = `${type}-viewed-${slug}`;
    if (sessionStorage.getItem(storageKey)) return;

    const timer = setTimeout(async () => {
      try {
        await api.post(`/${type}/count-view`, { slug }, { isSilent: true });
        sessionStorage.setItem(storageKey, "1");
      } catch (error) {
        console.error("count view failed", error);
      }
    }, 10_000);

    return () => clearTimeout(timer);
  }, [type, slug]);

  return null;
}
