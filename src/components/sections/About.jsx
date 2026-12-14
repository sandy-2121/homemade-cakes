"use client";

import Image from "next/image";
import Reveal from "@/components/Reveal";
import { scrollToHash } from "@/lib/lenis";
import { GALLERY } from "@/data/gallery";
import s from "./About.module.css";

// Two film strips, each with every other photo; different speeds so they drift apart.
const STRIPS = [
  { items: GALLERY.filter((_, i) => i % 2 === 0), speed: "38s", delay: "0s" },
  { items: GALLERY.filter((_, i) => i % 2 === 1), speed: "48s", delay: "-12s" },
];

function FilmStrip({ items, speed, delay }) {
  // the photos are rendered twice so the loop never shows a gap
  const loop = [...items, ...items];
  return (
    <div className={s.strip}>
      <div className={s.track} style={{ "--speed": speed, "--delay": delay }}>
        {loop.map((g, i) => (
          <figure key={i} className={s.frame} aria-hidden={i >= items.length}>
            <div className={s.photo}>
              <Image
                src={g.src}
                alt={i < items.length ? g.label : ""}
                fill
                sizes="(max-width: 768px) 44vw, 270px"
                className="object-cover"
              />
              <figcaption className={s.label}>{g.label}</figcaption>
            </div>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section
      id="about"
      data-bg="#f6d6c8"
      data-fg="#4a2a1d"
      className="relative grid min-h-screen items-center gap-10 overflow-hidden px-6 pt-28 md:grid-cols-2 md:gap-6 md:px-16 md:pt-0"
    >
      {/* left: story */}
      <Reveal className="mx-auto w-full max-w-xl md:mx-0 md:pl-[6vw]">
        <p data-reveal className="mb-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.4em] opacity-70">
          <span className="h-px w-10 bg-current" /> Baked with love
        </p>
        <h2 data-reveal className="font-display text-5xl leading-none md:text-7xl lg:text-8xl">
          Our story
        </h2>
        <p data-reveal className="mt-8 text-lg leading-relaxed opacity-85 md:text-xl">
          Every cake starts in our home kitchen, with quality ingredients and no shortcuts. From soft
          everyday cakes and cupcakes to fully customised designs for birthdays, baby showers and
          anniversaries, we bake each one fresh to your idea. Then we deliver it to your door, finished
          with creative detail and a whole lot of love.
        </p>
        <div data-reveal className="mt-10">
          <button
            type="button"
            onClick={() => scrollToHash("#cakes")}
            className="group inline-flex h-14 items-center gap-3 rounded-xl border-2 border-current px-8 text-sm font-semibold uppercase tracking-[0.2em] transition-colors duration-300 hover:bg-[var(--page-fg)] hover:text-[var(--page-bg)]"
          >
            Know more
            <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </Reveal>

      {/* right: endless film strips of cakes (pause on hover) */}
      <div className="h-[85vh] md:h-screen">
        <div className={s.strips}>
          {STRIPS.map((st, i) => (
            <FilmStrip key={i} {...st} />
          ))}
        </div>
      </div>
    </section>
  );
}
