"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, ShoppingBag } from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { useCategories } from "@/hooks/useCategories";
import type { Category } from "@/types";

// Customer-facing category browser. (The admin category manager lives at
// /admin/categories and is a separate, login-protected page.)
export default function CategoriesPage() {
  const { categories, isLoading } = useCategories();

  // Group by the category's parent group, keeping the store's sort order
  // both for the groups and for the categories inside each one.
  const groups = useMemo(() => {
    const byGroup = new Map<string, Category[]>();

    for (const category of categories) {
      const group = category.parentGroup || "Other";
      byGroup.set(group, [...(byGroup.get(group) ?? []), category]);
    }

    return Array.from(byGroup.entries());
  }, [categories]);

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <Navbar />

      <div className="border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-xs font-medium text-slate-500 sm:px-6 lg:px-8">
          <Link href="/" className="transition hover:text-green-800">
            Home
          </Link>
          <ChevronRight size={14} />
          <span className="font-semibold text-green-800">Categories</span>
        </div>
      </div>

      <section className="bg-gradient-to-br from-green-950 via-green-900 to-green-800 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-green-300">
            Shop by category
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Find what you need, faster
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-green-100 sm:text-base">
            Pick a category to see every product we stock in it.
          </p>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-12">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[4/5] animate-pulse rounded-2xl bg-white"
                />
              ))}
            </div>
          ) : (
            groups.map(([group, items]) => (
              <div key={group}>
                <div className="mb-5 flex items-end justify-between gap-3">
                  <h2 className="text-xl font-extrabold text-green-950 sm:text-2xl">
                    {group}
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    {items.length}{" "}
                    {items.length === 1 ? "category" : "categories"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
                  {items.map((category) => (
                    <Link
                      key={category.categoryId}
                      href={`/products?category=${encodeURIComponent(
                        category.categoryId
                      )}`}
                      className="group overflow-hidden rounded-2xl border border-slate-100 bg-white p-2.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-xl hover:shadow-green-950/10 sm:p-3"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-green-50">
                        {category.imageUrl ? (
                          <Image
                            src={category.imageUrl}
                            alt={category.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                            unoptimized
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-green-700">
                            <ShoppingBag size={36} />
                          </div>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2 px-1 pb-1 pt-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-extrabold text-green-950 transition-colors group-hover:text-green-700 sm:text-base">
                            {category.name}
                          </h3>
                          {category.description && (
                            <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-slate-500 sm:text-xs">
                              {category.description}
                            </p>
                          )}
                        </div>

                        <ArrowRight
                          size={16}
                          className="mt-0.5 shrink-0 text-green-700 transition-transform group-hover:translate-x-0.5"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
