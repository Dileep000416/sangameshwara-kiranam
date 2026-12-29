
"use client";

import { Suspense, useState } from "react";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  ShieldCheck,
  ShoppingBasket,
  Smartphone,
  Truck,
} from "lucide-react";
import { motion } from "framer-motion";

import Navbar from "@/components/home/Navbar";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

type Step = "mobile" | "otp";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectParam = searchParams.get("redirect");
  const redirectTo =
    redirectParam?.startsWith("/") && !redirectParam.startsWith("//")
      ? redirectParam
      : "/";

  const { requestOtp, confirmOtp } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState<Step>("mobile");
  const [mobileInput, setMobileInput] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRequestOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const digits = mobileInput.replace(/\D/g, "");

    if (digits.length !== 10 || !/^[6-9]/.test(digits)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setIsSubmitting(true);

    try {
      await requestOtp(`+91${digits}`);

      setMobileInput(digits);
      setStep("otp");

      showToast(
        "Your OTP request was submitted successfully.",
        "success"
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send OTP. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleConfirmOtp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (otp.length !== 6) {
      setError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsSubmitting(true);

    try {
      await confirmOtp(otp);

      showToast("Welcome! You are logged in successfully.", "success");

      router.push(redirectTo);
    } catch {
      setError("Invalid or expired OTP. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleChangeNumber() {
    setStep("mobile");
    setOtp("");
    setError(null);
  }

  return (
    <main className="min-h-screen bg-[#f6f9f6]">
      <Navbar />

      <section className="relative overflow-hidden px-4 py-10 sm:px-6 sm:py-16 lg:py-20">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 lg:grid-cols-2 lg:gap-16">

          {/* Left branding section */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="relative hidden min-h-[570px] overflow-hidden rounded-[32px] bg-[#104b2c] p-10 text-white shadow-xl lg:flex lg:flex-col lg:justify-between xl:p-12"
          >
            <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border-[45px] border-white/5" />
            <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-green-400/10 blur-3xl" />

            <div className="relative z-10">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
                  <ShoppingBasket size={27} />
                </div>

                <div>
                  <p className="text-lg font-extrabold tracking-tight">
                    Sangameshwara
                  </p>
                  <p className="text-xs font-medium tracking-[0.18em] text-green-100">
                    KIRANAM & GENERAL STORE
                  </p>
                </div>
              </div>

              <div className="mt-20 max-w-md">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-green-100">
                  <CheckCircle2 size={15} />
                  Your everyday shopping partner
                </span>

                <h1 className="mt-7 text-4xl font-extrabold leading-[1.2] xl:text-5xl">
                  Your daily essentials,
                  <span className="mt-2 block text-[#b9efbd]">
                    just a few taps away.
                  </span>
                </h1>

                <p className="mt-6 max-w-sm text-base leading-7 text-green-100/85">
                  Discover groceries, household essentials and everyday
                  products from your trusted neighbourhood store.
                </p>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <Truck size={23} className="text-[#b9efbd]" />
                <p className="mt-3 font-bold">Flexible delivery</p>
                <p className="mt-1 text-xs leading-5 text-green-100/75">
                  Home delivery and convenient store pickup.
                </p>
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <Clock3 size={23} className="text-[#b9efbd]" />
                <p className="mt-3 font-bold">Easy ordering</p>
                <p className="mt-1 text-xs leading-5 text-green-100/75">
                  Browse products and place your order online.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right login section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mx-auto w-full max-w-lg"
          >
            <div className="mb-7 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-800 text-white">
                  <ShoppingBasket size={25} />
                </div>

                <div>
                  <p className="text-lg font-extrabold text-green-950">
                    Sangameshwara
                  </p>
                  <p className="text-xs font-semibold tracking-wider text-green-700">
                    KIRANAM & GENERAL STORE
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-green-100 bg-white p-6 shadow-[0_20px_70px_rgba(16,75,44,0.08)] sm:p-9">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-green-800"
              >
                <ArrowLeft size={16} />
                Back to home
              </Link>

              <div className="mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-800">
                {step === "mobile" ? (
                  <Smartphone size={27} />
                ) : (
                  <ShieldCheck size={27} />
                )}
              </div>

              <h2 className="mt-6 text-2xl font-extrabold tracking-tight text-green-950 sm:text-3xl">
                {step === "mobile"
                  ? "Welcome back!"
                  : "Verify your number"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {step === "mobile"
                  ? "Login or create your account using your mobile number. No password required."
                  : `Enter the 6-digit verification code for +91 ${mobileInput}.`}
              </p>

              {/* Step indicator */}
              <div className="mt-7 flex items-center gap-2">
                <div
                  className={`h-1.5 flex-1 rounded-full ${
                    step === "mobile" ? "bg-green-700" : "bg-green-200"
                  }`}
                />
                <div
                  className={`h-1.5 flex-1 rounded-full ${
                    step === "otp" ? "bg-green-700" : "bg-slate-100"
                  }`}
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="mt-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                >
                  {error}
                </div>
              )}

              {step === "mobile" ? (
                <form
                  onSubmit={handleRequestOtp}
                  className="mt-7 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="mobile"
                      className="mb-2 block text-sm font-bold text-slate-800"
                    >
                      Mobile number
                    </label>

                    <div className="flex h-14 items-center rounded-xl border border-slate-200 bg-white transition focus-within:border-green-600 focus-within:ring-4 focus-within:ring-green-50">
                      <span className="border-r border-slate-200 px-4 text-sm font-bold text-green-800">
                        +91
                      </span>

                      <input
                        id="mobile"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        required
                        value={mobileInput}
                        onChange={(event) => {
                          setMobileInput(
                            event.target.value.replace(/\D/g, "").slice(0, 10)
                          );
                          setError(null);
                        }}
                        placeholder="Enter mobile number"
                        aria-describedby="mobile-help"
                        className="h-full w-full rounded-r-xl bg-transparent px-4 text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
                      />
                    </div>

                    <p
                      id="mobile-help"
                      className="mt-2 text-xs text-slate-400"
                    >
                      Enter your 10-digit Indian mobile number.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-green-800 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-green-950 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        Continue with mobile
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form
                  onSubmit={handleConfirmOtp}
                  className="mt-7 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="otp"
                      className="mb-2 block text-sm font-bold text-slate-800"
                    >
                      Verification code
                    </label>

                    <input
                      id="otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      autoFocus
                      value={otp}
                      onChange={(event) => {
                        setOtp(
                          event.target.value.replace(/\D/g, "").slice(0, 6)
                        );
                        setError(null);
                      }}
                      placeholder="000000"
                      className="h-14 w-full rounded-xl border border-slate-200 bg-white px-4 text-center text-2xl font-bold tracking-[0.55em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-green-600 focus:ring-4 focus:ring-green-50"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || otp.length !== 6}
                    className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-green-800 text-sm font-bold text-white shadow-lg shadow-green-900/10 transition hover:bg-green-950 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify and continue
                        <ArrowRight size={18} />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleChangeNumber}
                    disabled={isSubmitting}
                    className="flex h-12 w-full items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 transition hover:border-green-200 hover:bg-green-50 hover:text-green-800 disabled:opacity-50"
                  >
                    Use a different number
                  </button>
                </form>
              )}

              <div className="mt-7 flex items-start gap-3 rounded-xl bg-green-50/80 p-4">
                <LockKeyhole
                  size={18}
                  className="mt-0.5 shrink-0 text-green-800"
                />
                <p className="text-xs leading-5 text-green-900/75">
                  Your mobile number is used for account verification and
                  order-related communication.
                </p>
              </div>

              <p className="mt-6 text-center text-xs leading-5 text-slate-400">
                By continuing, you agree to use our store services responsibly.
              </p>
            </div>

            <p className="mt-6 text-center text-sm text-slate-500">
              Need help with your order?{" "}
              <Link
                href="/contact"
                className="font-bold text-green-800 hover:text-green-950"
              >
                Contact our store
              </Link>
            </p>
          </motion.div>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f6f9f6]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-green-100 border-t-green-800" />
        </div>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}
