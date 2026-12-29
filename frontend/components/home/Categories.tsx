
"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShoppingBag, Sparkles } from "lucide-react";

import { useCategories } from "@/hooks/useCategories";
import { CategoryCardSkeleton } from "@/components/ui/Skeletons";

export default function Categories() {
  const { categories, isLoading, error } = useCategories();

  return (
    <section className="relative overflow-hidden bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div className="pointer-events-none absolute -right-32 top-20 h-72 w-72 rounded-full bg-green-50 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3.5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-green-800">
              <Sparkles size={14} />
              Explore our collection
            </div>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl lg:text-[2.75rem]">
              Everything for your home,
              <span className="block text-green-700">
                organised by category.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Discover groceries, packaged foods and everyday essentials
              across our carefully organised product collections.
            </p>
          </div>

          <Link
            href="/categories"
            className="group inline-flex min-h-12 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-green-900 px-5 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition duration-300 hover:-translate-y-0.5 hover:bg-green-800 sm:self-auto"
          >
            View all categories
            <ArrowRight
              size={17}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Category cards */}
        {error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
            {isLoading
              ? Array.from({ length: 10 }).map((_, index) => (
                  <CategoryCardSkeleton key={index} />
                ))
              : categories.slice(0, 10).map((category) => (
                  <Link
                    key={category.categoryId}
                    href={`/products?category=${encodeURIComponent(category.categoryId)}`}
                    className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl hover:shadow-green-950/10 sm:rounded-3xl sm:p-3"
                  >
                    {/* Category image */}
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-green-50 sm:rounded-2xl">
                      {category.imageUrl ? (
                        <Image
                          src={category.imageUrl}
                          alt={category.name}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-green-700">
                          <ShoppingBag size={38} />
                        </div>
                      )}

                      <div className="absolute inset-0 bg-gradient-to-t from-green-950/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    </div>

                    {/* Category details */}
                    <div className="flex items-center justify-between gap-2 px-1 pb-1 pt-3 sm:px-1.5 sm:pt-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-extrabold text-green-950 transition-colors group-hover:text-green-700 sm:text-base">
                          {category.name}
                        </h3>

                        <p className="mt-1 text-[11px] font-medium text-slate-400 sm:text-xs">
                          Explore collection
                        </p>
                      </div>

                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-50 text-green-800 transition-all duration-300 group-hover:bg-green-800 group-hover:text-white sm:h-9 sm:w-9">
                        <ArrowRight size={16} />
                      </span>
                    </div>
                  </Link>
                ))}
          </div>
        )}

        {/* Bottom promotional strip */}
        {!isLoading && !error && categories.length > 0 && (
          <div className="mt-9 flex flex-col items-start justify-between gap-4 rounded-2xl border border-green-100 bg-green-50/80 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-900 text-white">
                <ShoppingBag size={21} />
              </div>

              <div>
                <p className="text-sm font-extrabold text-green-950">
                  Your everyday shopping starts here
                </p>
                <p className="mt-1 text-xs text-green-800">
                  Find the essentials your home needs, all in one place.
                </p>
              </div>
            </div>

            <Link
              href="/products"
              className="group inline-flex items-center gap-2 text-sm font-extrabold text-green-900 transition hover:text-green-700"
            >
              Explore products
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
