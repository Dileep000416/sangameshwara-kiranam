
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import ProductCard from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/Skeletons";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { useProducts } from "@/hooks/useProducts";
import { useCategories } from "@/hooks/useCategories";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  ChevronRight,
  Tag,
} from "lucide-react";

type SortOption = "discount" | "price-low" | "price-high";

export default function OffersPage() {
  const { products, isLoading, error, refetch } = useProducts({
    page: 1,
    pageSize: 60,
  });

  const { categories } = useCategories();

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("discount");

  const deals = useMemo(() => {
    let result = products.filter(
      (product) => product.discount > 0 && product.active
    );

    if (selectedCategory !== "all") {
      result = result.filter(
        (product) => product.categoryId === selectedCategory
      );
    }

    switch (sortBy) {
      case "discount":
        result.sort((a, b) => b.discount - a.discount);
        break;

      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
    }

    return result;
  }, [products, selectedCategory, sortBy]);

  const totalDeals = products.filter(
    (product) => product.discount > 0 && product.active
  ).length;

  const bestDiscount = products.reduce(
    (highest, product) =>
      product.active && product.discount > highest
        ? product.discount
        : highest,
    0
  );

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <Navbar />

      {/* Breadcrumb */}
      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-xs font-medium text-slate-500 sm:px-6 lg:px-8">
          <Link href="/" className="transition hover:text-green-800">
            Home
          </Link>
          <ChevronRight size={14} />
          <span className="font-semibold text-green-800">Offers</span>
        </div>
      </div>

      {/* Offers Hero */}
      <section className="px-4 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="relative overflow-hidden rounded-2xl border border-green-100 bg-gradient-to-r from-green-50 via-white to-emerald-50 px-5 py-8 sm:px-9 sm:py-10">
            <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-green-200/40 blur-3xl" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-green-800">
                  <BadgePercent size={15} />
                  Special offers
                </div>

                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
                  Deals you&apos;ll love.
                  <span className="block text-green-700">
                    Savings for every home.
                  </span>
                </h1>

                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
                  Explore discounted groceries, packaged foods and
                  household essentials at Sangameshwara Kiranam
                  &amp; General Store.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-green-800">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={15} />
                    Everyday essentials
                  </span>

                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={15} />
                    Convenient shopping
                  </span>
                </div>
              </div>

              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center self-start rounded-full bg-green-100 sm:h-36 sm:w-36">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-800 text-white shadow-lg sm:h-28 sm:w-28">
                  <div className="text-center">
                    <BadgePercent size={30} className="mx-auto sm:size-9" />

                    <span className="mt-1 block text-xs font-extrabold uppercase tracking-wider">
                      {isLoading
                        ? "Loading"
                        : bestDiscount > 0
                          ? `Up to ${bestDiscount}% off`
                          : "Save more"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Shortcuts */}
      <section className="px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-green-950">
                Shop offers by category
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Find deals on your favourite essentials.
              </p>
            </div>

            <Link
              href="/categories"
              className="hidden items-center gap-1 text-sm font-semibold text-green-800 transition hover:text-green-950 sm:inline-flex"
            >
              All categories
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              aria-pressed={selectedCategory === "all"}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                selectedCategory === "all"
                  ? "border-green-800 bg-green-800 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:bg-green-50"
              }`}
            >
              All offers
            </button>

            {categories.map((category) => (
              <button
                key={category.categoryId}
                type="button"
                onClick={() => setSelectedCategory(category.categoryId)}
                aria-pressed={selectedCategory === category.categoryId}
                className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition ${
                  selectedCategory === category.categoryId
                    ? "border-green-800 bg-green-800 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-green-300 hover:bg-green-50"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Deals Toolbar and Products */}
      <section className="px-4 pb-14 pt-5 sm:px-6 sm:pb-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-5 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Tag size={18} className="text-green-700" />

                <h2 className="text-lg font-extrabold text-green-950">
                  Today&apos;s offers
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {isLoading
                  ? "Finding available deals..."
                  : error
                    ? "Offers are temporarily unavailable."
                    : `Showing ${deals.length} of ${totalDeals} discounted products`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <ArrowDownWideNarrow
                size={18}
                className="shrink-0 text-slate-500"
              />

              <label
                htmlFor="offers-sort"
                className="shrink-0 text-sm font-medium text-slate-600"
              >
                Sort by
              </label>

              <select
                id="offers-sort"
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
                className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100 sm:flex-none"
              >
                <option value="discount">Highest discount</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={refetch} />
          ) : deals.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {deals.map((product) => (
                  <ProductCard
                    key={product.productId}
                    product={product}
                  />
                ))}
              </div>

              <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl border border-green-100 bg-white px-5 py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-800">
                  <CheckCircle2 size={24} />
                </div>

                <h3 className="text-lg font-bold text-green-950">
                  Looking for more essentials?
                </h3>

                <p className="max-w-md text-sm leading-6 text-slate-500">
                  Explore our complete collection of groceries and
                  household products.
                </p>

                <Link
                  href="/products"
                  className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-900"
                >
                  Browse all products
                  <ArrowRight size={17} />
                </Link>
              </div>
            </>
          ) : (
            <EmptyState
              icon={Tag}
              title={
                selectedCategory === "all"
                  ? "No offers available right now"
                  : "No offers in this category"
              }
              description="Explore other categories or browse our complete product collection."
            />
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
