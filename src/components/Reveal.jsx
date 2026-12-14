"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

/**
 * Wrap any content: children marked with data-reveal fade + slide up
 * one after another when the block scrolls into view.
 */
export default function Reveal({ children, className = "", as: Tag = "div" }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const items = ref.current.querySelectorAll("[data-reveal]");
      gsap.from(items, {
        y: 60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: ref.current, start: "top 80%" },
      });
    },
    { scope: ref }
  );

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
