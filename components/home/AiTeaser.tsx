"use client";

import { Sparkles } from "lucide-react";
import { useUI } from "@/lib/store";
import Reveal from "@/components/ui/Reveal";
import StatCounter from "@/components/home/StatCounter";

const STATS = [
  { value: 120, suffix: "K+", label: "Athletes kitted" },
  { value: 4.8, decimals: 1, label: "Average gear rating" },
  { value: 32, suffix: "", label: "Countries shipped to" },
  { value: 48, suffix: "h", label: "Dispatch window" },
];

export default function AiTeaser() {
  const openAI = useUI((s) => s.openAI);

  return (
    <section className="bg-paper pb-24 pt-16 sm:pb-32 sm:pt-24" aria-labelledby="ai-teaser-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <h2
              id="ai-teaser-title"
              className="font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl"
            >
              Tell it your budget.
              <br />
              It builds the kit.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/75">
              The APEXFIT kit builder reads this store&apos;s catalog, picks real products that fit your number and
              never adds anything to your bag without your OK.
            </p>

            <div className="mt-8 max-w-md space-y-3" aria-label="Example kit builder exchange">
              <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-md bg-green-800 px-4 py-2.5 text-sm font-medium text-paper">
                Running kit under $200
              </div>
              <div className="w-fit max-w-[92%] rounded-2xl rounded-tl-md border border-lime/30 bg-green-900 px-4 py-3 text-sm leading-relaxed text-paper">
                <p>Here is a running kit for $139 — $61 under your $200 budget.</p>
                <ul className="mt-2 space-y-1 font-mono text-[13px] text-paper">
                  <li>Volt Racer 01 — $99</li>
                  <li>Cushion Crew Socks — $16</li>
                  <li>Power Band Set — $24</li>
                </ul>
                <p className="mt-2 font-mono text-[13px] font-semibold text-lime">Total $139 · $61 left in budget</p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAI}
              className="mt-8 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-green-950 px-6 text-sm font-semibold text-paper transition hover:bg-green-800"
            >
              <Sparkles className="h-4 w-4 text-lime" aria-hidden />
              Open the AI kit builder
            </button>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl border border-ink/10 bg-[#E9EBE3] p-6 sm:p-10">
              <div className="grid grid-cols-2 gap-x-6 gap-y-10">
                {STATS.map((s) => (
                  <StatCounter
                    key={s.label}
                    value={s.value}
                    decimals={s.decimals ?? 0}
                    suffix={s.suffix ?? ""}
                    label={s.label}
                  />
                ))}
              </div>
              <p className="mt-10 border-t border-ink/10 pt-5 text-sm text-ink/75">
                Every number here is part of the APEXFIT demo store.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
