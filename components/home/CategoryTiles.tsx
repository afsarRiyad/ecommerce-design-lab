"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { categoryCount, type Category } from "@/data/products";
import { gsap, MOTION_OK } from "@/lib/gsap";
import Reveal from "@/components/ui/Reveal";

interface Tile {
  category: Category;
  label: string;
  blurb: string;
  image: string;
  height: string;
  sizes: string;
  /** JPEG studio photos get a slight lift so their backdrop merges with the panel tone. */
  photo?: boolean;
}

const MEN: Tile = {
  category: "men",
  label: "Men",
  blurb: "Jackets, hoodies, joggers",
  image: "/images/garment-jacket.png",
  height: "h-[320px] sm:h-[360px] lg:h-[472px]",
  sizes: "(min-width: 1024px) 42vw, 100vw",
};

const WOMEN: Tile = {
  category: "women",
  label: "Women",
  blurb: "Leggings, tops, puffers",
  image: "/images/garment-puffer.png",
  height: "h-[240px] sm:h-[260px] lg:h-[228px]",
  sizes: "(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw",
};

const FOOTWEAR: Tile = {
  category: "footwear",
  label: "Footwear",
  blurb: "Racers, runners, court",
  image: "/images/sneakers-white.jpg",
  height: "h-[240px] sm:h-[260px] lg:h-[228px]",
  sizes: "(min-width: 1024px) 28vw, (min-width: 640px) 50vw, 100vw",
  photo: true,
};

const GEAR: Tile = {
  category: "gear",
  label: "Gear",
  blurb: "Bags, bottles, weights",
  image: "/images/dumbbell.jpg",
  height: "h-[240px] sm:h-[260px] lg:h-[228px]",
  sizes: "(min-width: 1024px) 56vw, 100vw",
  photo: true,
};

function Tile({ tile }: { tile: Tile }) {
  return (
    <Link
      href={`/shop?category=${tile.category}`}
      aria-label={`Shop ${tile.label}`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-lg ring-1 ring-ink/10 transition-shadow duration-300 hover:shadow-[0_22px_44px_-28px_rgba(4,18,11,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
    >
      <div className="arena-media relative isolate min-h-0 w-full flex-1 overflow-hidden">
        <div data-arena-parallax className="absolute inset-x-0 -inset-y-[6%] will-change-transform">
          <div className="absolute inset-5 sm:inset-6">
            <Image
              src={tile.image}
              alt=""
              fill
              sizes={tile.sizes}
              className={`arena-shot object-contain object-center saturate-[.5] transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
                tile.photo ? "brightness-[1.06] contrast-[.96]" : ""
              }`}
            />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 bg-[#E9EBE3] px-4 py-3">
        <div className="min-w-0">
          <p className="font-display text-xl leading-none tracking-wide text-ink sm:text-2xl">{tile.label}</p>
          <p className="mt-1 truncate text-xs text-ink/65 sm:text-sm">
            {tile.blurb} · {categoryCount(tile.category)} styles
          </p>
        </div>
        <span
          aria-hidden
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-ink/20 text-ink transition-colors duration-300 group-hover:border-green-950 group-hover:bg-green-950 group-hover:text-lime"
        >
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}

export default function CategoryTiles() {
  const rootRef = useRef<HTMLDivElement>(null);

  // Slow product drift inside each card as the section passes the viewport.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      root.querySelectorAll<HTMLElement>("[data-arena-parallax]").forEach((el) => {
        const card = el.closest("[data-reveal]") ?? el;
        gsap.fromTo(
          el,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="bg-paper py-14 sm:py-20" aria-labelledby="arena-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-7 flex flex-col gap-2 sm:mb-9 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="arena-title" className="font-display text-3xl leading-[0.95] tracking-tight sm:text-5xl">
            Pick your arena
          </h2>
          <p className="max-w-sm text-[15px] leading-relaxed text-ink/75">
            Men, women, footwear and gear. Pick a lane and go straight to the kit.
          </p>
        </Reveal>

        <div ref={rootRef}>
          <Reveal stagger clip y={26} className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12">
            <div data-reveal className={`${MEN.height} lg:col-span-5`}>
              <Tile tile={MEN} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-7">
              <div data-reveal className={WOMEN.height}>
                <Tile tile={WOMEN} />
              </div>
              <div data-reveal className={FOOTWEAR.height}>
                <Tile tile={FOOTWEAR} />
              </div>
              <div data-reveal className={`${GEAR.height} sm:col-span-2`}>
                <Tile tile={GEAR} />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
