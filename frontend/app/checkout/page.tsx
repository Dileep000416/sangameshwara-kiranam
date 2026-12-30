
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  Store,
  Truck,
  User,
  Wallet,
} from "lucide-react";

import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import { useCart } from "@/context/CartContext";
import { api } from "@/lib/api";
import { ApiRequestError } from "@/lib/api";
import { storeInfo } from "@/data/store";

type FulfillmentType = "delivery" | "pickup";

type OrderResult = {
  orderId: string;
  whatsappUrl: string | null;
};

const FREE_DELIVERY_THRESHOLD = 500;
const DELIVERY_FEE = 30;

// Stored as the order's address for pickup orders so the admin order list
// and the WhatsApp message both read sensibly.
const PICKUP_ADDRESS = "Store pickup - customer will collect from the store";

export default function CheckoutPage() {
  const { cartItems, cartTotal, clearCart } = useCart();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>("delivery");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<OrderResult | null>(null);

  const deliveryFee = useMemo(() => {
    if (fulfillmentType === "pickup") return 0;
    return cartTotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  }, [cartTotal, fulfillmentType]);

  const estimatedTotal = cartTotal + deliveryFee;

  const formattedAddress = [
    storeInfo.address.line1,
    storeInfo.address.line2,
    storeInfo.address.area,
    storeInfo.address.city,
    storeInfo.address.state,
    storeInfo.address.pincode,
  ].join(", ");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your cart is empty. Please add products before checkout.");
      return;
    }

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const isPickup = fulfillmentType === "pickup";

    if (!isPickup && !address.trim()) {
      setError("Please enter your delivery address.");
      return;
    }

    setIsSubmitting(true);

    // Open the WhatsApp tab now, while we are still inside the click that
    // submitted the form. Browsers (mobile Safari especially) block a tab
    // opened after an awaited network call, so the tab is opened blank first
    // and pointed at WhatsApp once the order has been saved.
    const whatsappWindow = window.open("", "_blank");

    try {
      const response = await api.createGuestOrder({
        name: name.trim(),
        mobileNumber: `+91${phone}`,
        fulfillmentType,
        address: isPickup ? PICKUP_ADDRESS : address.trim(),
        ...(!isPickup && landmark.trim() ? { landmark: landmark.trim() } : {}),
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      });

      setResult({
        orderId: String(response.order.orderId),
        whatsappUrl: response.whatsappUrl,
      });

      clearCart();

      if (response.whatsappUrl) {
        if (whatsappWindow) {
          whatsappWindow.opener = null;
          whatsappWindow.location.href = response.whatsappUrl;
        } else {
          // Pop-up blocked outright: send this tab to WhatsApp instead.
          window.location.href = response.whatsappUrl;
        }
      } else {
        whatsappWindow?.close();
      }
    } catch (err) {
      whatsappWindow?.close();

      if (err instanceof ApiRequestError) {
        setError(err.message);
      } else {
        setError("We could not place your order. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (result) {
    return (
      <>
        <Navbar />

        <main className="min-h-[70vh] bg-[#f7faf7] px-4 py-16">
          <div className="mx-auto max-w-xl rounded-3xl border border-green-100 bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="h-11 w-11 text-green-700" />
            </div>

            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green-700">
              Order submitted
            </p>

            <h1 className="text-3xl font-bold text-gray-900">
              Thank you for your order!
            </h1>

            <p className="mt-3 text-gray-600">
              Your order is saved and WhatsApp is opening with your order
              details. Press send there to confirm it with the store. If
              WhatsApp did not open, use the button below.
            </p>

            <div className="mt-7 rounded-2xl bg-green-50 p-5">
              <p className="text-sm text-gray-600">Your order ID</p>
              <p className="mt-1 text-xl font-bold text-green-800">
                {result.orderId}
              </p>
            </div>

            {result.whatsappUrl ? (
              <a
                href={result.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-4 font-semibold text-white transition hover:bg-green-800"
              >
                <MessageCircle className="h-5 w-5" />
                Continue on WhatsApp
              </a>
            ) : (
              <p className="mt-6 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                Your order has been submitted. The store will confirm the
                details using the contact information provided.
              </p>
            )}

            <Link
              href="/products"
              className="mt-5 inline-flex items-center gap-2 font-semibold text-green-800 hover:text-green-950"
            >
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  if (cartItems.length === 0) {
    return (
      <>
        <Navbar />

        <main className="flex min-h-[65vh] items-center justify-center bg-[#f7faf7] px-4 py-16">
          <div className="max-w-md text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <ShoppingBag className="h-9 w-9 text-green-700" />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-gray-900">
              Your cart is empty
            </h1>

            <p className="mt-2 text-gray-600">
              Add some products to your cart before proceeding to checkout.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-green-700 px-7 py-3 font-semibold text-white hover:bg-green-800"
            >
              Explore Products
            </Link>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#f7faf7] pb-16">
        {/* Page heading */}
        <section className="bg-[#123d2b] px-4 py-9 text-white sm:py-12">
          <div className="mx-auto max-w-7xl">
            <Link
              href="/cart"
              className="mb-5 inline-flex items-center gap-2 text-sm text-green-100 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Cart
            </Link>

            <p className="text-sm font-semibold uppercase tracking-widest text-green-200">
              Almost there
            </p>

            <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
              Complete Your Order
            </h1>

            <p className="mt-2 max-w-xl text-sm text-green-100 sm:text-base">
              Share your details, choose how you want to receive your order,
              and review your items.
            </p>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 pt-8 lg:grid-cols-[1fr_390px] lg:pt-10">
          {/* Checkout form */}
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Customer details */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                  <User className="h-5 w-5 text-green-700" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Customer Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Who should we contact about this order?
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="customer-name"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Full Name *
                  </label>
                  <input
                    id="customer-name"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="customer-phone"
                    className="mb-2 block text-sm font-semibold text-gray-700"
                  >
                    Mobile Number *
                  </label>

                  <div className="flex overflow-hidden rounded-xl border border-gray-200 transition focus-within:border-green-600 focus-within:ring-2 focus-within:ring-green-100">
                    <span className="flex items-center border-r border-gray-200 bg-gray-50 px-4 text-sm font-semibold text-gray-700">
                      +91
                    </span>

                    <input
                      id="customer-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(event) =>
                        setPhone(
                          event.target.value.replace(/\D/g, "").slice(0, 10)
                        )
                      }
                      placeholder="10-digit mobile number"
                      autoComplete="tel-national"
                      maxLength={10}
                      required
                      className="min-w-0 flex-1 px-4 py-3 text-gray-900 outline-none placeholder:text-gray-400"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Fulfilment selection */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                  <PackageCheck className="h-5 w-5 text-green-700" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    How would you like to receive your order?
                  </h2>
                  <p className="text-sm text-gray-500">
                    Choose your preferred fulfilment option.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setFulfillmentType("delivery");
                    setError("");
                  }}
                  aria-pressed={fulfillmentType === "delivery"}
                  className={`rounded-xl border-2 p-4 text-left transition ${
                    fulfillmentType === "delivery"
                      ? "border-green-700 bg-green-50"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Truck
                      className={`h-7 w-7 ${
                        fulfillmentType === "delivery"
                          ? "text-green-700"
                          : "text-gray-500"
                      }`}
                    />
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        fulfillmentType === "delivery"
                          ? "border-green-700 bg-green-700 ring-2 ring-green-100"
                          : "border-gray-300"
                      }`}
                    />
                  </div>

                  <h3 className="mt-4 font-bold text-gray-900">
                    Home Delivery
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Get your order delivered to your address.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFulfillmentType("pickup");
                    setError("");
                  }}
                  aria-pressed={fulfillmentType === "pickup"}
                  className={`rounded-xl border-2 p-4 text-left transition ${
                    fulfillmentType === "pickup"
                      ? "border-green-700 bg-green-50"
                      : "border-gray-200 hover:border-green-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Store
                      className={`h-7 w-7 ${
                        fulfillmentType === "pickup"
                          ? "text-green-700"
                          : "text-gray-500"
                      }`}
                    />
                    <span
                      className={`h-4 w-4 rounded-full border-2 ${
                        fulfillmentType === "pickup"
                          ? "border-green-700 bg-green-700 ring-2 ring-green-100"
                          : "border-gray-300"
                      }`}
                    />
                  </div>

                  <h3 className="mt-4 font-bold text-gray-900">
                    Store Pickup
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Collect your order directly from our store.
                  </p>
                </button>
              </div>

              {fulfillmentType === "delivery" ? (
                <div className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="delivery-address"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Complete Delivery Address *
                    </label>

                    <textarea
                      id="delivery-address"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      placeholder="House number, street, area, city and pincode"
                      rows={4}
                      required
                      className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="delivery-landmark"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Nearby Landmark
                      <span className="ml-1 font-normal text-gray-400">
                        (Optional)
                      </span>
                    </label>

                    <input
                      id="delivery-landmark"
                      type="text"
                      value={landmark}
                      onChange={(event) => setLandmark(event.target.value)}
                      placeholder="Example: Near a school or temple"
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-xl border border-green-100 bg-green-50 p-5">
                  <div className="flex items-center gap-2 font-bold text-green-900">
                    <MapPin className="h-5 w-5" />
                    Store Pickup Location
                  </div>

                  <p className="mt-3 text-sm leading-6 text-gray-700">
                    {formattedAddress}
                  </p>

                  <p className="mt-2 text-sm text-gray-600">
                    Landmark: {storeInfo.landmark}
                  </p>

                  <p className="mt-4 rounded-lg bg-white p-3 text-sm text-gray-600">
                    No delivery charge. We will confirm on WhatsApp when your
                    order is packed and ready to collect. Store hours:{" "}
                    {storeInfo.hours.weekdays}.
                  </p>
                </div>
              )}
            </section>

            {/* Payment information */}
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                  <Wallet className="h-5 w-5 text-green-700" />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Payment Information
                  </h2>
                  <p className="text-sm text-gray-500">
                    Simple and secure offline payment.
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-gray-50 p-4">
                <p className="font-semibold text-gray-800">
                  No online payment required
                </p>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  Payment is handled offline through the store&apos;s official
                  payment process. No online payment is collected on this
                  website.
                </p>
              </div>
            </section>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 px-6 py-4 font-bold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-400"
            >
              {isSubmitting ? (
                "Submitting Your Order..."
              ) : (
                <>
                  <MessageCircle className="h-5 w-5" />
                  Place Order on WhatsApp
                </>
              )}
            </button>

            <p className="text-center text-xs text-gray-500">
              By placing your order, you confirm that the details provided are
              correct.
            </p>
          </form>

          {/* Order summary */}
          <aside className="h-fit lg:sticky lg:top-6">
            <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="text-xl font-bold text-gray-900">
                Order Summary
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                {cartItems.length} product{cartItems.length !== 1 ? "s" : ""}{" "}
                in your order
              </p>

              <div className="mt-6 max-h-[360px] space-y-4 overflow-y-auto">
                {cartItems.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="line-clamp-2 font-semibold text-gray-800">
                        {item.productName}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        Qty: {item.quantity} × ₹{item.price.toFixed(2)}
                      </p>
                    </div>

                    <p className="shrink-0 font-semibold text-gray-900">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="my-6 border-t border-dashed border-gray-200" />

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    ₹{cartTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600">
                  <span>
                    {fulfillmentType === "pickup"
                      ? "Pickup"
                      : "Delivery Charges"}
                  </span>
                  <span className="font-semibold text-gray-900">
                    {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toFixed(2)}`}
                  </span>
                </div>

                {fulfillmentType === "delivery" &&
                  cartTotal < FREE_DELIVERY_THRESHOLD && (
                    <p className="rounded-lg bg-green-50 p-3 text-xs leading-5 text-green-800">
                      Add ₹
                      {(FREE_DELIVERY_THRESHOLD - cartTotal).toFixed(2)} more
                      to qualify for free delivery.
                    </p>
                  )}
              </div>

              <div className="my-5 border-t border-gray-200" />

              <div className="flex items-center justify-between">
                <span className="font-bold text-gray-900">Estimated Total</span>
                <span className="text-2xl font-extrabold text-green-800">
                  ₹{estimatedTotal.toFixed(2)}
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-gray-500">
                This is an estimated amount. Final prices and applicable
                charges will be confirmed by the store.
              </p>

              <div className="mt-6 space-y-3 border-t border-gray-100 pt-5">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" />
                  Trusted local store
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Truck className="h-5 w-5 shrink-0 text-green-700" />
                  Home delivery available
                </div>
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Store className="h-5 w-5 shrink-0 text-green-700" />
                  Convenient store pickup option
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}
