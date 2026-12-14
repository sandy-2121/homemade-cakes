"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { scrollToHash } from "@/lib/lenis";
import { BRAND, CAKES } from "@/data/cakes";
import s from "./Hero.module.css";

/* ------------------------------------------------------------------ *
 *  Rotating cake hero ("lazy-susan" carousel)
 *  Cakes sit on a marble ring seen from above. Every few seconds the
 *  ring turns one step: the front cake swings out to the upper-left,
 *  the upper-right cake swings down into the centre and grows, and the
 *  page colours + cake name crossfade to the new cake.
 * ------------------------------------------------------------------ */

const HOLD = 2000; // ms a cake stays in front
const TURN = 750; // ms the turn takes
const RING_BAND = (462.5 + 354) / 2 / 462.5; // cakes sit on the middle of the marble band
const RING_IMG = { size: 1024, outer: 462.5 };

// At least 5 places on the ring so the side cakes sit high in the corners.
// With 3 cakes the ring holds 6 places: A B C A B C (front, next and previous are always different).
const SLOTS = (() => {
  const out = [];
  while (out.length < 5 || out.length % CAKES.length) out.push(out.length % CAKES.length);
  return out;
})();
const N_SLOTS = SLOTS.length;
const STEP = 360 / N_SLOTS;

