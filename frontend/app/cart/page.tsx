
"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  ShoppingCart,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import CartItem from "@/components/cart/CartItem";
import CartSummary from "@/components/cart/CartSummary";
import { CartItemSkeleton } from "@/components/ui/Skeletons";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { cartItems, cartCount, isLoading } = useCart();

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
          <span className="font-semibold text-green-800">Shopping Cart</span>
        </div>
      </div>

      {/* Cart Hero */}
      <section className="border-b border-green-100 bg-gradient-to-r from-green-50 via-white to-emerald-50 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-700">
              Your shopping basket
            </p>

            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl">
              Shopping Cart
            </h1>

            <p className="mt-2 text-sm text-slate-600">
              Review your selected products before placing your order.
            </p>
          </div>

          {!isLoading && cartItems.length > 0 && (
            <div className="flex w-fit items-center gap-3 rounded-xl border border-green-100 bg-white px-4 py-3 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100 text-green-800">
                <ShoppingCart size={20} />
              </div>

              <div>
                <p className="text-lg font-extrabold text-green-950">
                  {cartCount}
                </p>
                <p className="text-xs text-slate-500">
                  {cartCount === 1 ? "Item" : "Items"} in cart
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Cart Content */}
      <section className="px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {isLoading ? (
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
              <div className="space-y-4">
                <CartItemSkeleton />
                <CartItemSkeleton />
                <CartItemSkeleton />
              </div>

              <div className="h-80 animate-pulse rounded-2xl bg-green-50" />
            </div>
          ) : cartItems.length === 0 ? (
            /* Empty Cart */
            <div className="mx-auto max-w-xl rounded-3xl border border-green-100 bg-white px-6 py-14 text-center shadow-sm sm:px-10">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-800">
                <ShoppingBag size={34} />
              </div>

              <h2 className="mt-6 text-2xl font-extrabold text-green-950">
                Your cart is waiting!
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
                You haven&apos;t added any products yet. Explore our collection
                and find everything you need for your home.
              </p>

              <Link
                href="/products"
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-green-800 px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-900"
              >
                <ShoppingBag size={17} />
                Start shopping
              </Link>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <Link
                  href="/categories"
                  className="text-sm font-semibold text-green-800 transition hover:text-green-950"
                >
                  Explore product categories
                </Link>
              </div>
            </div>
          ) : (
            /* Filled Cart */
            <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
              {/* Cart Products */}
              <div>
                <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-green-950 sm:text-2xl">
                      Your selected products
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                      Manage quantities or remove products from your cart.
                    </p>
                  </div>

                  <Link
                    href="/products"
                    className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-green-800 transition hover:text-green-950"
                  >
                    <ArrowLeft size={16} />
                    Continue shopping
                  </Link>
                </div>

                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <CartItem
                      key={item.productId}
                      item={item}
                    />
                  ))}
                </div>

                {/* Shopping Assurance */}
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50/70 p-4">
                  <ShieldCheck
                    size={21}
                    className="mt-0.5 shrink-0 text-green-800"
                  />

                  <div>
                    <p className="text-sm font-bold text-green-950">
                      Shop with confidence
                    </p>

                    <p className="mt-1 text-xs leading-5 text-slate-600">
                      Review your order and choose home delivery or store
                      pickup during checkout.
                    </p>
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:sticky lg:top-24">
                <CartSummary />
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
}
