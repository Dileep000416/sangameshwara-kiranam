
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Clock3,
  MapPin,
  Phone,
  Store,
  Navigation,
} from "lucide-react";
import { storeInfo } from "@/data/store";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Offers & Deals", href: "/offers" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

const shoppingLinks = [
  { label: "Rice & Grains", href: "/categories" },
  { label: "Dals & Pulses", href: "/categories" },
  { label: "Snacks & Biscuits", href: "/categories" },
  { label: "Personal Care", href: "/categories" },
  { label: "Household Essentials", href: "/categories" },
  { label: "My Cart", href: "/cart" },
];

const fullAddress = [
  storeInfo.address.line1,
  storeInfo.address.line2,
  storeInfo.address.area,
  storeInfo.address.city,
  storeInfo.address.state,
  storeInfo.address.pincode,
].filter(Boolean).join(", ");

const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  fullAddress
)}`;

export default function Footer() {
  return (
    <footer className="overflow-hidden bg-[#073D25] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8 lg:pt-20">

        {/* Store branding */}
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">

          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-green-900">
                <Store size={30} strokeWidth={1.8} />
              </span>

              <span>
                <span className="block text-lg font-extrabold tracking-tight sm:text-xl">
                  SANGAMESHWARA
                </span>
                <span className="mt-1 block text-[10px] font-semibold tracking-[0.19em] text-green-200">
                  KIRANAM & GENERAL STORE
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-green-100/80">
              {storeInfo.description} Your neighbourhood destination
              for everyday shopping and household essentials.
            </p>

            <a
              href={`tel:${storeInfo.phone}`}
              aria-label="Call Sangameshwara store"
              className="mt-7 inline-flex items-center gap-3"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-green-100 transition hover:bg-white hover:text-green-900">
                <Phone size={19} />
              </span>
              <span className="text-sm font-semibold text-white">
                {storeInfo.phone}
              </span>
            </a>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-extrabold tracking-wide text-white">
              Quick Links
            </h3>

            <ul className="mt-6 space-y-4">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-green-100/75 transition hover:text-white"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Shopping categories */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-extrabold tracking-wide text-white">
              Shopping
            </h3>

            <ul className="mt-6 space-y-4">
              {shoppingLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-green-100/75 transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Store location with image */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-extrabold tracking-wide text-white">
              Visit Our Store
            </h3>

            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-white/5">

              {/* Store photograph */}
              <div className="relative h-48 overflow-hidden">
                <Image
                  src="/images/benefits/store-trust.png"
                  alt="Sangameshwara Kiranam and General Store"
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-green-950/60 to-transparent" />

                <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-green-900">
                  <Store size={14} />
                  Your neighbourhood store
                </span>
              </div>

              {/* Store details */}
              <div className="space-y-5 p-5">

                <div className="flex items-start gap-3">
                  <MapPin
                    size={19}
                    className="mt-1 shrink-0 text-green-300"
                  />

                  <div>
                    <p className="text-sm font-bold text-white">
                      Store Address
                    </p>

                    <p className="mt-2 text-sm leading-6 text-green-100/75">
                      {fullAddress}
                    </p>

                    <p className="mt-1 text-xs text-green-200">
                      {storeInfo.landmark}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock3
                    size={19}
                    className="mt-1 shrink-0 text-green-300"
                  />

                  <div>
                    <p className="text-sm font-bold text-white">
                      Opening Hours
                    </p>
                    <p className="mt-1 text-sm text-green-100/75">
                      Monday – Friday: {storeInfo.hours.weekdays}
                    </p>
                    <p className="mt-1 text-sm text-green-100/75">
                      Saturday – Sunday: {storeInfo.hours.weekend}
                    </p>
                  </div>
                </div>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-green-400"
                >
                  <Navigation size={17} />
                  Get Directions
                  <ArrowUpRight size={16} />
                </a>

              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom footer */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-center sm:px-6 md:flex-row md:text-left lg:px-8">

          <p className="text-xs leading-6 text-green-100/65">
            © {new Date().getFullYear()} {storeInfo.name}.
            All rights reserved.
          </p>

          <p className="text-xs text-green-100/65">
            Made with care for your everyday shopping.
          </p>
        </div>
      </div>
    </footer>
  );
}
