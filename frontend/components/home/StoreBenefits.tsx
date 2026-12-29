
"use client";

import { motion } from "framer-motion";
import {
  BadgeCheck,
  Clock3,
  House,
  ShoppingBasket,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

const benefits = [
 {
  icon: BadgeCheck,
  number: "01",
  title: "A store you can trust",
  description:
    "Shop everyday essentials from your neighbourhood store with confidence.",
  image: "/images/benefits/store-trust.png",
  imageAlt: "Sangameshwara Kiranam and General Store",
},
{
  icon: ShoppingBasket,
  number: "02",
  title: "Everyday essentials",
  description:
    "Discover groceries, packaged foods and household products in one place.",
  image: "/images/benefits/everyday-essentials.png",
  imageAlt: "Packaged grocery and household essentials",
},
  {
    icon: House,
    number: "03",
    title: "Flexible delivery",
    description:
      "Choose convenient home delivery or collect your order directly from our store.",
    image:
      "https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Shopping delivery and order fulfilment",
  },
  {
    icon: Clock3,
    number: "04",
    title: "Easy online ordering",
    description:
      "Browse products, manage your cart and place your shopping order with ease.",
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Convenient mobile online shopping",
  },
];

export default function StoreBenefits() {
  return (
    <section className="relative overflow-hidden bg-[#f2f7f1] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-green-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-emerald-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-[11px] font-extrabold tracking-[0.16em] text-green-800 shadow-sm">
            <Sparkles size={14} />
            THE SANGAMESHWARA EXPERIENCE
          </span>

          <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-green-950 sm:text-4xl lg:text-[2.7rem]">
            A better way to shop
            <span className="block text-green-700">
              for everyday essentials.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Your neighbourhood shopping experience, made simpler with
            convenient ordering, flexible collection and everyday essentials
            in one place.
          </p>
        </div>

        {/* Benefits cards */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.article
                key={benefit.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.08,
                }}
                whileHover={{ y: -6 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm transition-all duration-300 hover:border-green-300 hover:shadow-xl hover:shadow-green-950/10"
              >
                {/* Card image */}
                <div className="relative h-40 w-full overflow-hidden bg-green-50 sm:h-44">
                  <div
                    role="img"
                    aria-label={benefit.imageAlt}
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                    style={{
                      backgroundImage: `url("${benefit.image}")`,
                    }}
                  />

                  {/* Image overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-green-950/35 via-transparent to-transparent" />

                  {/* Card number */}
                  <span className="absolute left-4 top-4 rounded-full bg-green-800 px-4 py-2 text-sm font-extrabold text-white shadow-lg">
                    {benefit.number}
                  </span>
                </div>

                {/* Card content */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  {/* Icon */}
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-800 ring-1 ring-green-100 transition-all duration-300 group-hover:bg-green-800 group-hover:text-white group-hover:ring-green-800">
                    <Icon size={23} strokeWidth={1.9} />
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold tracking-tight text-green-950">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">
                    {benefit.description}
                  </p>

                  {/* Bottom accent */}
                  <div className="mt-6 flex items-center justify-between">
                    <div className="h-1 w-10 rounded-full bg-green-600 transition-all duration-300 group-hover:w-16" />

                    <ArrowUpRight
                      size={18}
                      className="text-green-700 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
