import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[82svh] flex-col items-center justify-center overflow-hidden bg-paper px-5 pb-24 pt-32 text-center sm:px-8">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-display text-[46vw] leading-none outline-type sm:text-[34vw]"
      >
        404
      </span>
      <div className="relative z-10 flex flex-col items-center">
        <p className="max-w-xl font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">
          This page took a rest day.
        </p>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/80">
          The link may be old, or the page moved. The gear is still where you left it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[52px] items-center rounded-full bg-green-950 px-7 text-sm font-semibold text-paper transition hover:bg-green-800"
          >
            Back to home
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-[52px] items-center rounded-full border border-ink/15 bg-paper px-7 text-sm font-semibold text-ink transition hover:border-green-700 hover:text-green-700"
          >
            Shop everything
          </Link>
        </div>
      </div>
    </div>
  );
}
