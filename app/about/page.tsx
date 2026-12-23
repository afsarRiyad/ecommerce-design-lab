import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "About",
  description: "How APEXFIT makes training gear: tested for 60 days, priced for people who buy their own kit, backed for two years.",
};

const VALUES = [
  {
    title: "Tested for 60 days",
    body: "Every piece goes through two months of real training before it ships: tempo runs, heavy lifts, matchdays, washes.",
  },
  {
    title: "Priced for real people",
    body: "No inflated launch prices. A hoodie at $84 is built to feel like a $150 hoodie, not priced like one.",
  },
  {
    title: "Backed for two years",
    body: "If a zip, seam or sole fails inside two years, we repair it or replace it. Simple as that.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-paper pb-24">
      {/* Opening */}
      <section className="mx-auto max-w-7xl px-5 pt-28 sm:px-8 sm:pt-36">
        <Reveal>
          <h1 className="max-w-4xl font-display text-5xl leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
            Built for the work.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/80">
            APEXFIT started in a garage gym in 2019, when two coaches got tired of choosing between gear that
            looked good and gear that survived a real training week. We make clothing, footwear and training
            equipment for people who show up: the 6 a.m. run, the heavy set, the ninety-minute match.
          </p>
        </Reveal>

        <Reveal clip y={30} className="mt-10 overflow-hidden rounded-2xl">
          <div className="relative aspect-[16/10] w-full sm:aspect-[16/7]">
            <Image
              src="/images/athlete-run.jpg"
              alt="Sprinter leaving the starting blocks on a red track"
              fill
              priority
              sizes="(min-width: 1280px) 1216px, 100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28" aria-labelledby="values-title">
        <Reveal className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="values-title" className="font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
            How we build
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-ink/75">
            Three rules we do not bend. They decide what gets made, what it costs and how long it lasts.
          </p>
        </Reveal>
        <Reveal stagger className="grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} data-reveal className="bg-paper p-6 sm:p-8">
              <h3 className="font-display text-2xl leading-tight tracking-wide sm:text-3xl">{v.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{v.body}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Dark statement band */}
      <section className="on-dark mt-20 bg-green-900 py-16 text-paper sm:mt-28 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14">
          <Reveal clip y={30} className="overflow-hidden rounded-2xl">
            <div className="relative aspect-[4/3] w-full">
              <Image
                src="/images/athlete-gym.jpg"
                alt="Athlete pressing a loaded barbell in a gym"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="font-display text-3xl leading-[1.02] tracking-tight sm:text-5xl">
              &ldquo;If it cannot survive a full block of training, it does not get our label on it.&rdquo;
            </p>
            <p className="mt-5 text-[15px] leading-relaxed text-paper/85">
              That rule is why our fleece is 400 gsm, why our racers weigh 228 g, and why our socks get terry
              cushion where your foot actually hits the ground. It is also why the catalog is small: 32 pieces,
              each one earned.
            </p>
            <p className="mt-4 text-sm text-paper/80">The APEXFIT team — Portland, Oregon</p>
          </Reveal>
        </div>
      </section>

      {/* Three sports */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28" aria-labelledby="sports-title">
        <Reveal className="mb-8">
          <h2 id="sports-title" className="font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">
            Three lanes, one standard
          </h2>
        </Reveal>
        <Reveal stagger className="grid gap-4 sm:grid-cols-3">
          {[
            { src: "/images/athlete-run.jpg", title: "Track days", copy: "Racers and knit uppers tuned for tempo work." },
            { src: "/images/athlete-gym.jpg", title: "Strength blocks", copy: "Fleece, joggers and iron you can rely on." },
            { src: "/images/athlete-football.jpg", title: "Matchdays", copy: "Jerseys, boots and balls that take a tackle." },
          ].map((card) => (
            <figure key={card.title} data-reveal className="overflow-hidden rounded-2xl border border-ink/10 bg-[#E9EBE3]">
              <div className="relative aspect-[4/3] w-full">
                <Image src={card.src} alt="" fill sizes="(min-width: 640px) 32vw, 100vw" className="object-cover" />
              </div>
              <figcaption className="p-5">
                <p className="font-display text-2xl leading-none tracking-wide">{card.title}</p>
                <p className="mt-2 text-sm text-ink/75">{card.copy}</p>
              </figcaption>
            </figure>
          ))}
        </Reveal>
      </section>

      {/* Care / sizing / contact */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 sm:pt-28">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal id="care" className="min-w-0 scroll-mt-28">
            <h2 className="font-display text-3xl leading-[0.95] tracking-tight sm:text-4xl">Shipping &amp; returns</h2>
            <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink/80">
              <li>
                <strong className="font-semibold text-ink">Dispatch:</strong> orders leave our store within 48
                hours. Most US orders arrive in 2–4 days.
              </li>
              <li>
                <strong className="font-semibold text-ink">Shipping:</strong> free over $75, otherwise a flat $7.
              </li>
              <li>
                <strong className="font-semibold text-ink">Returns:</strong> 30 days from delivery, free return
                label, refund to the original payment method.
              </li>
              <li>
                <strong className="font-semibold text-ink">Warranty:</strong> two years on every piece. We repair
                or replace.
              </li>
            </ul>
          </Reveal>

          <Reveal id="sizing" delay={0.06} className="min-w-0 scroll-mt-28">
            <h2 className="font-display text-3xl leading-[0.95] tracking-tight sm:text-4xl">Size guide</h2>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-ink/10">
              <table className="w-full min-w-[420px] text-left text-sm">
                <caption className="sr-only">Apparel size chart in centimeters</caption>
                <thead className="bg-[#E9EBE3]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Size</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Chest (cm)</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Waist (cm)</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Hip (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10">
                  {[
                    ["XS", "84–88", "68–72", "88–92"],
                    ["S", "90–96", "74–80", "94–100"],
                    ["M", "98–104", "82–88", "102–108"],
                    ["L", "106–112", "90–98", "110–116"],
                    ["XL", "114–122", "100–108", "118–124"],
                  ].map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, i) => (
                        <td key={i} className={`px-4 py-3 ${i === 0 ? "font-mono font-semibold" : "text-ink/80"}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-ink/75">
              Between sizes? Apparel is cut boxy; stay with your usual size. Footwear runs true to length.
            </p>
          </Reveal>
        </div>

        <Reveal id="contact" className="mt-14 scroll-mt-28 rounded-2xl border border-ink/10 bg-[#E9EBE3] p-6 sm:p-8">
          <h2 className="font-display text-3xl leading-[0.95] tracking-tight sm:text-4xl">Talk to us</h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink/80">
            Questions about sizing, an order or a warranty claim? Email{" "}
            <a href="mailto:support@apexfit.demo" className="font-semibold text-green-700 underline underline-offset-4">
              support@apexfit.demo
            </a>{" "}
            and a real person answers within one business day. This is a demo store, so no live orders are handled
            here.
          </p>
        </Reveal>

        <Reveal className="mt-14 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-3xl leading-[0.95] tracking-tight sm:text-4xl">Ready to kit up?</p>
          <Link
            href="/shop"
            className="inline-flex min-h-[52px] items-center rounded-full bg-green-950 px-7 text-sm font-semibold text-paper transition hover:bg-green-800"
          >
            Shop everything
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
