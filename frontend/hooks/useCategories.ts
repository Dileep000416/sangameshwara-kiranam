
"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { mockCategories } from "@/data/categories";
import type { Category } from "@/types";

interface UseCategoriesResult {
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}

export function useCategories(): UseCategoriesResult {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await api.listCategories();

        if (!cancelled) {
          const activeCategories = response.items
            .filter((category) => category.active)
            .sort((a, b) => a.sortOrder - b.sortOrder);

          setCategories(
            activeCategories.length > 0
              ? activeCategories
              : mockCategories
          );
        }
      } catch {
        if (!cancelled) {
          console.info("Using local mock categories.");
          setCategories(mockCategories);
          setError(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, isLoading, error };
}
