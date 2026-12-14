"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { getLenis, scrollToHash } from "@/lib/lenis";
import { PRODUCTS } from "@/data/products";

/**
 * Signature cakes — pinned horizontal carousel.
 * While this section is on screen, scrolling down slides the cakes across one by one
 * (GSAP ScrollTrigger: pin + scrub + snap). The page only moves on to the next
 * section after the last cake has reached the centre.
 * The ‹ › buttons jump one cake at a time by scrolling to that cake's position.
 */
const LAST = PRODUCTS.length - 1;

export default function Cakes() {
  const section = useRef(null);
  const track = useRef(null);
  const bar = useRef(null);
  const st = useRef(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray("[data-card]");
      const distance = () => track.current.scrollWidth - window.innerWidth;

      // the card nearest the centre is full size, the others shrink and dim a little
      const setters = cards.map((c) => ({
        scale: gsap.quickSetter(c, "scale"),
        opacity: gsap.quickSetter(c, "opacity"),
      }));
      function focusCards() {
        const mid = window.innerWidth / 2;
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          const d = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / (r.width * 1.6));
          setters[i].scale(1 - d * 0.12);
          setters[i].opacity(1 - d * 0.25);
        });
      }

      const tween = gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          refreshPriority: 1, // measure this pin before the triggers of the sections below
          snap: { snapTo: 1 / LAST, duration: { min: 0.2, max: 0.6 }, delay: 0.05, ease: "power1.inOut" },
          onUpdate: (self) => {
            setActive(Math.round(self.progress * LAST));
            gsap.set(bar.current, { scaleX: self.progress });
            focusCards();
          },
        },
      });
      st.current = tween.scrollTrigger;
      focusCards();

      // headline reveal
      gsap.from(".cakes-head > *", {
        y: 50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: section.current, start: "top 75%" },
      });

      ScrollTrigger.refresh();
    },
    { scope: section }
  );

  const go = (dir) => {
    const s = st.current;
    if (!s) return;
    const idx = Math.max(0, Math.min(LAST, active + dir));
    const y = s.start + ((s.end - s.start) * idx) / LAST;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { duration: 1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section
      id="cakes"
      ref={section}
      data-bg="#3b2218"
      data-fg="#fbe9e1"
      className="relative flex h-svh flex-col overflow-hidden"
    >
      {/* heading row */}
      <div className="cakes-head flex items-end justify-between gap-6 px-6 pt-24 md:px-16 md:pt-28">
        <div>
          <p className="mb-3 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.4em] opacity-70">
            <span className="h-px w-10 bg-current" /> Our creations
          </p>
          <h2 className="font-display text-4xl leading-none md:text-6xl lg:text-7xl">Signature cakes</h2>
        </div>
        <p className="shrink-0 font-display text-3xl leading-none md:text-5xl" aria-live="polite">
          {String(active + 1).padStart(2, "0")}
          <span className="text-base opacity-60 md:text-xl"> / {String(PRODUCTS.length).padStart(2, "0")}</span>
        </p>
      </div>

      {/* sliding track — side padding lets the first and last cards sit in the centre */}
      <div className="flex min-h-0 flex-1 items-center">
        <div
          ref={track}
          className="flex items-center gap-6 will-change-transform md:gap-10"
          style={{ paddingInline: "calc(50vw - var(--card-w) / 2)", "--card-w": "min(370px, max(26vw, min(70vw, 320px)), calc((100svh - 300px) * 0.62))" }}
        >
          {PRODUCTS.map((p, i) => (
            <article
              key={p.slug}
              data-card
              className="shrink-0 overflow-hidden rounded-[28px] bg-white text-[#3b2218] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]"
              style={{ width: "var(--card-w)" }}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${PRODUCTS.length}: ${p.name}`}
            >
              <div className="relative aspect-[4/5] bg-white">
                <Image src={p.img} alt={`${p.name} cake`} fill sizes="(max-width: 768px) 70vw, 370px" className="object-contain" />
              </div>
              <div className="flex items-end justify-between gap-3 border-t border-[#3b2218]/10 px-5 py-4">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] opacity-60">{p.category}</p>
                  <h3 className="mt-1 font-display text-lg leading-tight lg:text-xl">{p.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToHash("#contact")}
                  className="shrink-0 rounded-full border border-current px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors hover:bg-[#3b2218] hover:text-white"
                >
                  Order
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ‹ › buttons at the middle of the left and right edges */}
      {[
        { dir: -1, label: "Previous cake", side: "left-3 md:left-8", d: "M15 5l-7 7 7 7", off: active === 0 },
        { dir: 1, label: "Next cake", side: "right-3 md:right-8", d: "M9 5l7 7-7 7", off: active === LAST },
      ].map((b) => (
        <button
          key={b.dir}
          type="button"
          aria-label={b.label}
          onClick={() => go(b.dir)}
          disabled={b.off}
          className={`absolute top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-current/40 bg-[var(--page-bg)]/60 backdrop-blur transition hover:bg-[var(--page-fg)] hover:text-[var(--page-bg)] disabled:pointer-events-none disabled:opacity-25 md:h-16 md:w-16 ${b.side}`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5 md:h-6 md:w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={b.d} />
          </svg>
        </button>
      ))}

      {/* progress line */}
      <div className="mx-6 mb-8 h-[2px] overflow-hidden rounded bg-current/15 md:mx-16 md:mb-10">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-current" />
      </div>
    </section>
  );
}
