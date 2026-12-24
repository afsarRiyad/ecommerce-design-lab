"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useCallback, useState } from "react";
import { SPRING_CARD } from "@/lib/motion";
import Reveal from "@/components/ui/Reveal";
import { useReducedMotion } from "@/lib/useReducedMotion";

const CARDS = [
  {
    id: "shipping",
    icon: Truck,
    title: "Free shipping over $75",
    body: "Orders over $75 ship free across the US. Most arrive in two to four days, tracked from our door to yours.",
    detail: "Tracked · 48h dispatch",
    bg: "bg-paper",
  },
  {
    id: "returns",
    icon: RotateCcw,
    title: "30-day free returns",
    body: "Changed your mind or got the size wrong? Send it back within 30 days and we cover the return label.",
    detail: "No questions asked",
    bg: "bg-mint",
  },
  {
    id: "warranty",
    icon: ShieldCheck,
    title: "2-year gear warranty",
    body: "Every stitch, zip and sole is covered for two years of hard training. We repair it or replace it.",
    detail: "Repair or replace",
    bg: "bg-lime",
  },
];

const N = CARDS.length;

export default function StackCards() {
  const [front, setFront] = useState(0);
  const reduce = useReducedMotion();

  const go = useCallback((delta: number) => {
    setFront((f) => (f + delta + N) % N);
  }, []);

  const bring = useCallback((index: number) => {
    setFront(index);
  }, []);

  return (
    <section className="on-dark bg-green-950 pb-20 pt-6 text-paper sm:pb-28 sm:pt-10" aria-labelledby="services-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-10 text-center sm:mb-12">
          <h2 id="services-title" className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">
            Shop without the worry
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-paper/85">
            Three promises behind every order. Swipe the front card, tap a tilted card, or use the arrows.
          </p>
        </Reveal>

        <Reveal
          y={36}
          className="mx-auto w-full max-w-xl"
        >
          <div
            tabIndex={0}
            role="group"
            aria-roledescription="carousel"
            aria-label="Store services"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                go(1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                go(-1);
              }
            }}
            className="relative h-[360px] rounded-3xl outline-offset-8 sm:h-[340px]"
          >
            {CARDS.map((card, i) => {
              const rel = (i - front + N) % N;
              const isFront = rel === 0;
              const Icon = card.icon;
              const pose = isFront
                ? { x: "0%", rotate: 0, scale: 1 }
                : rel === 1
                  ? { x: "15%", rotate: 7, scale: 0.93 }
                  : { x: "-15%", rotate: -7, scale: 0.93 };
              return (
                <motion.div
                  key={card.id}
                  animate={pose}
                  transition={reduce ? { duration: 0.01 } : SPRING_CARD}
                  style={{ zIndex: isFront ? 3 : 2, opacity: 1 }}
                  drag={isFront && !reduce ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) go(1);
                    else if (info.offset.x > 60) go(-1);
                  }}
                  onClick={() => {
                    if (!isFront) bring(i);
                  }}
                  aria-label={`${card.title}. ${card.body}`}
                  className={`absolute inset-x-0 top-0 mx-auto flex h-full w-[86%] flex-col rounded-3xl p-7 text-ink shadow-[0_34px_70px_-30px_rgba(0,0,0,0.75)] sm:w-full sm:p-9 ${card.bg} ${
                    isFront ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-green-950 text-lime">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="font-mono text-xs font-medium text-ink/75">{card.detail}</span>
                  </div>
                  <h3 className="mt-6 font-display text-3xl leading-[0.95] tracking-tight sm:text-4xl">
                    {card.title}
                  </h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/80">{card.body}</p>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous card"
              className="grid h-11 w-11 place-items-center rounded-full border border-paper/25 text-paper hover:border-lime hover:text-lime"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <span className="font-mono text-sm text-paper/80">
              {front + 1} of {N}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next card"
              className="grid h-11 w-11 place-items-center rounded-full border border-paper/25 text-paper hover:border-lime hover:text-lime"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
