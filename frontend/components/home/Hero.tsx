
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShoppingBag,
  Truck,
  Store,
  Package,
  Sparkles,
} from "lucide-react";

const showcaseCategories = [
  {
    name: "Rice & Grains",
    image: "/images/categories/rice-grains.jpg",
  },
  {
    name: "Dals & Pulses",
    image: "/images/categories/dals-pulses.jpg",
  },
  {
    name: "Cooking Essentials",
    image: "/images/categories/cooking-essentials.jpg",
  },
  {
    name: "Snacks",
    image: "/images/categories/snacks.jpg",
  },
  {
    name: "Beverages",
    image: "/images/categories/beverages.jpg",
  },
  {
    name: "Household",
    image: "/images/categories/household.jpg",
  },
];

const shoppingBenefits = [
  {
    title: "Daily essentials",
    description: "For every home",
    icon: Package,
  },
  {
    title: "Store pickup",
    description: "Order & collect",
    icon: Store,
  },
  {
    title: "Home delivery",
    description: "Convenient ordering",
    icon: Truck,
  },
];

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-white via-green-50 to-emerald-100">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-green-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-emerald-300/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-8 lg:py-20">
        {/* Hero content */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/90 px-4 py-2 text-xs font-bold text-green-800 shadow-sm">
            <CheckCircle2 size={16} className="text-green-700" />
            Your trusted local Kiranam store
          </div>

          <h1 className="mt-6 max-w-2xl text-[2.5rem] font-extrabold leading-[1.12] tracking-tight text-green-950 sm:mt-7 sm:text-5xl lg:text-[4.1rem]">
            Everyday essentials,
            <span className="mt-2 block text-green-700">
              all in one place.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:mt-6 sm:text-lg">
            From groceries and packaged foods to household and personal care
            essentials, find what your home needs at Sangameshwara Kiranam
            &amp; General Store.
          </p>

          {/* CTA buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row">
            <Link
              href="/products"
              className="inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-green-800 px-7 text-sm font-bold text-white shadow-lg shadow-green-900/20 transition duration-300 hover:-translate-y-1 hover:bg-green-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
            >
              <ShoppingBag size={19} />
              Shop Products
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/categories"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border border-green-800 bg-white px-7 text-sm font-bold text-green-900 transition duration-300 hover:-translate-y-1 hover:bg-green-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
            >
              Browse Categories
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Shopping benefits */}
          <div className="mt-9 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-3">
            {shoppingBenefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="flex items-center gap-3 rounded-xl border border-green-100 bg-white/90 p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-green-50 text-green-800">
                    <Icon size={21} />
                  </div>

                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {benefit.title}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {benefit.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category showcase */}
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-3 rounded-[2.5rem] bg-green-300/20 blur-2xl sm:-inset-4" />

          <div className="relative overflow-hidden rounded-[1.75rem] border border-green-700/30 bg-gradient-to-br from-green-800 via-green-900 to-green-950 p-4 shadow-2xl shadow-green-950/20 sm:rounded-[2rem] sm:p-7">
            {/* Decorative circles */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/10" />

            <div className="relative">
              {/* Showcase heading */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-green-200">
                    Sangameshwara
                  </p>
                  <p className="mt-1 text-xs text-green-100/70">
                    Kiranam &amp; General Store
                  </p>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-yellow-300 px-3 py-2 text-[10px] font-extrabold text-green-950 sm:px-4 sm:text-xs">
                  <Sparkles size={14} />
                  Daily essentials
                </span>
              </div>

              <h2 className="mt-6 max-w-sm text-2xl font-extrabold leading-tight text-white sm:mt-7 sm:text-3xl">
                Everything your home needs,
                <span className="block text-green-300">
                  conveniently together.
                </span>
              </h2>

              <p className="mt-2 text-sm text-green-100/80">
                Explore our everyday shopping categories
              </p>

              {/* Category image grid */}
              <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-3">
                {showcaseCategories.map((category) => (
                  <Link
                    key={category.name}
                    href="/categories"
                    aria-label={`Explore ${category.name} category`}
                    className="group overflow-hidden rounded-xl border border-white/15 bg-white p-2 text-center shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-yellow-300 sm:rounded-2xl sm:p-2.5"
                  >
                    <div className="relative aspect-[1.15/1] overflow-hidden rounded-lg bg-green-50 sm:aspect-square sm:rounded-xl">
                      <Image
                        src={category.image}
                        alt={`${category.name} products`}
                        fill
                        sizes="(max-width: 640px) 42vw, 150px"
                        className="object-cover transition duration-500 group-hover:scale-110"
                      />
                    </div>

                    <p className="mt-2 truncate text-[11px] font-bold text-green-950 sm:text-xs">
                      {category.name}
                    </p>
                  </Link>
                ))}
              </div>

              {/* Bottom information */}
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/15 bg-white/10 p-3.5 sm:p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white">
                  <ShoppingBag size={22} />
                </div>

                <div>
                  <p className="text-sm font-bold text-white">
                    Your everyday shopping destination
                  </p>
                  <p className="mt-1 text-xs leading-5 text-green-200">
                    Groceries, packaged foods and household essentials.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
