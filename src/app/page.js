import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Cakes from "@/components/sections/Cakes";
import HowItsMade from "@/components/sections/HowItsMade";
import Gallery from "@/components/sections/Gallery";
import WhyUs from "@/components/sections/WhyUs";
import Reviews from "@/components/sections/Reviews";
import Contact from "@/components/sections/Contact";
import BgColorChanger from "@/components/BgColorChanger";

export default function Home() {
  return (
    <main>
      <BgColorChanger />
      <Hero />
      <About />
      <Cakes />
      <HowItsMade />
      <Gallery />
      <WhyUs />
      <Reviews />
      <Contact />
    </main>
  );
}
