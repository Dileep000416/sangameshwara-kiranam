
"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import { mockProducts } from "@/data/products";
import type { PaginatedResponse, Product } from "@/types";

// Largest page the products API will return (see backend products/list.ts).
const MAX_PAGE_SIZE = 60;

interface UseProductsOptions {
  category?: string;
  search?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
  /**
   * Load the whole matching catalog instead of a single page. The API caps a
   * page at 60 items, so this walks every page and returns them together.
   */
  all?: boolean;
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
  const {
    category,
    search,
    featured,
    page = 1,
    pageSize = 12,
    all = false,
  } = options;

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
          page: all ? 1 : page,
          pageSize: all ? MAX_PAGE_SIZE : pageSize,
        });

        const items = [...response.items];

        if (all) {
          for (
            let next = 2;
            next <= response.pagination.totalPages && !cancelled;
            next += 1
          ) {
            const more = await api.listProducts({
              category,
              search,
              featured,
              page: next,
              pageSize: MAX_PAGE_SIZE,
            });
            items.push(...more.items);
          }
        }

        if (cancelled) return;

        setProducts(items);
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
        const paginatedProducts = all
          ? filteredProducts
          : filteredProducts.slice(startIndex, startIndex + pageSize);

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
  }, [category, search, featured, page, pageSize, all, refetchIndex]);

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
