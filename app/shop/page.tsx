import type { Metadata } from "next";
import { Suspense } from "react";
import ShopClient, { ShopSkeletonFallback } from "@/components/shop/ShopClient";

export const metadata: Metadata = {
  title: "Shop everything",
  description: "Filter the full APEXFIT catalog by category, price, size and color. All products on one page.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeletonFallback />}>
      <ShopClient />
    </Suspense>
  );
}
