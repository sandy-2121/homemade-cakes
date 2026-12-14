"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { getLenis, scrollToHash } from "@/lib/lenis";
import { BRAND, CAKES, NAV_LINKS } from "@/data/cakes";

/**
 * Fixed header: menu button (left) · logo (centre) · cart (right).
 * Colours follow the page colours (--page-bg / --page-fg), so the header
 * re-tints itself with every cake in the hero and every section below.
 * The menu opens as a full-screen panel that grows out of the menu button.
 */
export default function Header() {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const tl = useRef(null);

  useGSAP(() => {
    gsap.set(panel.current, { clipPath: "circle(0% at 3.5rem 3rem)", visibility: "hidden" });
    tl.current = gsap
      .timeline({ paused: true })
      .set(panel.current, { visibility: "visible" })
      .to(panel.current, { clipPath: "circle(150% at 3.5rem 3rem)", duration: 0.9, ease: "power3.inOut" })
      .from(".menu-link", { yPercent: 110, duration: 0.8, ease: "expo.out", stagger: 0.07 }, "-=0.35")
      .from(".menu-aside", { opacity: 0, y: 20, duration: 0.6, stagger: 0.08 }, "<0.15");
  });

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      tl.current?.timeScale(1).play();
      lenis?.stop();
    } else {
      tl.current?.timeScale(1.6).reverse();
      lenis?.start();
    }
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    setTimeout(() => scrollToHash(href), 450);
  };

  // header uses the inverted colours while the menu panel is open
  const fg = open ? "var(--page-bg)" : "var(--page-fg)";

  return (
    <>
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex items-center justify-between px-4 pt-4 md:px-10 md:pt-6"
        style={{ color: fg, transition: "color .4s ease" }}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="nav-square pointer-events-auto"
        >
          <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M4 7h16" style={{ transformOrigin: "12px 7px", transition: "transform .4s ease", transform: open ? "translateY(5px) rotate(45deg)" : "none" }} />
            <path d="M4 12h16" style={{ transition: "opacity .2s ease", opacity: open ? 0 : 1 }} />
            <path d="M4 17h16" style={{ transformOrigin: "12px 17px", transition: "transform .4s ease", transform: open ? "translateY(-5px) rotate(-45deg)" : "none" }} />
          </svg>
        </button>

        {/* Logo — swap this block for <Image src="/logo.png" .../> once the client's logo is ready */}
        <a
          href="#hero"
          onClick={(e) => go(e, "#hero")}
          className="pointer-events-auto absolute left-1/2 top-4 -translate-x-1/2 text-center leading-none md:top-6"
          aria-label={`${BRAND.logoTop} ${BRAND.logoBottom} — home`}
        >
          <span className="block font-display text-[22px] md:text-[28px]">{BRAND.logoTop}</span>
          <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.55em] md:text-[11px]">
            {BRAND.logoBottom}
          </span>
        </a>

        <a href="#contact" onClick={(e) => go(e, "#contact")} aria-label="Cart" className="nav-square pointer-events-auto relative">
          <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 4h2.2l2.1 10.2a1.6 1.6 0 0 0 1.6 1.3h7.9a1.6 1.6 0 0 0 1.6-1.2L20 8H6.2" />
            <circle cx="9.5" cy="19.5" r="1.3" />
            <circle cx="17" cy="19.5" r="1.3" />
          </svg>
          {/* cart count — wire up when ordering is added */}
          <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-bold" style={{ background: fg, color: open ? "var(--page-fg)" : "var(--page-bg)" }}>
            0
          </span>
        </a>
      </header>

      {/* Full-screen menu */}
      <nav
        ref={panel}
        aria-hidden={!open}
        className="fixed inset-0 z-50 flex flex-col justify-center px-8 md:flex-row md:items-center md:justify-between md:px-24"
        style={{ background: "var(--page-fg)", color: "var(--page-bg)" }}
      >
        <ul className="space-y-1 md:space-y-2">
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} className="overflow-hidden">
              <a
                href={l.href}
                tabIndex={open ? 0 : -1}
                onClick={(e) => go(e, l.href)}
                className="menu-link group flex items-baseline gap-4 font-display text-[40px] leading-[1.2] sm:text-6xl md:text-8xl"
              >
                <span className="text-xs font-semibold tracking-[0.3em] opacity-50 md:text-sm">0{i + 1}</span>
                <span className="transition-transform duration-300 group-hover:translate-x-3">{l.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-12 space-y-8 text-sm md:mt-0 md:max-w-xs md:text-right">
          <div className="menu-aside">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.4em] opacity-60">Our cakes</p>
            {CAKES.map((c) => (
              <p key={c.slug} className="text-base">{c.name}</p>
            ))}
          </div>
          <div className="menu-aside">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.4em] opacity-60">Order</p>
            <p className="text-base">+91 99424 71993</p>
            <p className="text-base">Jigani, Anekal, Bangalore - 560083</p>
          </div>
        </div>
      </nav>
    </>
  );
}
