
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Menu,
  Search,
  ShoppingCart,
  X,
  UserRound,
  Store,
  ChevronDown,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const navigationLinks = [
  { name: "Home", href: "/" },
  { name: "Products", href: "/products" },
  { name: "Categories", href: "/categories" },
  { name: "Offers", href: "/offers" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const router = useRouter();
  const { cartCount } = useCart();

  const {
    isAuthenticated,
    isLoading,
    isAdmin,
    mobileNumber,
    logout,
  } = useAuth();

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = searchValue.trim();

    router.push(
      query
        ? `/products?search=${encodeURIComponent(query)}`
        : "/products"
    );

    setMobileMenuOpen(false);
  }

  function handleLogout() {
    logout();
    setMobileMenuOpen(false);
    router.push("/");
  }

  const accountHref = isAdmin ? "/admin" : "/profile";
  const accountLabel = isAdmin ? "Admin Dashboard" : "My Account";

  return (
    <header className="sticky top-0 z-50 w-full bg-white shadow-sm">
      {/* Top information strip */}
      <div className="bg-[#14532d] text-white">
        <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-between gap-3 px-4 text-xs sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-medium">
            <Store size={14} />
            Quality essentials for every home
          </p>

          <Link
            href="/offers"
            className="hidden font-semibold text-green-100 transition hover:text-white sm:block"
          >
            Explore our offers →
          </Link>
        </div>
      </div>

      {/* Main header */}
      <div className="border-b border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-[76px] items-center gap-3">
            {/* Mobile menu */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-green-900 transition hover:bg-green-50 lg:hidden"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={23} /> : <Menu size={23} />}
            </button>

            {/* Brand */}
            <Link
              href="/"
              aria-label="Sangameshwara Kiranam home"
              className="flex shrink-0 items-center gap-2"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532d] text-white">
                <Store size={23} />
              </div>

              <div>
                <p className="text-base font-extrabold leading-tight tracking-tight text-[#14532d] sm:text-lg">
                  SANGAMESHWARA
                </p>

                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-slate-500 sm:text-[10px]">
                  Kiranam & General Store
                </p>
              </div>
            </Link>

            {/* Desktop search */}
            <form
              onSubmit={handleSearchSubmit}
              className="ml-auto hidden max-w-xl flex-1 lg:block"
            >
              <label htmlFor="desktop-product-search" className="sr-only">
                Search products
              </label>

              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="desktop-product-search"
                  type="search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search rice, groceries, household items..."
                  className="h-12 w-full rounded-xl border border-slate-200 bg-[#f8faf8] pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-100"
                />
              </div>
            </form>

            {/* Desktop account */}
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              {isLoading ? (
                <div className="h-10 w-24 animate-pulse rounded-xl bg-slate-100" />
              ) : isAuthenticated ? (
                <>
                  <Link
                    href={accountHref}
                    className="flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-800"
                  >
                    {isAdmin ? (
                      <LayoutDashboard size={19} />
                    ) : (
                      <UserRound size={20} />
                    )}
                    <span>{isAdmin ? "Admin Panel" : "My Account"}</span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <LogOut size={17} />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-800"
                >
                  <UserRound size={20} />
                  <span>Account</span>
                </Link>
              )}
            </div>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#14532d] px-3 text-white transition hover:bg-green-800 sm:px-4"
              aria-label={`Shopping cart, ${cartCount} items`}
            >
              <ShoppingCart size={20} />

              <span className="hidden text-sm font-semibold sm:inline">
                Cart
              </span>

              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[10px] font-extrabold text-green-900">
                {cartCount}
              </span>
            </Link>
          </div>

          {/* Mobile search */}
          <form onSubmit={handleSearchSubmit} className="pb-3 lg:hidden">
            <label htmlFor="mobile-product-search" className="sr-only">
              Search products
            </label>

            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                id="mobile-product-search"
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search for products..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-[#f8faf8] pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-600 focus:bg-white"
              />
            </div>
          </form>
        </div>
      </div>

      {/* Desktop navigation */}
      <nav
        className="hidden border-b border-slate-100 bg-white lg:block"
        aria-label="Main navigation"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-4 sm:px-6 lg:px-8">
          {navigationLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-12 items-center text-sm font-semibold text-slate-600 transition hover:text-green-800"
            >
              {link.name}
            </Link>
          ))}

          <Link
            href="/categories"
            className="ml-auto flex items-center gap-1 text-sm font-semibold text-green-800"
          >
            Browse categories
            <ChevronDown size={15} />
          </Link>
        </div>
      </nav>

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="border-b border-green-100 bg-white shadow-lg lg:hidden">
          <nav
            className="mx-auto max-w-7xl px-4 py-3 sm:px-6"
            aria-label="Mobile navigation"
          >
            <div className="space-y-1">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-700 transition hover:bg-green-50 hover:text-green-800"
                >
                  {link.name}
                </Link>
              ))}

              {!isLoading && (
                <>
                  {isAuthenticated ? (
                    <>
                      <Link
                        href={accountHref}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-green-800 hover:bg-green-50"
                      >
                        {isAdmin ? (
                          <LayoutDashboard size={18} />
                        ) : (
                          <UserRound size={18} />
                        )}
                        {accountLabel}
                      </Link>

                      {mobileNumber && (
                        <p className="px-3 py-1 text-xs text-slate-500">
                          Signed in as {mobileNumber}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50"
                      >
                        <LogOut size={18} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-green-50"
                    >
                      <UserRound size={18} />
                      My Account
                    </Link>
                  )}
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
