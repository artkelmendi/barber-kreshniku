import SmoothScroll from "@/components/SmoothScroll";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Statement from "@/components/Statement";
import Lookbook from "@/components/Lookbook";
import Reels from "@/components/Reels";
import Anatomy from "@/components/Anatomy";
import Prices from "@/components/Prices";
import Visit from "@/components/Visit";
import Footer from "@/components/Footer";
import BookSheet from "@/components/BookSheet";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Nav />
      <main>
        <Hero />
        <Statement />
        <Lookbook />
        <Reels />
        <Anatomy />
        <Prices />
        <Visit />
      </main>
      <Footer />
      <BookSheet />
    </>
  );
}
