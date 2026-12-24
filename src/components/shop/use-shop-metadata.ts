"use client";

import { useEffect } from "react";

export function useShopMetadata(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    document.querySelectorAll<HTMLMetaElement>('meta[name="description"]').forEach((tag) => {
      tag.content = description;
    });
  }, [title, description]);
}
