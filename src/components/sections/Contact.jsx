"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { NAV_LINKS } from "@/data/cakes";
import { scrollToHash } from "@/lib/lenis";

// Contact details — edit here
export const CONTACT = {
  email: "sandeep27492@gmail.com",
  phone: "+91 99424 71993",
  phoneRaw: "+919942471993",
  address: ["#63, Mantapa (V), Bannerghatta (P)", "Jigani (H), Anekal (Tq)", "Bangalore - 560083"],
  // ⚠️ replace "#" with the real profile links
  social: { instagram: "#", facebook: "#", youtube: "#" },
};

const ICONS = {
  instagram: (
    <path d="M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6zm0 7.9a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zm6.1-8.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM12 2c-2.7 0-3 0-4.1.1C4.4 2.3 2.3 4.4 2.1 7.9 2 9 2 9.3 2 12s0 3 .1 4.1c.2 3.5 2.3 5.6 5.8 5.8 1.1.1 1.4.1 4.1.1s3 0 4.1-.1c3.5-.2 5.6-2.3 5.8-5.8.1-1.1.1-1.4.1-4.1s0-3-.1-4.1c-.2-3.5-2.3-5.6-5.8-5.8C15 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 2.6.1 3.9 1.4 4.1 4.1.1 1 .1 1.3.1 4s0 3-.1 4c-.1 2.6-1.4 3.9-4.1 4.1-1 .1-1.3.1-4 .1s-3 0-4-.1c-2.7-.1-3.9-1.5-4.1-4.1-.1-1-.1-1.3-.1-4s0-3 .1-4C4.1 5.4 5.4 4.1 8 3.9c1-.1 1.3-.1 4-.1z" />
  ),
  facebook: (
    <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z" />
  ),
  youtube: (
    <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.8 15V9l5.7 3-5.7 3z" />
  ),
};

export default function Contact() {
  const section = useRef(null);
  useGSAP(
    () => {
      gsap.from(".ct-reveal", {
        y: 40, opacity: 0, duration: 1, ease: "power3.out", stagger: 0.1,
        scrollTrigger: { trigger: section.current, start: "top 75%" },
      });
    },
    { scope: section }
  );

  return (
    <section id="contact" ref={section} data-bg="#1c1210" data-fg="#f7e3d3" className="relative overflow-hidden text-[#f7e3d3]">
      {/* dark photo background */}
      <Image src="/gallery/butterfly-cake.webp" alt="" fill sizes="100vw" className="object-cover opacity-25 grayscale" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1c1210]/70 via-[#1c1210]/60 to-[#1c1210]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2 md:px-12 md:py-32 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-16">
        <div className="md:col-span-2 lg:col-span-1">
          <p className="ct-reveal text-xs font-semibold uppercase tracking-[0.35em] text-[#d8a77a]">Contact us</p>
          <h2 className="ct-reveal mt-4 font-display text-4xl leading-[1.05] md:text-6xl">Let&apos;s bake your next celebration</h2>
          <p className="ct-reveal mt-6 max-w-md text-base leading-relaxed opacity-75">
            Tell us the date, the occasion and your idea. We&apos;ll get back to you with designs, flavours and a quote.
          </p>
        </div>

        <div className="ct-reveal">
          <h3 className="font-display text-2xl">Address</h3>
          <address className="mt-5 space-y-2 text-base not-italic leading-relaxed opacity-85">
            {CONTACT.address.map((l) => <p key={l}>{l}</p>)}
          </address>
          <div className="mt-7 flex gap-3">
            {Object.entries(CONTACT.social).map(([k, href]) => (
              <a key={k} href={href} target="_blank" rel="noopener noreferrer" aria-label={k[0].toUpperCase() + k.slice(1)}
                 className="grid h-11 w-11 place-items-center rounded-full border border-current/30 transition hover:-translate-y-1 hover:border-[#d8a77a] hover:bg-[#d8a77a] hover:text-[#1c1210]">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor">{ICONS[k]}</svg>
              </a>
            ))}
          </div>
        </div>

        <div className="ct-reveal">
          <h3 className="font-display text-2xl">Contact</h3>
          <a href={`mailto:${CONTACT.email}`} className="mt-5 block break-all text-base opacity-85 hover:text-[#d8a77a]">{CONTACT.email}</a>
          <a href={`tel:${CONTACT.phoneRaw}`} className="mt-4 block whitespace-nowrap font-display text-2xl hover:text-[#d8a77a] xl:text-3xl">{CONTACT.phone}</a>
          <a href={`https://wa.me/${CONTACT.phoneRaw.replace("+", "")}`} target="_blank" rel="noopener noreferrer"
             className="mt-6 inline-flex h-12 items-center rounded-md bg-[#25D366] px-6 text-sm font-semibold uppercase tracking-[0.15em] text-white hover:bg-[#1ebe5a]">
            Order on WhatsApp
          </a>
        </div>
      </div>

      {/* bottom bar */}
      <div className="relative border-t border-current/10 bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center md:flex-row md:px-12 lg:px-16">
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.25em]">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={(e) => { e.preventDefault(); scrollToHash(l.href); }} className="hover:text-[#d8a77a]">{l.label}</a>
            ))}
          </nav>
          <p className="text-xs opacity-60">© 2026 Homemade Cakes. All rights reserved.</p>
        </div>
      </div>
    </section>
  );
}
