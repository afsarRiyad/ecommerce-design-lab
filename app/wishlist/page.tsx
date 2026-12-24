import type { Metadata } from "next";
import WishlistClient from "@/components/wishlist/WishlistClient";

export const metadata: Metadata = {
  title: "Your wishlist",
  description: "Training gear you saved on APEXFIT. Hearts stay on this device, ready when you are.",
};

export default function WishlistPage() {
  return <WishlistClient />;
}
