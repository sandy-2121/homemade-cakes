"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import CartoonAvatar from "@/components/CartoonAvatar";
import { TESTIMONIALS } from "@/data/testimonials";
import s from "./Reviews.module.css";

/**
 * Reviews — cartoon clothesline.
 * Pinned section: scrolling down slides the cards forward along the rope, scrolling up
 * slides them back (GSAP scrub). Cards swing on their pegs with the scroll speed and
 * wobble back to rest when scrolling stops.
 */
const INK = "#2b1a14";
const CARD_COLORS = ["#FFF3B0", "#C8F7DC", "#CFE8FF", "#E4D4FF", "#FFD8BE"];
const TILTS = [-4, 3, -2, 4, -3, 2, -4, 3, -2, 4];

function Stars() {
  return (
    <div className="flex gap-1" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="h-5 w-5">
          <path
            d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"
            fill="#FFC531"
            stroke={INK}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </div>
  );
}

function Peg() {
  return (
    <div className="absolute left-1/2 top-[-46px] z-20 -translate-x-1/2" aria-hidden="true">
      <div
        className="relative h-[60px] w-[22px] rounded-[7px]"
        style={{
          background: "linear-gradient(90deg,#E3AE6E 0 50%,#C98B48 50% 100%)",
          border: `3px solid ${INK}`,
          boxShadow: `3px 3px 0 ${INK}`,
        }}
      >
        {/* metal spring */}
        <span className="absolute left-[-5px] right-[-5px] top-[24px] h-[7px] rounded-full bg-[#cfd6dd]" style={{ border: `2.5px solid ${INK}` }} />
      </div>
    </div>
  );
}

