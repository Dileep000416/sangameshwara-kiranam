
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Minus,
  Plus,
  ShoppingCart,
  Package,
  ArrowUpRight,
  Check,
} from "lucide-react";

import type { Product } from "@/types";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";
import { ApiRequestError } from "@/lib/api";

type ProductCardProps = {
  product: Product;
};

const PLACEHOLDER_IMAGE = "/products/placeholder.svg";

export default function ProductCard({ product }: ProductCardProps) {
  const { cartItems, addToCart, increaseQuantity, decreaseQuantity } =
    useCart();

  const { showToast } = useToast();
  const [isBusy, setIsBusy] = useState(false);

  const cartItem = cartItems.find(
    (item) => item.productId === product.productId
  );

  const outOfStock = !product.inStock || product.stockQuantity <= 0;
  const showBrand =
    Boolean(product.brand) && product.brand !== "Demo Brand";

  const hasDiscount = product.originalPrice > product.price;
  const productUrl = `/products/detail?id=${encodeURIComponent(
    product.productId
  )}`;

  async function handleAdd() {
    if (outOfStock) {
      showToast("This product is currently out of stock.", "error");
      return;
    }

    setIsBusy(true);

    try {
      await addToCart(product);
      showToast(`${product.productName} added to cart`, "success");
    } catch (err) {
      showToast(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update cart.",
        "error"
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function handleIncrease() {
    setIsBusy(true);

    try {
      await increaseQuantity(product.productId);
    } catch (err) {
      showToast(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update cart.",
        "error"
      );
    } finally {
      setIsBusy(false);
    }
  }

  async function handleDecrease() {
    setIsBusy(true);

    try {
      await decreaseQuantity(product.productId);
    } catch (err) {
      showToast(
        err instanceof ApiRequestError
          ? err.message
          : "Unable to update cart.",
        "error"
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green-200 hover:shadow-lg hover:shadow-green-950/10">

      {/* Product image */}
      <Link
        href={productUrl}
        aria-label={`View ${product.productName}`}
        className="relative block overflow-hidden bg-gradient-to-br from-green-50 to-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-green-700"
      >
        <div className="relative aspect-square overflow-hidden p-4 sm:p-5">

          {hasDiscount && (
            <span className="absolute left-3 top-3 z-10 inline-flex items-center rounded-lg bg-green-900 px-2.5 py-1.5 text-[10px] font-extrabold tracking-wide text-white shadow-sm sm:text-xs">
              {product.discount}% OFF
            </span>
          )}

          {outOfStock && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/75 backdrop-blur-[2px]">
              <span className="rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-md">
                Out of stock
              </span>
            </div>
          )}

          <div className="relative h-full w-full overflow-hidden rounded-xl bg-white/80">
            <Image
              src={product.imageUrl || PLACEHOLDER_IMAGE}
              alt={product.productName}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain p-4 transition-transform duration-500 group-hover:scale-105 sm:p-5"
              unoptimized
            />
          </div>

          <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-green-800 opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <ArrowUpRight size={17} />
          </span>
        </div>
      </Link>

      {/* Product information */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">

        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-green-700 sm:text-[11px]">
            {product.categoryName}
          </p>

          {cartItem && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold text-green-800">
              <Check size={11} />
              In cart
            </span>
          )}
        </div>

        <Link href={productUrl} className="mt-2">
          <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-slate-900 transition-colors group-hover:text-green-800 sm:text-base">
            {product.productName}
          </h3>
        </Link>

        {showBrand ? (
          <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-500">
            {product.brand}
          </p>
        ) : (
          <div className="mt-1 h-4" />
        )}

        <div className="mt-2">
          <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600 sm:text-xs">
            {product.unit}
          </span>
        </div>

        {/* Price and cart controls */}
        <div className="mt-auto border-t border-slate-100 pt-3">

          <div className="flex min-h-12 items-center justify-between gap-2">

            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-lg font-extrabold tracking-tight text-green-900 sm:text-xl">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>

                {hasDiscount && (
                  <span className="text-xs font-medium text-slate-400 line-through">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </div>

              {hasDiscount && (
                <p className="mt-0.5 text-[10px] font-bold text-green-700">
                  You save ₹
                  {(product.originalPrice - product.price).toLocaleString(
                    "en-IN"
                  )}
                </p>
              )}
            </div>

            {/* Cart quantity controls */}
            {cartItem ? (
              <div className="flex h-10 shrink-0 items-center rounded-xl border border-green-200 bg-green-50 sm:h-11">

                <button
                  type="button"
                  onClick={handleDecrease}
                  disabled={isBusy}
                  aria-label={`Decrease quantity of ${product.productName}`}
                  className="flex h-full w-9 items-center justify-center rounded-l-xl text-green-800 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Minus size={15} strokeWidth={2.5} />
                </button>

                <span
                  aria-live="polite"
                  className="w-6 text-center text-sm font-bold text-green-950"
                >
                  {cartItem.quantity}
                </span>

                <button
                  type="button"
                  onClick={handleIncrease}
                  disabled={isBusy || outOfStock}
                  aria-label={`Increase quantity of ${product.productName}`}
                  className="flex h-full w-9 items-center justify-center rounded-r-xl text-green-800 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={15} strokeWidth={2.5} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleAdd}
                disabled={isBusy || outOfStock}
                aria-label={`Add ${product.productName} to cart`}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-green-800 px-3 text-white shadow-sm transition hover:bg-green-950 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300 sm:h-11 sm:px-4"
              >
                {outOfStock ? (
                  <Package size={16} />
                ) : (
                  <ShoppingCart size={16} />
                )}

                <span className="text-xs font-bold sm:text-sm">
                  {outOfStock ? "Unavailable" : "Add"}
                </span>
              </button>
            )}

          </div>
        </div>
      </div>
    </article>
  );
}
