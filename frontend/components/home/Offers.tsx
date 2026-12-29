
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const offers = [
  {
    id: "everyday-essentials",
    image: "/images/offers/everyday-essentials.png",
    alt: "Everyday grocery essentials including rice, atta, dal, cooking oil, tea and biscuits",
    href: "/products",
    label: "Shop everyday essentials",
  },
  {
    id: "store-specials",
    image: "/images/offers/store-specials.png",
    alt: "Packaged household and personal care essentials available in the store",
    href: "/offers",
    label: "Explore store specials",
  },
];

export default function Offers() {
  return (
    <section className="bg-[#f8fbf8] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section heading */}
        <div className="mb-9 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center rounded-full bg-green-100 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-green-800">
              Discover more
            </span>

            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Offers &amp; Deals
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
              Explore everyday essentials and discover more products for your
              home at Sangameshwara Kiranam &amp; General Store.
            </p>
          </div>

          <Link
            href="/offers"
            className="hidden shrink-0 items-center gap-2 text-sm font-semibold text-green-800 transition-colors hover:text-green-600 sm:inline-flex"
          >
            View all offers
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* Promotional banners */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {offers.map((offer) => (
            <Link
              key={offer.id}
              href={offer.href}
              aria-label={offer.label}
              className="group block overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
            >
              <div className="relative aspect-[3/2] w-full overflow-hidden sm:aspect-[16/9]">
                <Image
                  src={offer.image}
                  alt={offer.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile view all link */}
        <div className="mt-8 flex justify-center sm:hidden">
          <Link
            href="/offers"
            className="inline-flex items-center gap-2 rounded-full border border-green-700 px-6 py-3 text-sm font-semibold text-green-800 transition-colors hover:bg-green-700 hover:text-white"
          >
            View all offers
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
