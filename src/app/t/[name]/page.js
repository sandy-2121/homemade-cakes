// TEMPORARY test pages for finding the iPhone crash — delete the src/app/t folder afterwards.
// Open on the iPhone:  /t/none  /t/hero  /t/about  /t/cakes  /t/process  /t/gallery  /t/why  /t/reviews  /t/contact
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Cakes from "@/components/sections/Cakes";
import HowItsMade from "@/components/sections/HowItsMade";
import Gallery from "@/components/sections/Gallery";
import WhyUs from "@/components/sections/WhyUs";
import Reviews from "@/components/sections/Reviews";
import Contact from "@/components/sections/Contact";
import BgColorChanger from "@/components/BgColorChanger";

const SECTIONS = {
  none: null,
  hero: Hero,
  about: About,
  cakes: Cakes,
  process: HowItsMade,
  gallery: Gallery,
  why: WhyUs,
  reviews: Reviews,
  contact: Contact,
};

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((name) => ({ name }));
}

export default async function TestPage({ params }) {
  const { name } = await params;
  const Section = SECTIONS[name];
  return (
    <main>
      <BgColorChanger />
      <p style={{ padding: "120px 24px 24px", fontWeight: 700 }}>Test page: {name}</p>
      {Section && <Section />}
      <div style={{ height: "60vh" }} />
    </main>
  );
}
