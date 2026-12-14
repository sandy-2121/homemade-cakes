"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { scrollToHash } from "@/lib/lenis";

/**
 * Why us — image · story + button · tall image, with counting-up stats below.
 * Layout: 3 columns on large screens, 2 on tablets, stacked on phones.
 */
// ⚠️ placeholder numbers — replace with the client's real figures
const STATS = [
  { value: 500, suffix: "+", label: "Cakes delivered" },
  { value: 120, suffix: "+", label: "Custom designs" },
  { value: 100, suffix: "%", label: "Homemade & fresh" },
];

// faint fork + spoon line drawing in the background
function Cutlery() {
  return (
    <svg viewBox="0 0 200 400" className="pointer-events-none absolute bottom-0 left-[2%] hidden h-[70%] opacity-[0.12] lg:block" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M40 20v90c0 18 10 26 20 28v250M60 20v80M80 20v90c0 18-10 26-20 28" />
      <ellipse cx="150" cy="80" rx="26" ry="60" />
      <path d="M150 140v248" />
    </svg>
  );
}

export default function WhyUs() {
  const section = useRef(null);

  useGSAP(
    () => {
      gsap.from(".why-reveal", {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: section.current, start: "top 75%" },
      });

      // images slide up out of a mask
      gsap.utils.toArray(".why-img").forEach((el) => {
        gsap.from(el, {
          clipPath: "inset(100% 0 0 0)",
          duration: 1.3,
          ease: "power4.out",
          scrollTrigger: { trigger: el, start: "top 85%" },
        });
        gsap.fromTo(el.querySelector("img"), { scale: 1.15 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, scrub: true } });
      });

      // count-up numbers
      gsap.utils.toArray("[data-count]").forEach((el) => {
        const obj = { n: 0 };
        gsap.to(obj, {
          n: Number(el.dataset.count),
          duration: 2,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%" },
          onUpdate: () => (el.textContent = Math.round(obj.n)),
        });
      });
    },
    { scope: section }
  );

  return (
    <section id="why-us" ref={section} data-bg="#fff8f1" data-fg="#3b2218" className="relative overflow-hidden px-6 py-24 md:px-12 md:py-32 lg:px-16">
      <Cutlery />

      <div className="relative mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-[1fr_1fr_0.95fr] lg:gap-14">
        {/* left image */}
        <div className="why-img relative aspect-square overflow-hidden rounded-2xl">
          <Image src="/gallery/teddy-cake.webp" alt="Teddy bear birthday cake" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        </div>

        {/* story */}
        <div className="flex flex-col justify-center">
          <p className="why-reveal text-xs font-semibold uppercase tracking-[0.35em] text-[#b0805a]">Why choose us</p>
          <h2 className="why-reveal mt-4 font-display text-4xl leading-[1.05] md:text-5xl">Cakes made for your moments</h2>
          <p className="why-reveal mt-6 text-base leading-relaxed opacity-75 md:text-lg">
            Every order starts with a conversation about your celebration, your flavours and your theme. We bake in
            small batches at home, use quality ingredients, and finish each cake by hand so it looks and tastes just
            the way you pictured it.
          </p>
          <div className="why-reveal mt-8">
            <button
              type="button"
              onClick={() => scrollToHash("#contact")}
              className="h-14 rounded-md bg-[#b0805a] px-9 text-sm font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#3b2218]"
            >
              Order your cake
            </button>
          </div>
        </div>

        {/* tall image (below on phones, spans both columns on tablets, right column on desktop) */}
        <div className="why-img relative aspect-[4/5] overflow-hidden rounded-2xl md:col-span-2 md:aspect-[4/3] lg:col-span-1 lg:row-span-2 lg:aspect-auto lg:min-h-[640px]">
          <Image src="/gallery/doll-cake.webp" alt="Doll theme birthday cake" fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover object-top" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-6 pt-20">
            <p className="font-display text-3xl text-white">Made with love</p>
          </div>
        </div>

        {/* stats */}
        <div className="grid grid-cols-1 gap-8 border-t border-current/15 pt-10 sm:grid-cols-3 md:col-span-2 lg:col-span-2 lg:row-start-2">
          {STATS.map((s) => (
            <div key={s.label} className="why-reveal">
              <p className="font-display text-5xl leading-none md:text-6xl">
                <span data-count={s.value}>0</span>
                <span className="text-[#b0805a]">{s.suffix}</span>
              </p>
              <p className="mt-3 text-lg font-semibold opacity-80">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
