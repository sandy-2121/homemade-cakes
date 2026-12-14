"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Every <section data-bg="#hex" data-fg="#hex"> on the page sets the colour of
 * the whole page while it is in the middle of the screen.
 * Colours animate smoothly in both directions (scrolling down and up).
 * (The hero sets the colours itself from the cake in front, so it has no data-bg.)
 */
export default function BgColorChanger() {
  useGSAP(() => {
    const root = document.documentElement;
    const sections = gsap.utils.toArray("[data-bg]");

    const setColors = (el) =>
      gsap.to(root, {
        "--page-bg": el.dataset.bg,
        "--page-fg": el.dataset.fg || "#2b1a12",
        duration: 0.9,
        ease: "power2.out",
        overwrite: "auto",
      });


    sections.forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onEnter: () => setColors(el),
        onEnterBack: () => setColors(el),
      });
    });
  });

  return null;
}