// Fixed decorative sprinkles (seeded so server + client render the same)
const SPRINKLES = (() => {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const colors = ["#f6a5c0", "#ffd166", "#7bdff2", "#b8f2a6", "#ffffff", "#c3a6ff", "#ff8fa3"];
  return Array.from({ length: 22 }, (_, i) => ({
    x: i % 2 ? 0.9 + rnd() * 0.08 : 0.02 + rnd() * 0.08,
    y: 0.28 + rnd() * 0.68,
    r: Math.round(rnd() * 180),
    len: rnd() > 0.3 ? 16 + rnd() * 10 : 8,
    c: colors[i % colors.length],
    d: (rnd() * 3).toFixed(2),
  }));
})();

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`;
};
const ease = gsap.parseEase("power1.inOut");

export default function Hero() {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const ringShadowRef = useRef(null);
  const titleRef = useRef(null);
  const nameRef = useRef(null);
  const nameMainRef = useRef(null);
  const nameSubRef = useRef(null);
  const descRef = useRef(null);
  const numRef = useRef(null);
  const dotsRef = useRef(null);
  const cakeRefs = useRef([]);
  const shadowRefs = useRef([]);

  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduce ? 3000 : HOLD;
    const turn = reduce ? 1 : TURN;

    let L = null; // current layout (design units)
    let active = true; // hero owns the page colours while it's in view
    let shown = -1; // cake index currently shown in the labels
    let lastBg = "", lastFg = "";
    let raf = 0;
    let cancelled = false;

    /* ---------- layout ---------- */
    function layout() {
      const W = window.innerWidth;
      const H = hero.clientHeight;
      const portrait = W / H < 0.9;
      let u, sw, sh, R, big, small, bowlY, nameTop, copyTop, titleTop, titleW, titleMax;

      if (!portrait) {
        u = H < 560 ? Math.min(W / 1440, H / 770) : Math.min(W / 1440, H / 900);
        sw = 1440; sh = 900; R = 430; big = 430; small = 270; bowlY = 385;
        nameTop = bowlY + big / 2 + 22;
        copyTop = 390;
        titleTop = 700;
        titleW = 1000; titleMax = 190;
      } else {
        u = Math.min(W / 390, H / 760);
        sw = 390; sh = H / u; R = 215; big = 250; small = 150;
        const top = 96;
        const stackH = big + 14 + 66 + 172 + 60;
        const avail = sh - 24 - top;
        bowlY = top + Math.max(0, (avail - stackH) * 0.45) + big / 2;
        nameTop = bowlY + big / 2 + 14;
        copyTop = nameTop + 66;
        titleTop = copyTop + 172;
        titleW = 340; titleMax = 70;
      }

      hero.classList.toggle(s.portrait, portrait);
      hero.style.setProperty("--u", `${u}px`);
      stage.style.setProperty("--sw", sw);
      stage.style.setProperty("--sh", sh);
      stage.style.setProperty("--name-top", nameTop);
      stage.style.setProperty("--copy-top", copyTop);
      stage.style.setProperty("--title-top", titleTop);

      const cx = sw / 2;
      const cy = bowlY - R;
      L = { u, cx, cy, R, big, small };

      // title: fit to the target width
      const t = titleRef.current;
      t.style.fontSize = "100px";
      const fit = (100 * titleW * u) / t.scrollWidth;
      t.style.fontSize = `${Math.min(fit, titleMax * u)}px`;

      // cakes
      const size = big;
      cakeRefs.current.forEach((el) => {
        el.style.width = el.style.height = `${size * u}px`;
      });
      shadowRefs.current.forEach((el) => {
        el.style.width = el.style.height = `${size * 1.12 * u}px`;
      });

      // ring: D = diameter of the marble ring so its band passes through the cake centres
      const D = (2 * R) / RING_BAND;
      const img = (RING_IMG.size * (D / 2)) / RING_IMG.outer;
      L.ringImg = img;
      ringRef.current.style.width = ringRef.current.style.height = `${img * u}px`;
      const ro = (D / 2) * u;
      const ri = (D / 2) * (354 / 462.5) * u;
      const rs = ringShadowRef.current;
      rs.style.width = rs.style.height = `${D * u}px`;
      rs.style.background = `radial-gradient(circle closest-side, transparent ${ri - 10 * u}px, rgba(25,12,45,.16) ${ri + 6 * u}px, rgba(25,12,45,.16) ${ro - 4 * u}px, transparent ${ro + 14 * u}px)`;
      rs.style.transform = `translate(${(cx - D / 2) * u}px, ${(cy - D / 2 + 10) * u}px)`;
      L.D = D;
    }

    /* ---------- one frame ---------- */
    function render(p) {
      const { u, cx, cy, R, big, small, ringImg } = L;
      const k = Math.floor(p);
      const t = p - k;
      const cur = CAKES[SLOTS[k % N_SLOTS]];
      const nxt = CAKES[SLOTS[(k + 1) % N_SLOTS]];

      // page colours crossfade during the turn
      if (active) {
        const bg = t ? mix(cur.bg, nxt.bg, t) : cur.bg;
        const fg = t ? mix(cur.ink, nxt.ink, t) : cur.ink;
        if (bg !== lastBg || fg !== lastFg) {
          root.style.setProperty("--page-bg", bg);
          root.style.setProperty("--page-fg", fg);
          lastBg = bg;
          lastFg = fg;
        }
      }

      // labels: old name fades up & out, new one fades in from below
      const first = t < 0.5;
      const idx = SLOTS[(k + (first ? 0 : 1)) % N_SLOTS];
      if (idx !== shown) {
        shown = idx;
        const c = CAKES[idx];
        nameMainRef.current.textContent = c.name;
        nameSubRef.current.textContent = c.type;
        descRef.current.textContent = c.desc;
        numRef.current.textContent = String(idx + 1).padStart(2, "0");
        [...dotsRef.current.children].forEach((d, i) => d.classList.toggle(s.dotActive, i === idx));
      }
      const o = first ? 1 - 2 * t : 1 - 2 * (1 - t);
      const dy = first ? -2 * t * 10 * u : 2 * (1 - t) * 10 * u;
      for (const el of [nameRef.current, descRef.current]) {
        el.style.opacity = o;
        el.style.transform = `translateY(${dy}px)`;
      }

      // ring turns with the cakes
      ringRef.current.style.transform = `translate(${(cx - ringImg / 2) * u}px, ${(cy - ringImg / 2) * u}px) rotate(${p * STEP}deg)`;

      // cakes on the ring
      for (let i = 0; i < N_SLOTS; i++) {
        let diff = (((i - p) % N_SLOTS) + N_SLOTS) % N_SLOTS;
        if (diff >= N_SLOTS / 2) diff -= N_SLOTS;
        const ad = Math.abs(diff);
        const ang = ((90 - diff * STEP) * Math.PI) / 180;
        const x = cx + R * Math.cos(ang);
        const y = cy + R * Math.sin(ang);
        const scale = ad <= 1 ? 1 + (small / big - 1) * ad : small / big - (ad - 1) * 0.08;
        const op = Math.min(1, Math.max(0, 1 - (ad - 1.3) / 0.5)); // far cakes fade out (only matters on tall phones)
        const z = 4 + Math.round(100 - ad * 20);

        const el = cakeRefs.current[i];
        el.style.transform = `translate(${(x - big / 2) * u}px, ${(y - big / 2) * u}px) scale(${scale}) rotate(${(p - i) * STEP}deg)`;
        el.style.zIndex = z;
        el.style.opacity = op;

        const sh = shadowRefs.current[i];
        const ss = big * 1.12;
        sh.style.transform = `translate(${(x - ss / 2) * u}px, ${(y - ss / 2 + 0.05 * big * scale) * u}px) scale(${scale})`;
        sh.style.zIndex = z - 1;
        sh.style.opacity = op;
      }
    }

    /* ---------- loop ---------- */
    let step = 0;
    let phaseStart = null;
    let last = 0;
    function frame(now) {
      if (phaseStart === null) phaseStart = last = now;
      if (now - last > 250) phaseStart += now - last; // tab was hidden: resume from a hold
      last = now;
      const e = now - phaseStart;
      let p;
      if (e < hold) p = step;
      else if (e < hold + turn) p = step + ease((e - hold) / turn);
      else {
        step = (step + 1) % N_SLOTS;
        phaseStart += hold + turn;
        p = step;
      }
      if (active) render(p);
      raf = requestAnimationFrame(frame);
    }

    // hero controls the page colours only while it's the section in view
    const st = ScrollTrigger.create({
      trigger: hero,
      start: "top 55%",
      end: "bottom 55%",
      onToggle: (self) => {
        active = self.isActive;
        if (active) {
          gsap.killTweensOf(root);
          lastBg = lastFg = ""; // force a repaint of the hero colours
        }
      },
    });

    const onResize = () => {
      layout();
    };

    // wait for images + fonts, then start
    const imgs = [ringRef.current, ...cakeRefs.current];
    Promise.all([
      document.fonts.ready,
      ...imgs.map((im) => (im.complete ? Promise.resolve() : im.decode().catch(() => {}))),
    ]).then(() => {
      if (cancelled) return;
      layout();
      render(0);
      hero.classList.add(s.ready);
      window.addEventListener("resize", onResize);
      raf = requestAnimationFrame(frame);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      st.kill();
    };
  }, []);

  const first = CAKES[0];

  return (
    <section id="hero" ref={heroRef} className={s.hero} aria-label="Our cakes">
      <div className={s.waves} />

      <div ref={stageRef} className={s.stage}>
        <div ref={ringShadowRef} className={s.layer} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={ringRef} src="/hero/ring.webp" alt="" className={`${s.layer} ${s.ring}`} draggable={false} />

        <h1 ref={titleRef} className={s.title}>
          {BRAND.heroTitle}
        </h1>

        {SLOTS.map((cakeIdx, i) => (
          <div key={`sh${i}`} ref={(el) => (shadowRefs.current[i] = el)} className={`${s.layer} ${s.cakeShadow}`} />
        ))}
        {SLOTS.map((cakeIdx, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`c${i}`}
            ref={(el) => (cakeRefs.current[i] = el)}
            src={CAKES[cakeIdx].img}
            alt=""
            draggable={false}
            className={`${s.layer} ${s.cake}`}
          />
        ))}

        {SPRINKLES.map((p, i) => (
          <span
            key={i}
            className={s.sprinkle}
            style={{
              left: `${p.x * 100}%`,
              top: `${p.y * 100}%`,
              width: `calc(${p.len} * var(--u))`,
              height: "calc(8 * var(--u))",
              background: p.c,
              rotate: `${p.r}deg`,
              animationDelay: `-${p.d}s`,
            }}
          />
        ))}

        {/* cake name under the cake */}
        <div ref={nameRef} className={s.name} aria-live="polite">
          <p ref={nameMainRef} className={s.nameMain}>{first.name}</p>
          <p ref={nameSubRef} className={s.nameSub}>{first.type}</p>
        </div>

        {/* left: tagline + description + order */}
        <div className={s.copy}>
          <div className={s.eyebrow}>Freshly baked</div>
          <p ref={descRef} className={s.desc}>{first.desc}</p>
          <button type="button" className={s.buy} onClick={() => scrollToHash("#contact")}>
            ORDER NOW
          </button>
        </div>

        {/* right: counter */}
        <div className={s.counter} aria-hidden="true">
          <div className={s.counterNum}>
            <span ref={numRef}>01</span>
          </div>
          <div className="mt-1 opacity-70">/ {String(CAKES.length).padStart(2, "0")}</div>
          <div ref={dotsRef} className={s.dots}>
            {CAKES.map((c, i) => (
              <span key={c.slug} className={`${s.dot} ${i === 0 ? s.dotActive : ""}`} />
            ))}
          </div>
        </div>
      </div>

      <div className={s.vignette} />
    </section>
  );
}
