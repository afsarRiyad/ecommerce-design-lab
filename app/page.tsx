import Hero from "@/components/hero/Hero";
import Marquee from "@/components/home/Marquee";
import CategoryTiles from "@/components/home/CategoryTiles";
import ShopEverything from "@/components/home/ShopEverything";
import Wardrobe from "@/components/home/Wardrobe";
import HotDeal from "@/components/home/HotDeal";
import Lookbook from "@/components/home/Lookbook";
import StackCards from "@/components/home/StackCards";
import AiTeaser from "@/components/home/AiTeaser";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />
      <CategoryTiles />
      <ShopEverything />
      <Wardrobe />
      <HotDeal />
      <Lookbook />
      <StackCards />
      <AiTeaser />
    </>
  );
}
