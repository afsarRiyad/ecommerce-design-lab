# APEXFIT

Frontend-only sports e-commerce demo: real apparel, footwear and training gear, an AI kit builder that works within a stated budget, and a cart that only ever adds after an explicit confirmation step.

Built with Next.js 15 (App Router), React 19, TypeScript strict, Tailwind CSS 3, GSAP + ScrollTrigger for scroll and page transitions, Framer Motion for UI state, Zustand (`persist`) for the cart, and lucide-react icons. No backend, no database, no real payments.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (must pass clean)
npm run start    # serve the production build
```

Requires Node 20+.

## Environment

Copy `.env.example` to `.env.local`:

```bash
GEMINI_API_KEY=        # optional, server-only
GEMINI_MODEL=gemini-2.5-flash
```

- Without `GEMINI_API_KEY`, `POST /api/ai` returns `{ "fallback": true }` and the browser runs the local budget engine (`lib/ai-local.ts`). The site is fully functional either way.
- With a key, the route asks Gemini for a kit, then validates every returned slug against `data/products.ts` and drops unknown or over-budget items. Prices are always recomputed on the client from the local catalog.
- `GET /api/ai` returns 405.

## Routes

| Route | What it does |
|---|---|
| `/` | Home: hero, marquee, Pick your arena, Shop everything, Wardrobe, Hot Deal, Lookbook, three swap cards, AI teaser/stats, footer curtain |
| `/shop` | Full catalog with live filters (category, price, size, color), sort, skeleton loading, mobile bottom sheet; state kept in the URL (`?category=`, `?q=`, ...) |
| `/product/[slug]` | Gallery, color/size pickers, quantity, Add to bag (confirm dialog first), related products |
| `/cart` | Persistent bag: line items, quantity steppers, remove with undo, free-shipping bar, totals from catalog prices |
| `/checkout` | Demo checkout: validated form, order summary, confetti + order number, clears the cart |
| `/about` | Brand story, care/shipping, size guide, contact |
| `/api/ai` | POST only: Gemini budget suggestions, or `{fallback:true}` |
| 404 | Styled not-found page |

## Project map

```
app/                 layout, pages, globals.css, api/ai/route.ts
components/
  nav/MorphNav.tsx   centered expanding nav pill, search, mobile menu
  hero/Hero.tsx      floating sneaker hero (GSAP pin scrub + Framer tilt)
  home/              Marquee, CategoryTiles, ShopEverything, Wardrobe, HotDeal, Lookbook, StackCards, StatCounter, AiTeaser
  product/           ProductCard, ProductDetail, QuickViewDialog
  cart/              CartDrawer, ConfirmAddDialog, QtyStepper, FlyToCart
  ai/AiDock.tsx      AI icon that morphs into the kit builder panel
  footer/            ParallaxFooter
  ui/                Reveal (visible-by-default scroll reveal), LiquidTransition, Toasts
data/
  products.ts        32 catalog products, helpers, filter options
  wardrobe.ts        6 garments shown in the wardrobe
lib/
  store.ts           Zustand: cart (persisted as `apexfit-cart`) + UI state (dialogs, toasts, AI)
  ai-local.ts        local budget engine (fallback)
  gemini.ts          server-side Gemini request
  gsap.ts            GSAP + ScrollTrigger registration, reduced-motion helpers
  motion.ts          shared Framer Motion springs
  useBodyLock.ts     shared outside-click/Esc dismiss hook, body scroll lock, focus return
  format.ts          money, discount %, shipping rules ($75 free-shipping threshold, $7 flat)
