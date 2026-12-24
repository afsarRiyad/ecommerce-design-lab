import type { Metadata, Viewport } from "next";
import { Anton, Instrument_Serif, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import MotionProvider from "@/components/MotionProvider";
import LiquidTransition from "@/components/ui/LiquidTransition";
import MorphNav from "@/components/nav/MorphNav";
import ParallaxFooter from "@/components/footer/ParallaxFooter";
import CartDrawer from "@/components/cart/CartDrawer";
import ConfirmAddDialog from "@/components/cart/ConfirmAddDialog";
import QuickViewDialog from "@/components/product/QuickViewDialog";
import AiDock from "@/components/ai/AiDock";
import Toasts from "@/components/ui/Toasts";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const instrument = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "APEXFIT — Training gear that keeps up",
    template: "%s — APEXFIT",
  },
  description:
    "APEXFIT is a demo sports store: real apparel, footwear and training gear, an AI kit builder for any budget, and confirm-before-add checkout.",
};

export const viewport: Viewport = {
  themeColor: "#04120B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the inline head script adds `dark` / color-scheme to <html> before React hydrates.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${anton.variable} ${instrument.variable} ${jetbrains.variable}`}
    >
      <head>
        {/* Apply the saved theme before first paint so dark mode never flashes light. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('apexfit-theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();",
          }}
        />
      </head>
      <body className="min-h-svh bg-green-950 font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[120] focus:rounded-full focus:bg-green-950 focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-paper"
        >
          Skip to content
        </a>
        <MotionProvider>
          <LiquidTransition>
            <MorphNav />
            <div className="relative">
              <div id="main" className="relative z-10 bg-paper">
                {children}
                <div data-footer-sentinel aria-hidden className="h-px w-full" />
              </div>
              <ParallaxFooter />
            </div>
            <CartDrawer />
            <QuickViewDialog />
            <ConfirmAddDialog />
            <AiDock />
            <Toasts />
          </LiquidTransition>
        </MotionProvider>
      </body>
    </html>
  );
}
