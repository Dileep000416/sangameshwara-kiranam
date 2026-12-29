
"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { mockProducts } from "@/data/products";
import type { PaginatedResponse, Product } from "@/types";

interface UseProductsOptions {
  category?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
}

interface UseProductsResult {
  products: Product[];
  pagination: PaginatedResponse<Product>["pagination"] | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProducts(
  options: UseProductsOptions = {}
): UseProductsResult {
  const { category, search, featured, page = 1, pageSize = 12 } = options;

  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] =
    useState<PaginatedResponse<Product>["pagination"] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refetchIndex, setRefetchIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await api.listProducts({
          category,
          search,
          featured,
          page,
          pageSize,
        });

        if (cancelled) return;

        setProducts(response.items);
        setPagination(response.pagination);
      } catch {
        if (cancelled) return;

        const query = search?.trim().toLowerCase();

        const filteredProducts = mockProducts
          .filter((product) => product.active)
          .filter((product) => !category || product.categoryId === category)
          .filter(
            (product) =>
              featured === undefined || product.featured === featured
          )
          .filter((product) => {
            if (!query) return true;

            return [
              product.productName,
              product.categoryName,
              product.brand ?? "",
              ...product.searchKeywords,
            ]
              .join(" ")
              .toLowerCase()
              .includes(query);
          });

        const startIndex = (page - 1) * pageSize;
        const paginatedProducts = filteredProducts.slice(
          startIndex,
          startIndex + pageSize
        );

        setProducts(paginatedProducts);
        setPagination({
          page,
          pageSize,
          total: filteredProducts.length,
          totalPages: Math.ceil(filteredProducts.length / pageSize),
        });
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [category, search, featured, page, pageSize, refetchIndex]);

  const refetch = useCallback(() => {
    setRefetchIndex((index) => index + 1);
  }, []);

  return {
    products,
    pagination,
    isLoading,
    error,
    refetch,
  };
}