public/images/       photos, hero sneaker PNGs, wardrobe cutouts, CREDITS.md
```

## Behaviour notes

- **Confirm before add.** Every add-to-cart path (product card quick-add, product page, hero, wardrobe, Hot Deal, AI kit) opens the same confirm dialog. Color and size are required where variants exist; the confirm button stays disabled with the reason visible. Quantity is capped at 10 and the line total updates live.
- **AI kit builder.** The round lime button grows into the panel (`layoutId` morph). It suggests real catalog items within the stated budget, shows a total-vs-budget bar, and "Review and add kit" opens one confirm dialog for the whole kit.
- **Scroll and motion.** GSAP owns scroll (hero pin scrub, wardrobe doors, marquee, footer curtain, reveals); Framer Motion owns UI state (nav pill, dialogs, drawers, cards). Content is visible by default; with `prefers-reduced-motion` or without JavaScript everything renders without animation. The footer content scrubs from 60% to 100% opacity (the giant APEXFIT word slides from 42% to 0). Off-screen loops (hero float, marquee, garment sway) pause through ScrollTrigger.
- **Dark mode.** A theme switch sits in the desktop nav and as a labelled row in the mobile menu. Theme colours in `tailwind.config.ts` read CSS variables (RGB triplets in `app/globals.css`), so `html.dark` flips ink text and borders to light, turns white cards into deep green surfaces and swaps green accents for lime. `lib/theme.ts` stores the choice in `localStorage` (`apexfit-theme`); an inline script in `app/layout.tsx` applies it before first paint (default follows the system preference), so dark mode never flashes light. A block in `app/globals.css` remaps light-only utilities under `html.dark` (paper surfaces, image placeholders, primary dark pills become lime, mint/lime cards keep dark text).
- **Mobile menu.** A full-screen dark sheet opens in a circle from the menu button (`clip-path`, 0.6 s), then the big display links (numbered) and the action row (Ask AI, theme switch) slide up one after another. The nav pill stays on top with the close button; page scroll is locked while it is open. Closing plays the circle in reverse. Reduced motion skips the motion.
- **Liquid snake page transitions.** Internal link clicks send one thick glossy liquid snake (SVG spiral, stroke-drawn with `stroke-dashoffset`) that curls out from the centre in rounded wobbly coils, swelling until it covers the whole screen. Layers: soft shadow, lime rim, shaded green body gradient, glossy spine and a bright head. Colours come from the theme only; `/cart` swaps to a mint body with an ink rim. The spiral ends in a straight diagonal tail past the bottom-right corner. The new page is pushed only after the cover is complete; then the tail lets go from the centre and follows the same coiled path out, the liquid draining as one thinning stream that slips out through the bottom-right corner (`power2.inOut`). Rapid clicks restart the animation cleanly; wheel, touch and scroll keys are held while it runs. Hash and query-only links are not intercepted. Timers push the route and drain the overlay if an animation stalls. With `prefers-reduced-motion` the overlay only fades.
- **Hot Deal.** Four deal cards swap in place with a short fade and slide (Framer Motion): swipe the photo, use the arrow buttons or the left/right arrow keys. There is no scroll pin, so the page scrolls at normal speed through the section.
- **Lookbook showcase (diagonal scrub).** A showcase-only section below Hot Deal: description on the left, diagonal carousel on the right. Five real model photos, each paired with a top product; no prices, no countdown, no Add to bag. A GSAP + ScrollTrigger timeline (scrub: 1, no pin) is tied to the section's pass through the viewport. As it enters, the dark background wipes in with a diagonal clip-path slash, giant outlined "LOOKBOOK" type slides in from the right, the look photo flies up-left along the diagonal from bottom-right (rotated -18°, scale 0.8) to its resting tilt (-8°, scale 1) above a shifting soft shadow, a lime stripe sweeps across behind the cards, and the description parts (category line, name, blurb, arrows, View product link) slide in from the left with skewX -12° → 0. While the section is on screen, scrolling slides the looks past each other on the diagonal track (outgoing exits down-right with more rotation, scale-down and blur; incoming enters from top-left) and the description swaps with a quick diagonal slide and skew. On exit the card, description and outlined background type separate at different speeds. Arrows, swipe and the Left/Right keys move to the matching scroll step. No pin, so the page never stops scrolling. With `prefers-reduced-motion` or without JS nothing moves: the section shows its final layout (first look, no scrub).
- **Card actions and quick view.** On desktop hover or keyboard focus, a white box rises from the bottom of a product photo with two buttons in a row: Wishlist (heart toggle, kept in the UI store) and Quick add (opens the confirm dialog). A round Quick view icon drops in at the top-right at the same time; on phones the white box stays visible at the bottom of the photo and the quick view icon is hidden. Quick view opens a small preview dialog (photo, price, blurb, color, size, quantity); its Add to bag button opens the same confirm dialog. Esc, the close button, or an outside click closes it and returns focus to the button that opened it.
- **Demo only.** Checkout validates fields but processes nothing. Card inputs are never sent or stored.

## Images

All photos come from [Unsplash](https://unsplash.com) under the Unsplash License. The hero sneaker PNGs were generated in-house with AI, background-removed to a true alpha channel, and recolored in-house. Wardrobe garment cutouts were cut from Unsplash photos in-house. Full source list: [`public/images/CREDITS.md`](public/images/CREDITS.md). Verify licensing again before any commercial use.

Source files in `public/images/` are sized for the web: photos are at most 1600 px on the long side (JPEG, about 50–450 KB each), so `next/image` can resize them quickly. `npm run build && npm run start` is much faster than `npm run dev`; use the production build when you judge speed.
