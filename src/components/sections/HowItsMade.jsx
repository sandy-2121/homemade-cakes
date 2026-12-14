"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { invalidate } from "@react-three/fiber";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const CakeBuild = dynamic(() => import("@/components/three/CakeBuild"), { ssr: false });

/**
 * How it's made — pinned section. Scrolling down builds the 3D cake step by step;
 * scrolling up takes it apart again (everything is driven by one scrubbed progress value).
 */
const STEPS = [
  { title: "Bake fresh sponges", text: "Vanilla, chocolate or red velvet, baked the morning your order goes out." },
  { title: "Fill & layer", text: "Whipped cream and house-made fruit compote between every layer." },
  { title: "Stack the tiers", text: "Each tier levelled and supported, so it reaches you standing tall." },
  { title: "Frost it smooth", text: "A crumb coat, a short chill, then a clean final coat of cream." },
  { title: "Pipe & decorate", text: "Pearl borders, fresh berries and your theme, finished by hand." },
];

// progress where each step begins (matches the build windows in CakeBuild.jsx)
const STEP_STARTS = [0, 0.14, 0.38, 0.58, 0.78];

const TAGS = ["Eggless available", "Custom flavours", "Baked on order day"];

export default function HowItsMade() {
  const section = useRef(null);
  const progress = useRef(0);
  const pctRef = useRef(null);
  const barRef = useRef(null);
  const [step, setStep] = useState(0);
  const [near, setNear] = useState(false); // only create the 3D scene when this section is close to the screen

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "100% 0px" });
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const proxy = { p: 0 };
      gsap.to(proxy, {
        p: 1,
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "+=300%",
          pin: true,
          scrub: 1, // smooth both ways — scroll up and the cake comes apart
          refreshPriority: 1, // measure pins before the triggers of later sections
        },
        onUpdate: () => {
          const p = proxy.p;
          progress.current = p;
          invalidate(); // redraw the 3D scene
          if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
          if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
          let s = 0;
          STEP_STARTS.forEach((a, i) => {
            if (p >= a) s = i;
          });
          setStep(s);
        },
      });

      gsap.from(".how-reveal", {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: { trigger: section.current, start: "top 70%" },
      });

      ScrollTrigger.refresh();
    },
    { scope: section }
  );

  return (
    <section
      id="process"
      ref={section}
      data-bg="#fff4d6"
      data-fg="#5a3a12"
      className="relative h-svh overflow-hidden"
    >
      {/* soft spotlight behind the cake */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 45% 55% at 50% 55%, rgba(255,255,255,.75), transparent 70%)" }}
      />

      {/* 3D cake — full section on desktop, middle band on phones */}
      <div className="absolute inset-x-0 top-[30%] bottom-[24%] md:inset-0">
        {near && <CakeBuild progressRef={progress} />}
      </div>

      {/* left: story */}
      <div className="relative z-10 px-6 pt-24 md:absolute md:left-16 md:top-1/2 md:w-[30vw] md:max-w-md md:-translate-y-1/2 md:p-0">
        <p className="how-reveal mb-3 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.4em] opacity-70 md:mb-5">
          <span className="h-px w-10 bg-current" /> From our kitchen
        </p>
        <h2 className="how-reveal font-display text-4xl leading-[1.02] md:text-6xl">
          Made layer by layer, by hand.
        </h2>
        <p className="how-reveal mt-6 hidden text-base leading-relaxed opacity-80 md:block lg:text-lg">
          No premixes, no freezer stock. Every order is baked fresh, layered with real cream and fruit, then frosted
          and finished by hand on the day it leaves our kitchen. Keep scrolling to watch one come together, or scroll
          back up to take it apart.
        </p>
        <div className="how-reveal mt-6 hidden flex-wrap gap-2 md:flex">
          {TAGS.map((t) => (
            <span key={t} className="rounded-full border border-current/30 px-4 py-1.5 text-xs font-semibold">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* right: progress + steps (desktop) */}
      <div className="absolute right-16 top-1/2 z-10 hidden w-[26vw] max-w-sm -translate-y-1/2 md:block">
        <div className="how-reveal flex items-end justify-between border-b border-current/20 pb-4">
          <span className="text-[11px] font-semibold uppercase leading-tight tracking-[0.3em] opacity-60">
            Cake
            <br />
            ready
          </span>
          <span className="font-display text-7xl leading-none tabular-nums lg:text-8xl">
            <span ref={pctRef}>000</span>
            <span className="text-2xl opacity-60">%</span>
          </span>
        </div>
        <ol className="how-reveal">
          {STEPS.map((s, i) => {
            const done = i < step;
            const on = i === step;
            return (
              <li
                key={s.title}
                className="border-b border-current/15 py-3 transition-opacity duration-500"
                style={{ opacity: on ? 1 : done ? 0.75 : 0.35 }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-current text-[10px] transition-colors duration-500"
                    style={{ background: done || on ? "currentColor" : "transparent" }}
                  >
                    {done && <span className="text-[var(--page-bg)]">✓</span>}
                  </span>
                  <span className="text-xs font-semibold tracking-widest opacity-60">0{i + 1}</span>
                  <span className="font-semibold">{s.title}</span>
                </div>
                <div
                  className="grid transition-[grid-template-rows] duration-500"
                  style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
                >
                  <p className="overflow-hidden pl-[3.25rem] text-sm leading-relaxed opacity-80">
                    <span className="block pt-1.5">{s.text}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {/* phone: current step under the cake */}
      <div className="absolute inset-x-6 bottom-10 z-10 md:hidden">
        <div className="mb-3 flex gap-1.5">
          {STEPS.map((s, i) => (
            <span key={s.title} className="h-1 flex-1 rounded-full bg-current transition-opacity duration-500" style={{ opacity: i <= step ? 1 : 0.2 }} />
          ))}
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.3em] opacity-60">Step 0{step + 1} / 05</p>
        <p className="mt-1 font-display text-2xl">{STEPS[step].title}</p>
        <p className="mt-1 text-sm leading-relaxed opacity-80">{STEPS[step].text}</p>
      </div>

      {/* scroll hint + progress line (desktop) */}
      <div className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-4 md:flex">
        <span className="text-[11px] font-semibold uppercase tracking-[0.3em] opacity-60">Scroll to bake</span>
        <span className="h-[2px] w-32 overflow-hidden rounded bg-current/15">
          <span ref={barRef} className="block h-full origin-left bg-current" style={{ transform: "scaleX(0)" }} />
        </span>
      </div>
    </section>
  );
}
