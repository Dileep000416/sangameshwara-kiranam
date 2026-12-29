
"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import { ProductGridSkeleton } from "@/components/ui/Skeletons";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { useProducts } from "@/hooks/useProducts";

export default function FeaturedProducts() {
  const { products, isLoading, error, refetch } = useProducts({
    featured: true,
    page: 1,
  });

  return (
    <section
      id="products"
      aria-labelledby="featured-products-heading"
      className="bg-[#f7faf7] px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-9 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-green-800 shadow-sm">
              <Sparkles size={14} />
              Popular picks
            </div>

            <h2
              id="featured-products-heading"
              className="mt-4 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl lg:text-[2.7rem]"
            >
              Everyday essentials,
              <span className="block text-green-700">
                all in one place.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
              Discover everyday groceries, pantry favourites and household
              essentials at Sangameshwara Kiranam & General Store.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex min-h-12 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-green-800 px-5 text-sm font-bold text-white shadow-md shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-green-950"
          >
            View all products
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Products */}
        {isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : products.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No featured products yet"
            description="Check back soon, or explore our complete product collection."
            action={
              <Link
                href="/products"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-green-800 px-5 text-sm font-bold text-white transition hover:bg-green-950"
              >
                Browse all products
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <ProductCard
                key={product.productId}
                product={product}
              />
            ))}
          </div>
        )}

        {/* Bottom navigation */}
        {!isLoading && !error && products.length > 0 && (
          <div className="mt-9 flex justify-center">
            <Link
              href="/products"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-6 text-sm font-bold text-green-800 transition hover:border-green-700 hover:bg-green-50"
            >
              Explore the complete collection
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
