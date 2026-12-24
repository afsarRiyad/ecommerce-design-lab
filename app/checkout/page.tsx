"use client";

import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getProduct } from "@/data/products";
import { money, shippingFor } from "@/lib/format";
import { cartSubtotal, lineUnitPrice, useCart, useUI } from "@/lib/store";

interface FormState {
  fullName: string;
  email: string;
  address: string;
  city: string;
  postal: string;
  country: string;
  cardName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
}

type FieldKey = keyof FormState;

interface Order {
  number: string;
  email: string;
  total: number;
  count: number;
}

const EMPTY_FORM: FormState = {
  fullName: "",
  email: "",
  address: "",
  city: "",
  postal: "",
  country: "United States",
  cardName: "",
  cardNumber: "",
  expiry: "",
  cvc: "",
};

const COUNTRIES = ["United States", "Canada", "United Kingdom", "Australia", "Germany"];

const FIELD_ORDER: FieldKey[] = [
  "fullName",
  "email",
  "address",
  "city",
  "postal",
  "country",
  "cardName",
  "cardNumber",
  "expiry",
  "cvc",
];

function digitsOnly(v: string, max: number) {
  return v.replace(/\D/g, "").slice(0, max);
}

export default function CheckoutPage() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const hydrated = useUI((s) => s.hydrated);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [summaryError, setSummaryError] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;

  const confetti = useMemo(
    () =>
      Array.from({ length: 54 }).map((_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2.2 + Math.random() * 1.1,
        drift: Math.round((Math.random() - 0.5) * 260),
        spin: Math.round(360 + Math.random() * 720),
        color: ["#C8F23A", "#1E7A4F", "#F4F5EF", "#D9F6E6", "#FF5C4D"][i % 5],
        width: 7 + Math.round(Math.random() * 6),
      })),
    []
  );

  useEffect(() => {
    if (!showConfetti) return;
    const t = window.setTimeout(() => setShowConfetti(false), 3800);
    return () => window.clearTimeout(t);
  }, [showConfetti]);

  const set = (key: FieldKey, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!e[key]) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
    if (summaryError) setSummaryError("");
  };

  const validate = (): Partial<Record<FieldKey, string>> => {
    const e: Partial<Record<FieldKey, string>> = {};
    if (form.fullName.trim().length < 2) e.fullName = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) e.email = "Enter a valid email, like you@email.com.";
    if (form.address.trim().length < 5) e.address = "Enter your street address.";
    if (form.city.trim().length < 2) e.city = "Enter your city.";
    if (form.postal.trim().length < 3) e.postal = "Enter your postal code.";
    if (!form.country) e.country = "Choose a country.";
    if (form.cardName.trim().length < 2) e.cardName = "Enter the name on the card.";
    if (digitsOnly(form.cardNumber, 19).length !== 16) e.cardNumber = "Enter a 16-digit demo card number.";
    const exp = form.expiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
    if (!exp) {
      e.expiry = "Use MM/YY, like 04/29.";
    } else {
      const month = Number(exp[1]);
      const year = 2000 + Number(exp[2]);
      const now = new Date();
      const expired = year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1);
      if (expired) e.expiry = "That expiry date has passed.";
    }
    if (digitsOnly(form.cvc, 4).length < 3) e.cvc = "Enter the 3 or 4 digit security code.";
    return e;
  };

  const placeOrder = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (items.length === 0) {
      setSummaryError("Your bag is empty. Add something before you check out.");
      return;
    }
    const found = validate();
    setErrors(found);
    const firstBad = FIELD_ORDER.find((k) => found[k]);
    if (firstBad) {
      setSummaryError("Check the highlighted fields to place your order.");
      const el = document.getElementById(`co-${firstBad}`);
      el?.focus();
      el?.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    setSummaryError("");
    const number = `AF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setOrder({ number, email: form.email.trim(), total, count: items.length });
    clear();
    setShowConfetti(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ---------- Confirmation ---------- */
  if (order) {
    return (
      <div className="relative mx-auto max-w-3xl px-5 pb-24 pt-32 text-center sm:px-8 sm:pt-40">
        {showConfetti && (
          <div aria-hidden className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
            {confetti.map((c, i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{
                  left: `${c.left}%`,
                  width: `${c.width}px`,
                  height: `${c.width * 1.6}px`,
                  backgroundColor: c.color,
                  ["--drift" as string]: `${c.drift}px`,
                  ["--spin" as string]: `${c.spin}deg`,
                  ["--dur" as string]: `${c.duration}s`,
                  ["--delay" as string]: `${c.delay}s`,
                }}
              />
            ))}
          </div>
        )}

        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-lime text-green-950">
          <CheckCircle2 className="h-10 w-10" aria-hidden />
        </span>
        <h1 className="mt-6 font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Order placed</h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-ink/80">
          Thanks, {form.fullName.split(" ")[0] || "athlete"}. Your demo order for {order.count}{" "}
          {order.count === 1 ? "item" : "items"} is confirmed.
        </p>

        <dl className="mx-auto mt-8 grid max-w-md gap-3 rounded-2xl border border-ink/10 bg-[#E9EBE3] p-5 text-left text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-ink/75">Order number</dt>
            <dd className="font-mono font-semibold">{order.number}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink/75">Total</dt>
            <dd className="font-mono font-semibold">{money(order.total)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink/75">Receipt would go to</dt>
            <dd className="break-all font-medium">{order.email}</dd>
          </div>
        </dl>

        <p className="mx-auto mt-4 max-w-md text-sm text-ink/70">
          This is a demo store. No payment was taken and no order was sent.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/shop"
            className="inline-flex min-h-[52px] items-center rounded-full bg-green-950 px-7 text-sm font-semibold text-paper hover:bg-green-800"
          >
            Keep shopping
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[52px] items-center rounded-full border border-ink/15 px-7 text-sm font-semibold text-ink hover:border-green-700 hover:text-green-700"
          >
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Saved bag still loading (avoid flashing "empty" before localStorage is read) ---------- */
  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 sm:px-8 sm:pt-40" aria-busy="true">
        <div className="mx-auto h-10 w-56 rounded-lg skeleton" />
        <div className="mx-auto mt-6 h-4 w-72 max-w-full rounded skeleton" />
      </div>
    );
  }

  /* ---------- Empty bag ---------- */
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-32 text-center sm:px-8 sm:pt-40">
        <h1 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Checkout</h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] text-ink/80">
          Your bag is empty, so there is nothing to check out yet.
        </p>
        <Link
          href="/shop"
          className="mt-7 inline-flex min-h-[52px] items-center rounded-full bg-green-950 px-7 text-sm font-semibold text-paper hover:bg-green-800"
        >
          Shop everything
        </Link>
      </div>
    );
  }

  /* ---------- Checkout form ---------- */
  const inputCls = (key: FieldKey) =>
    `h-12 w-full rounded-lg border bg-paper px-3.5 text-[15px] text-ink placeholder:text-ink/60 ${
      errors[key] ? "border-red-700" : "border-ink/15"
    }`;

  const ErrorText = ({ name }: { name: FieldKey }) =>
    errors[name] ? (
      <p id={`co-${name}-error`} className="mt-1.5 text-sm font-medium text-red-700">
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <h1 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Checkout</h1>
      <p className="mt-2 max-w-2xl text-[15px] text-ink/75">
        One last step. Fill in shipping and demo payment details, check the summary, then place the order.
      </p>

      <p className="mt-5 max-w-2xl rounded-xl border border-green-700/30 bg-green-950/[0.04] px-4 py-3 text-sm text-ink/85">
        <strong className="font-semibold">Demo checkout.</strong> No payment is processed, no card is charged and no
        data leaves your browser. Use any test details.
      </p>

      <form onSubmit={placeOrder} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1.45fr_1fr] lg:gap-12">
        <div className="space-y-10">
          {summaryError && (
            <p role="alert" className="rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {summaryError}
            </p>
          )}

          <fieldset>
            <legend className="font-display text-2xl leading-none tracking-wide">Shipping details</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="co-fullName" className="mb-1.5 block text-sm font-medium text-ink">
                  Full name
                </label>
                <input
                  id="co-fullName"
                  name="name"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? "co-fullName-error" : undefined}
                  placeholder="Alex Morgan"
                  className={inputCls("fullName")}
                />
                <ErrorText name="fullName" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-email" className="mb-1.5 block text-sm font-medium text-ink">
                  Email
                </label>
                <input
                  id="co-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "co-email-error" : undefined}
                  placeholder="you@email.com"
                  className={inputCls("email")}
                />
                <ErrorText name="email" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-address" className="mb-1.5 block text-sm font-medium text-ink">
                  Street address
                </label>
                <input
                  id="co-address"
                  name="address"
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  aria-invalid={!!errors.address}
                  aria-describedby={errors.address ? "co-address-error" : undefined}
                  placeholder="14 Track Lane, Apt 3"
                  className={inputCls("address")}
                />
                <ErrorText name="address" />
              </div>
              <div>
                <label htmlFor="co-city" className="mb-1.5 block text-sm font-medium text-ink">
                  City
                </label>
                <input
                  id="co-city"
                  name="city"
                  autoComplete="address-level2"
                  value={form.city}
                  onChange={(e) => set("city", e.target.value)}
                  aria-invalid={!!errors.city}
                  aria-describedby={errors.city ? "co-city-error" : undefined}
                  placeholder="Portland"
                  className={inputCls("city")}
                />
                <ErrorText name="city" />
              </div>
              <div>
                <label htmlFor="co-postal" className="mb-1.5 block text-sm font-medium text-ink">
                  Postal code
                </label>
                <input
                  id="co-postal"
                  name="postal-code"
                  autoComplete="postal-code"
                  value={form.postal}
                  onChange={(e) => set("postal", e.target.value)}
                  aria-invalid={!!errors.postal}
                  aria-describedby={errors.postal ? "co-postal-error" : undefined}
                  placeholder="97205"
                  className={inputCls("postal")}
                />
                <ErrorText name="postal" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-country" className="mb-1.5 block text-sm font-medium text-ink">
                  Country
                </label>
                <select
                  id="co-country"
                  name="country"
                  autoComplete="country-name"
                  value={form.country}
                  onChange={(e) => set("country", e.target.value)}
                  aria-invalid={!!errors.country}
                  aria-describedby={errors.country ? "co-country-error" : undefined}
                  className={inputCls("country")}
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ErrorText name="country" />
              </div>
            </div>
          </fieldset>

          <fieldset>
            <legend className="font-display text-2xl leading-none tracking-wide">Payment (demo)</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="co-cardName" className="mb-1.5 block text-sm font-medium text-ink">
                  Name on card
                </label>
                <input
                  id="co-cardName"
                  name="cc-name"
                  autoComplete="cc-name"
                  value={form.cardName}
                  onChange={(e) => set("cardName", e.target.value)}
                  aria-invalid={!!errors.cardName}
                  aria-describedby={errors.cardName ? "co-cardName-error" : undefined}
                  placeholder="ALEX MORGAN"
                  className={inputCls("cardName")}
                />
                <ErrorText name="cardName" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="co-cardNumber" className="mb-1.5 block text-sm font-medium text-ink">
                  Card number <span className="font-normal text-ink/65">(demo — use 4242 4242 4242 4242)</span>
                </label>
                <input
                  id="co-cardNumber"
                  name="cc-number"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={form.cardNumber}
                  onChange={(e) => {
                    const d = digitsOnly(e.target.value, 16);
                    set("cardNumber", d.replace(/(\d{4})(?=\d)/g, "$1 "));
                  }}
                  aria-invalid={!!errors.cardNumber}
                  aria-describedby={errors.cardNumber ? "co-cardNumber-error" : undefined}
                  placeholder="4242 4242 4242 4242"
                  className={`${inputCls("cardNumber")} font-mono tracking-wide`}
                />
                <ErrorText name="cardNumber" />
              </div>
              <div>
                <label htmlFor="co-expiry" className="mb-1.5 block text-sm font-medium text-ink">
                  Expiry
                </label>
                <input
                  id="co-expiry"
                  name="cc-exp"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  value={form.expiry}
                  onChange={(e) => {
                    const d = digitsOnly(e.target.value, 4);
                    set("expiry", d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                  }}
                  aria-invalid={!!errors.expiry}
                  aria-describedby={errors.expiry ? "co-expiry-error" : undefined}
                  placeholder="MM/YY"
                  className={`${inputCls("expiry")} font-mono tracking-wide`}
                />
                <ErrorText name="expiry" />
              </div>
              <div>
                <label htmlFor="co-cvc" className="mb-1.5 block text-sm font-medium text-ink">
                  Security code
                </label>
                <input
                  id="co-cvc"
                  name="cc-csc"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  value={form.cvc}
                  onChange={(e) => set("cvc", digitsOnly(e.target.value, 4))}
                  aria-invalid={!!errors.cvc}
                  aria-describedby={errors.cvc ? "co-cvc-error" : undefined}
                  placeholder="123"
                  className={`${inputCls("cvc")} font-mono tracking-wide`}
                />
                <ErrorText name="cvc" />
              </div>
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-ink/70">
              <Lock className="h-4 w-4 shrink-0 text-green-700" aria-hidden />
              Demo only. Card fields are never sent or stored.
            </p>
          </fieldset>
        </div>

        {/* Order summary */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-ink/10 bg-[#E9EBE3] p-5 sm:p-6">
            <h2 className="font-display text-2xl leading-none tracking-wide">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item) => {
                const product = getProduct(item.slug);
                if (!product) return null;
                const price = lineUnitPrice(item);
                return (
                  <li key={item.key} className="flex gap-3">
                    <span className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-paper">
                      <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug">{product.name}</p>
                      <p className="mt-0.5 text-xs text-ink/70">
                        {[item.color, item.size].filter(Boolean).join(" · ") || "One size"} · Qty {item.qty}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-sm font-semibold">{money(price * item.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink/75">Subtotal</dt>
                <dd className="font-mono font-semibold">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/75">Shipping</dt>
                <dd className="font-mono font-semibold">{shipping === 0 ? "Free" : money(shipping)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-ink/10 pt-3">
                <dt className="text-base font-semibold">Total</dt>
                <dd className="font-mono text-2xl font-semibold">{money(total)}</dd>
              </div>
            </dl>
            <button
              type="submit"
              className="mt-5 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-green-950 px-6 text-sm font-semibold text-paper transition hover:bg-green-800"
            >
              Place order — {money(total)}
            </button>
            <Link
              href="/cart"
              className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center text-sm font-semibold text-green-700 underline underline-offset-4 hover:text-ink"
            >
              Back to bag
            </Link>
          </div>
        </aside>
      </form>
    </div>
  );
}
