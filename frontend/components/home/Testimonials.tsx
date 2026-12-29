
"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Star, Quote, MessageCircle } from "lucide-react";

const testimonials = [
  {
    name: "Customer One",
    location: "Local customer",
    initials: "C1",
    image: "/images/testimonials/convenient-shopping.png",
    imageAlt: "Customer browsing grocery products on a smartphone",
    review:
      "A convenient way to explore everyday groceries and household essentials. The online shopping experience makes browsing simple.",
  },
  {
    name: "Customer Two",
    location: "Local customer",
    initials: "C2",
    image: "/images/testimonials/flexible-collection.png",
    imageAlt: "Customer collecting a packaged grocery order",
    review:
      "Having the option to choose store pickup or home delivery makes everyday shopping more convenient.",
  },
  {
    name: "Customer Three",
    location: "Local customer",
    initials: "C3",
    image: "/images/testimonials/easy-shopping.png",
    imageAlt: "Customer shopping for groceries using a mobile phone",
    review:
      "A simple and easy-to-use shopping experience. I can browse different product categories in one place.",
  },
];

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-[#f3f9f4] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div
        aria-hidden="true"
        className="absolute -left-28 top-20 h-72 w-72 rounded-full bg-green-200/30 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white px-4 py-2 text-[11px] font-extrabold tracking-[0.18em] text-green-800">
            <MessageCircle size={14} />
            CUSTOMER EXPERIENCE
          </span>

          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-green-950 sm:text-4xl lg:text-[42px]">
            Shopping that feels
            <span className="block text-green-700">
              simple and convenient.
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            We&apos;re building a better everyday shopping experience
            for our local community.
          </p>

          <p className="mt-3 text-xs font-medium text-green-700">
            Sample testimonials — replace with verified customer feedback before launch.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
          {testimonials.map((item, index) => (
            <motion.article
              key={item.initials}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: index * 0.1,
              }}
              whileHover={{ y: -6 }}
              className="group overflow-hidden rounded-3xl border border-green-100 bg-white shadow-sm transition-all duration-300 hover:border-green-200 hover:shadow-xl hover:shadow-green-950/10"
            >
              <div className="relative h-52 overflow-hidden sm:h-60">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-green-950/30 via-transparent to-transparent" />

                <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-green-900 shadow-sm backdrop-blur-sm">
                  0{index + 1} / 03
                </span>
              </div>

              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        fill="currentColor"
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>

                  <Quote
                    size={27}
                    className="text-green-200 transition-colors group-hover:text-green-500"
                  />
                </div>

                <p className="mt-6 min-h-[112px] text-sm leading-7 text-slate-600">
                  &ldquo;{item.review}&rdquo;
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-green-50 pt-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-sm font-extrabold text-green-800">
                    {item.initials}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-green-950">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {item.location}
                    </p>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
