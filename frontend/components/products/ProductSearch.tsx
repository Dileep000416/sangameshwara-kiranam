"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ArrowUpDown,
  SlidersHorizontal,
  X,
  PackageCheck,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/Skeletons";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";

interface ProductSearchProps {
  initialCategoryId?: string;
  initialSearch?: string;
}

type SortOption = "recommended" | "price-low" | "price-high" | "name";

const PAGE_STEP = 24;

export default function ProductSearch({
  initialCategoryId,
  initialSearch,
}: ProductSearchProps) {
  const [searchInput, setSearchInput] = useState(initialSearch ?? "");
  const [selectedCategory, setSelectedCategory] = useState<
    string | undefined
  >(initialCategoryId);
  const [sortBy, setSortBy] = useState<SortOption>("recommended");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const debouncedSearch = useDebouncedValue(searchInput, 350);

  const { categories } = useCategories();

  const { products, isLoading, error, refetch } = useProducts({
    search: debouncedSearch || undefined,
    category: selectedCategory,
    all: true,
  });

  // The whole catalog is loaded so sorting and price filters cover every
  // product; only the rendering is paged. `visibleFor` remembers which
  // filter combination the count belongs to, so changing any filter starts
  // again from the first batch.
  const [visible, setVisible] = useState({ key: "", count: PAGE_STEP });

  const minimum = minPrice === "" ? undefined : Number(minPrice);
  const maximum = maxPrice === "" ? undefined : Number(maxPrice);

  const invalidPriceRange =
    (minimum !== undefined && (!Number.isFinite(minimum) || minimum < 0)) ||
    (maximum !== undefined && (!Number.isFinite(maximum) || maximum < 0)) ||
    (minimum !== undefined &&
      maximum !== undefined &&
      minimum > maximum);

  const filteredProducts = useMemo(() => {
    if (invalidPriceRange) return [];

    let result = [...products];

    if (minimum !== undefined) {
      result = result.filter((product) => product.price >= minimum);
    }

    if (maximum !== undefined) {
      result = result.filter((product) => product.price <= maximum);
    }

    if (inStockOnly) {
      result = result.filter(
        (product) => product.inStock && product.stockQuantity > 0
      );
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name":
        result.sort((a, b) =>
          a.productName.localeCompare(b.productName)
        );
        break;

      default:
        break;
    }

    return result;
  }, [
    products,
    minimum,
    maximum,
    invalidPriceRange,
    inStockOnly,
    sortBy,
  ]);

  const filterKey = [
    debouncedSearch,
    selectedCategory ?? "",
    minPrice,
    maxPrice,
    inStockOnly,
    sortBy,
  ].join("|");
  const visibleCount = visible.key === filterKey ? visible.count : PAGE_STEP;
  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remaining = filteredProducts.length - visibleProducts.length;

  const selectedCategoryName = categories.find(
    (category) => category.categoryId === selectedCategory
  )?.name;

  const hasFilters =
    searchInput.trim() !== "" ||
    selectedCategory !== undefined ||
    minPrice !== "" ||
    maxPrice !== "" ||
    inStockOnly;

  const clearFilters = () => {
    setSearchInput("");
    setSelectedCategory(undefined);
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortBy("recommended");
  };

  return (
    <div className="space-y-8">
      {/* Search section */}
      <section className="relative overflow-hidden rounded-3xl border border-green-100 bg-gradient-to-br from-white via-green-50/80 to-green-100/60 p-5 shadow-sm sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-green-200/30 blur-3xl" />

        <div className="relative">
          <div className="mb-5 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.15em] text-green-800">
              <PackageCheck size={14} />
              Easy everyday shopping
            </span>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
              Find what you need,
              <span className="text-green-700"> all in one place.</span>
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
              Search everyday groceries and household essentials from
              Sangameshwara Kiranam & General Store.
            </p>
          </div>

          <div className="relative max-w-3xl">
            <Search
              size={21}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-green-800"
              aria-hidden="true"
            />

            <input
              id="product-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search for rice, atta, cooking oil..."
              aria-label="Search products"
              className="h-14 w-full rounded-2xl border border-green-200 bg-white pl-12 pr-12 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:ring-4 focus:ring-green-100 sm:text-base"
            />

            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-green-50 hover:text-green-800"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Try searching by product name, category or brand.
          </p>
        </div>
      </section>

      {/* Category navigation */}
      {categories.length > 0 && (
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-green-700">
                Explore our collection
              </p>
              <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-950 sm:text-2xl">
                Shop by category
              </h2>
            </div>

            <span className="text-xs font-medium text-slate-500">
              {categories.length} categories
            </span>
          </div>

          <div
            className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Product categories"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory(undefined)}
              aria-pressed={!selectedCategory}
              className={`shrink-0 rounded-full px-5 py-3 text-sm font-bold transition ${
                !selectedCategory
                  ? "bg-green-900 text-white shadow-md shadow-green-950/15"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:bg-green-50 hover:text-green-900"
              }`}
            >
              All products
            </button>

            {categories.map((category) => (
              <button
                key={category.categoryId}
                type="button"
                onClick={() =>
                  setSelectedCategory(category.categoryId)
                }
                aria-pressed={selectedCategory === category.categoryId}
                className={`shrink-0 rounded-full px-5 py-3 text-sm font-bold transition ${
                  selectedCategory === category.categoryId
                    ? "bg-green-900 text-white shadow-md shadow-green-950/15"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:bg-green-50 hover:text-green-900"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Filter controls */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50 text-green-800">
              <SlidersHorizontal size={19} />
            </div>

            <div>
              <h2 className="font-bold text-slate-950">
                Refine your search
              </h2>
              <p className="text-xs text-slate-500">
                Narrow down your product choices
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-sm font-bold text-green-900 transition hover:bg-green-100"
          >
            {filtersOpen ? "Hide filters" : "Show filters"}
          </button>
        </div>

        {filtersOpen && (
          <div className="border-t border-slate-100 bg-slate-50/70 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
              <div>
                <label
                  htmlFor="min-price"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Minimum price (₹)
                </label>
                <input
                  id="min-price"
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  placeholder="No minimum"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label
                  htmlFor="max-price"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Maximum price (₹)
                </label>
                <input
                  id="max-price"
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  placeholder="No maximum"
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 transition hover:border-green-300">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(event) =>
                    setInStockOnly(event.target.checked)
                  }
                  className="h-4 w-4 accent-green-700"
                />
                <span className="text-sm font-semibold text-slate-700">
                  In-stock products only
                </span>
              </label>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasFilters && sortBy === "recommended"}
                className="min-h-12 rounded-xl border border-green-200 bg-green-50 px-4 text-sm font-bold text-green-900 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear all filters
              </button>
            </div>

            {invalidPriceRange && (
              <p className="mt-3 text-sm font-medium text-red-600">
                Enter valid non-negative prices. The minimum price
                cannot exceed the maximum price.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Results toolbar */}
      {!isLoading && !error && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-green-700">
                Your shopping list starts here
              </p>

              <h2 className="mt-1 text-xl font-extrabold text-slate-950">
                {selectedCategoryName || "Our products"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Showing{" "}
                <span className="font-bold text-green-800">
                  {filteredProducts.length}
                </span>{" "}
                {filteredProducts.length === 1 ? "product" : "products"}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown
                size={17}
                className="shrink-0 text-green-800"
                aria-hidden="true"
              />

              <label
                htmlFor="product-sort"
                className="shrink-0 text-sm font-semibold text-slate-600"
              >
                Sort by
              </label>

              <select
                id="product-sort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 sm:flex-none"
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <span className="text-xs font-semibold text-slate-500">
                Active filters:
              </span>

              {searchInput.trim() && (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900">
                  Search: {searchInput}
                </span>
              )}

              {selectedCategoryName && (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900">
                  {selectedCategoryName}
                </span>
              )}

              {minPrice !== "" && (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900">
                  Min: ₹{minPrice}
                </span>
              )}

              {maxPrice !== "" && (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900">
                  Max: ₹{maxPrice}
                </span>
              )}

              {inStockOnly && (
                <span className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-900">
                  In stock
                </span>
              )}

              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs font-bold text-green-800 hover:text-green-950"
              >
                <X size={14} />
                Clear
              </button>
            </div>
          )}
        </section>
      )}

      {/* Product results */}
      {isLoading ? (
        <ProductGridSkeleton count={12} />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : filteredProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:gap-5">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.productId}
                product={product}
              />
            ))}
          </div>

          {remaining > 0 && (
            <div className="flex flex-col items-center gap-3 pt-2">
              <p className="text-xs font-medium text-slate-500">
                Showing {visibleProducts.length} of {filteredProducts.length}{" "}
                products
              </p>

              <button
                type="button"
                onClick={() =>
                  setVisible({
                    key: filterKey,
                    count: visibleCount + PAGE_STEP,
                  })
                }
                className="rounded-xl border border-green-200 bg-white px-7 py-3 text-sm font-bold text-green-800 shadow-sm transition hover:border-green-300 hover:bg-green-50"
              >
                Show {Math.min(PAGE_STEP, remaining)} more
              </button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={Search}
          title="No products found"
          description={
            invalidPriceRange
              ? "Please check your minimum and maximum price range."
              : searchInput
                ? `We couldn't find any products matching "${searchInput}". Try another product name.`
                : "No products match the selected filters. Try adjusting your search."
          }
        />
      )}
    </div>
  );
}