function Doodles() {
  // decorative hearts, stars and sprinkles in the background
  const items = [
    { t: "heart", x: "6%", y: "18%", s: 34, c: "#FF6F91", r: -12 },
    { t: "star", x: "90%", y: "14%", s: 38, c: "#FFC531", r: 10 },
    { t: "heart", x: "84%", y: "82%", s: 28, c: "#FF6F91", r: 14 },
    { t: "star", x: "12%", y: "84%", s: 30, c: "#9BF6FF", r: -8 },
    { t: "dot", x: "24%", y: "10%", s: 12, c: "#7BDFF2", r: 0 },
    { t: "dot", x: "70%", y: "8%", s: 10, c: "#B8F2A6", r: 0 },
    { t: "dot", x: "50%", y: "92%", s: 12, c: "#FFC531", r: 0 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {items.map((d, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`${s.doodle} absolute`}
          style={{ left: d.x, top: d.y, width: d.s, height: d.s, rotate: `${d.r}deg`, animationDelay: `${-i * 0.7}s` }}
        >
          {d.t === "heart" && (
            <path d="M12 21s-7.5-4.6-9.4-9.2C1.3 8.6 3.4 5 6.8 5c2 0 3.6 1.1 5.2 3 1.6-1.9 3.2-3 5.2-3 3.4 0 5.5 3.6 4.2 6.8C19.5 16.4 12 21 12 21z" fill={d.c} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          )}
          {d.t === "star" && (
            <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z" fill={d.c} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          )}
          {d.t === "dot" && <circle cx="12" cy="12" r="9" fill={d.c} stroke={INK} strokeWidth="2.5" />}
        </svg>
      ))}
    </div>
  );
}

export default function Reviews() {
  const section = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);

  useGSAP(
    () => {
      const swings = gsap.utils.toArray("[data-swing]");
      const rotTo = swings.map((el) => gsap.quickTo(el, "rotation", { duration: 1.2, ease: "elastic.out(1, 0.3)" }));
      let rest;

      const distance = () => track.current.scrollWidth - window.innerWidth;

      gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance() * 1.15}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          refreshPriority: 1, // measure pins before the triggers of later sections
          onUpdate: (self) => {
            gsap.set(bar.current, { scaleX: self.progress });
            // cards trail behind the movement like clothes on a line
            const v = gsap.utils.clamp(-16, 16, -self.getVelocity() / 110);
            rotTo.forEach((fn, i) => fn(v * (0.8 + (i % 3) * 0.15)));
            clearTimeout(rest);
            rest = setTimeout(() => rotTo.forEach((fn) => fn(0)), 140);
          },
        },
      });

      gsap.from(".reviews-head > *", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: section.current, start: "top 70%" },
      });

      ScrollTrigger.refresh();
      return () => clearTimeout(rest);
    },
    { scope: section }
  );

  return (
    <section id="reviews" ref={section} data-bg="#e8c4d4" data-fg="#4b1f33" className="relative flex h-svh flex-col overflow-hidden">
      <Doodles />

      {/* heading */}
      <div className="reviews-head relative z-10 px-6 pt-24 text-center md:pt-28">
        <p className="flex items-center justify-center gap-4 text-xs font-semibold uppercase tracking-[0.45em]">
          <span className="h-px w-10 bg-current md:w-16" /> Sweet words <span className="h-px w-10 bg-current md:w-16" />
        </p>
        <h2 className="mt-3 font-display text-4xl leading-none md:text-6xl">What our customers say</h2>
        <p className="mt-3 text-base opacity-75 md:text-lg">Little notes from happy celebrations.</p>
      </div>

      {/* clothesline */}
      <div className="relative min-h-0 flex-1">
        <div ref={track} className="absolute left-0 top-[64px] flex items-start gap-10 px-[8vw] will-change-transform md:top-[80px] md:gap-16">
          {/* the rope moves with the cards */}
          <div
            className="absolute -left-[50vw] -right-[50vw] top-[-4px] h-[9px] rounded-full"
            style={{
              background: "repeating-linear-gradient(60deg,#C08A4E 0 5px,#8E5B2B 5px 10px)",
              border: `2.5px solid ${INK}`,
              boxShadow: "0 6px 8px rgba(43,26,20,.18)",
            }}
            aria-hidden="true"
          />

          {TESTIMONIALS.map((t, i) => (
            <figure
              key={t.name}
              className="relative shrink-0"
              style={{ rotate: `${TILTS[i % TILTS.length]}deg`, transformOrigin: "50% 0", marginTop: 26 }}
            >
              <div data-swing style={{ transformOrigin: "50% -30px" }}>
                <Peg />
                <div
                  className="w-[260px] rounded-[22px] p-5 md:w-[330px] md:p-7"
                  style={{ background: CARD_COLORS[i % CARD_COLORS.length], border: `3px solid ${INK}`, boxShadow: `7px 7px 0 ${INK}`, color: INK }}
                >
                  <div className="flex items-start justify-between">
                    <div className="w-[70px] md:w-[92px]">
                      <CartoonAvatar {...t.avatar} size="100%" title={`Cartoon portrait of ${t.name}`} />
                    </div>
                    <span className="font-display text-6xl leading-[0.8] opacity-25" aria-hidden="true">“</span>
                  </div>
                  <blockquote className="mt-4 text-[15px] font-medium leading-relaxed md:text-[17px]">{t.quote}</blockquote>
                  <div className="mt-4">
                    <Stars />
                  </div>
                  <figcaption className="mt-4 flex items-center gap-3 border-t-2 border-dashed pt-3" style={{ borderColor: `${INK}33` }}>
                    <div>
                      <p className="font-display text-lg leading-tight md:text-xl">{t.name}</p>
                      <p className="text-xs font-semibold opacity-70">
                        {t.place} · {t.occasion}
                      </p>
                    </div>
                  </figcaption>
                </div>
              </div>
            </figure>
          ))}
        </div>
      </div>

      {/* scroll hint + progress */}
      <div className="relative z-10 mx-auto mb-8 flex items-center gap-4 md:mb-10">
        <span className="text-[11px] font-semibold uppercase tracking-[0.3em] opacity-70">Scroll for more love</span>
        <span className="h-[3px] w-32 overflow-hidden rounded-full bg-current/20">
          <span ref={bar} className="block h-full origin-left scale-x-0 bg-current" />
        </span>
      </div>
    </section>
  );
}
