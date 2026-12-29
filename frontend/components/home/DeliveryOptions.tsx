
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock3,
  House,
  MapPin,
  ShoppingBag,
  Store,
} from "lucide-react";

const deliveryOptions = [
  {
    icon: Store,
    title: "Store Pickup",
    eyebrow: "COLLECT AT YOUR CONVENIENCE",
    description:
      "Shop online and collect your order directly from Sangameshwara Kiranam & General Store.",
    image: "/images/delivery/store-pickup.png",
    imageAlt: "Grocery shopping bags ready for collection at a store counter",
    points: [
      "Convenient collection from the store",
      "Order your essentials online",
      "No home delivery required",
    ],
    info: "Store collection",
    infoIcon: MapPin,
    theme: "light",
  },
  {
    icon: House,
    title: "Home Delivery",
    eyebrow: "EVERYDAY ESSENTIALS AT YOUR DOOR",
    description:
      "Get your everyday groceries and household essentials delivered conveniently to your doorstep.",
    image: "/images/delivery/home-delivery.png",
    imageAlt: "Grocery delivery person bringing shopping bags to a customer's home",
    points: [
      "Convenient doorstep delivery",
      "Shop from the comfort of your home",
      "Availability based on your location",
    ],
    info: "Doorstep convenience",
    infoIcon: Clock3,
    theme: "dark",
  },
];

export default function DeliveryOptions() {
  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">

        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-4 py-2 text-[11px] font-extrabold tracking-[0.18em] text-green-800">
            SHOP YOUR WAY
          </span>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-green-950 sm:text-4xl lg:text-[42px]">
            Shopping made convenient,
            <span className="block text-green-700">
              delivered your way.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Choose how you would like to receive your everyday
            essentials. Shop online and select the option that
            works best for you.
          </p>
        </div>

        {/* Delivery cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-2 lg:gap-7">
          {deliveryOptions.map((option, index) => {
            const Icon = option.icon;
            const InfoIcon = option.infoIcon;
            const dark = option.theme === "dark";

            return (
              <motion.article
                key={option.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.12,
                }}
                whileHover={{ y: -5 }}
                className={`group overflow-hidden rounded-[28px] border shadow-sm transition-shadow duration-300 hover:shadow-xl ${
                  dark
                    ? "border-green-900 bg-gradient-to-br from-green-950 to-green-800"
                    : "border-green-100 bg-gradient-to-br from-white to-green-50"
                }`}
              >
                {/* Actual photograph */}
                <div className="relative h-56 overflow-hidden sm:h-72">
                  <Image
                    src={option.image}
                    alt={option.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={`object-cover transition-transform duration-700 group-hover:scale-105 ${
                    index === 1 ? "object-top" : "object-center"
                  }`}
                    priority={index === 0}
                  />

                  {/* Image overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/5" />

                  {/* Image label */}
                  <div className="absolute bottom-5 left-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-green-950 shadow-lg backdrop-blur-sm">
                      <Icon size={15} />
                      {option.title}
                    </span>
                  </div>
                </div>

                {/* Card content */}
                <div className="p-7 sm:p-9">
                  <p
                    className={`text-[10px] font-extrabold tracking-[0.18em] sm:text-xs ${
                      dark ? "text-green-300" : "text-green-700"
                    }`}
                  >
                    {option.eyebrow}
                  </p>

                  <h3
                    className={`mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl ${
                      dark ? "text-white" : "text-green-950"
                    }`}
                  >
                    {option.title}
                  </h3>

                  <p
                    className={`mt-3 max-w-lg text-sm leading-7 sm:text-base ${
                      dark ? "text-green-100/80" : "text-slate-600"
                    }`}
                  >
                    {option.description}
                  </p>

                  {/* Features */}
                  <ul className="mt-7 space-y-4">
                    {option.points.map((point) => (
                      <li
                        key={point}
                        className={`flex items-start gap-3 text-sm ${
                          dark ? "text-green-50" : "text-slate-700"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                            dark
                              ? "bg-green-400/20 text-green-200"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          <Check size={13} strokeWidth={3} />
                        </span>

                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Information badge */}
                  <div className="mt-8">
                    <span
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold ${
                        dark
                          ? "bg-white/10 text-green-100"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      <InfoIcon size={15} />
                      {option.info}
                    </span>
                  </div>

                  {/* Shopping CTA */}
                  <Link
                    href="/products"
                    className={`mt-8 inline-flex items-center gap-3 rounded-xl px-6 py-3.5 text-sm font-bold transition ${
                      dark
                        ? "bg-white text-green-950 hover:bg-green-50"
                        : "bg-green-800 text-white hover:bg-green-950"
                    }`}
                  >
                    Start shopping
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Availability note */}
        <div className="mt-8 rounded-2xl border border-green-100 bg-green-50 px-5 py-5 text-center sm:px-8">
          <div className="flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
            <ShoppingBag size={19} className="text-green-800" />

            <p className="text-sm font-semibold leading-6 text-green-950">
              Delivery availability and service areas will be
              confirmed during checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
