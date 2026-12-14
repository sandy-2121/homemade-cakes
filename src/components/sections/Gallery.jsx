"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

/**
 * Gallery — 3 rows × 4 photos (2 per row on phones, 3 on small tablets).
 * Tiles pop in as they scroll into view; clicking a photo pops it open full size.
 */
const PHOTOS = [
  { src: "/gallery/baby-shower.webp", label: "Baby shower cake" },
  { src: "/gallery/doll-cake.webp", label: "Doll cake" },
  { src: "/gallery/butterfly-cake.webp", label: "Butterfly birthday cake" },
  { src: "/gallery/teddy-cake.webp", label: "Teddy birthday cake" },
  { src: "/gallery/character-cake.webp", label: "Character cake" },
  { src: "/gallery/anniversary-bento.webp", label: "Anniversary bento cake" },
  { src: "/gallery/trekker-cake.webp", label: "Trekker theme cake" },
  { src: "/gallery/superhero-cake.webp", label: "Superhero cake" },
  { src: "/gallery/rcb-cupcakes.webp", label: "Cricket cupcakes" },
  { src: "/gallery/theme-cupcakes.webp", label: "Theme cupcakes" },
  { src: "/products/swan-princess.webp", label: "Swan princess cake" },
  { src: "/products/unicorn-rainbow.webp", label: "Unicorn rainbow cake" },
];

export default function Gallery() {
  const section = useRef(null);
  const box = useRef(null);
  const [open, setOpen] = useState(null); // index of the photo shown in the pop-up

  // tiles pop in row by row
  useGSAP(
    () => {
      gsap.from(".gal-head > *", {
        y: 40, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: section.current, start: "top 75%" },
      });
      gsap.utils.toArray(".gal-tile").forEach((el, i) => {
        gsap.from(el, {
          scale: 0.6, opacity: 0, rotate: i % 2 ? 4 : -4, duration: 0.9, ease: "back.out(1.8)",
          delay: (i % 4) * 0.08,
          scrollTrigger: { trigger: el, start: "top 90%" },
        });
      });
    },
    { scope: section }
  );

  // pop-up open animation, keyboard, and pausing the page scroll
  useEffect(() => {
    const lenis = getLenis();
    if (open === null) {
      lenis?.start();
      return;
    }
    lenis?.stop();
    gsap.fromTo(box.current, { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(1.6)" });
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o + 1) % PHOTOS.length);
      if (e.key === "ArrowLeft") setOpen((o) => (o - 1 + PHOTOS.length) % PHOTOS.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const step = (d) => setOpen((o) => (o + d + PHOTOS.length) % PHOTOS.length);

  return (
    <section id="gallery" ref={section} data-bg="#fdeee6" data-fg="#3b2218" className="px-4 py-24 md:px-12 md:py-32 lg:px-16">
      <div className="gal-head mx-auto mb-12 max-w-2xl text-center md:mb-16">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#b0805a]">Gallery</p>
        <h2 className="mt-4 font-display text-4xl leading-[1.05] md:text-6xl">Fresh from our kitchen</h2>
        <p className="mt-4 text-base opacity-75 md:text-lg">A peek at some of the cakes we&apos;ve baked for birthdays, showers and celebrations.</p>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-6">
        {PHOTOS.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            className="gal-tile group relative aspect-square overflow-hidden rounded-2xl bg-white shadow-[0_14px_30px_-14px_rgba(59,34,24,.45)] focus-visible:outline-4 focus-visible:outline-[#b0805a]"
            aria-label={`Open photo: ${p.label}`}
          >
            <Image src={p.src} alt={p.label} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
            <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="text-left text-sm font-semibold text-white">{p.label}</span>
            </span>
            <span className="absolute right-3 top-3 grid h-9 w-9 scale-50 place-items-center rounded-full bg-white/90 text-[#3b2218] opacity-0 transition duration-300 group-hover:scale-100 group-hover:opacity-100" aria-hidden="true">
              +
            </span>
          </button>
        ))}
      </div>

      {/* pop-up viewer */}
      {open !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
          aria-label={PHOTOS[open].label}
        >
          <div ref={box} className="relative w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="relative aspect-[4/5] max-h-[80vh] w-full overflow-hidden rounded-2xl sm:aspect-[4/3]">
              <Image src={PHOTOS[open].src} alt={PHOTOS[open].label} fill sizes="90vw" className="object-contain" />
            </div>
            <p className="mt-4 text-center font-semibold text-white">
              {PHOTOS[open].label} <span className="opacity-60">· {open + 1} / {PHOTOS.length}</span>
            </p>
            {[
              { d: -1, label: "Previous photo", cls: "left-2 md:-left-16", path: "M15 5l-7 7 7 7" },
              { d: 1, label: "Next photo", cls: "right-2 md:-right-16", path: "M9 5l7 7-7 7" },
            ].map((b) => (
              <button key={b.d} type="button" aria-label={b.label} onClick={() => step(b.d)} className={`absolute top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#3b2218] transition hover:bg-white ${b.cls}`}>
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d={b.path} /></svg>
              </button>
            ))}
            <button type="button" aria-label="Close" onClick={() => setOpen(null)} className="absolute -top-3 right-0 grid h-11 w-11 -translate-y-full place-items-center rounded-full bg-white/90 text-xl text-[#3b2218]">
              ✕
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
