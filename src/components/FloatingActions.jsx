"use client";

import { useEffect, useState } from "react";
import { scrollToHash } from "@/lib/lenis";
import { CONTACT } from "@/components/sections/Contact";

/** Bottom-right: WhatsApp button (pops in with a chat bubble) + back-to-top (appears after scrolling). */
export default function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const [bubble, setBubble] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const t1 = setTimeout(() => setBubble(true), 3000); // greeting pops up after 3s
    const t2 = setTimeout(() => setBubble(false), 11000);
    return () => { window.removeEventListener("scroll", onScroll); clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const wa = `https://wa.me/${CONTACT.phoneRaw.replace("+", "")}?text=${encodeURIComponent("Hi! I'd like to order a cake.")}`;

  return (
    <div className="fixed bottom-5 right-5 z-[65] flex flex-col items-end gap-3 md:bottom-8 md:right-8">
      {/* back to top */}
      <button type="button" aria-label="Back to top" onClick={() => scrollToHash("#hero")}
        className={`grid h-12 w-12 place-items-center rounded-full bg-[#3b2218] text-white shadow-lg transition-all duration-500 hover:-translate-y-1 ${showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
      </button>

      {/* whatsapp + bubble */}
      <div className="relative flex items-center">
        <div className={`absolute right-[72px] w-max max-w-[220px] origin-right rounded-2xl rounded-br-sm bg-white px-4 py-3 text-sm text-[#2b1a14] shadow-xl transition-all duration-500 ${bubble ? "scale-100 opacity-100" : "pointer-events-none scale-50 opacity-0"}`}>
          <button type="button" aria-label="Close message" onClick={() => setBubble(false)} className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-[#2b1a14] text-[10px] text-white">✕</button>
          Hi! 🎂 Want to order a cake? Chat with us.
        </div>
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="wa-pop relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_25px_-5px_rgba(37,211,102,.6)] transition hover:scale-110 md:h-16 md:w-16">
          <span className="absolute inset-0 animate-ping rounded-full bg-[#25D366] opacity-30" />
          <svg viewBox="0 0 24 24" className="relative h-7 w-7 md:h-8 md:w-8" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3z" /></svg>
        </a>
      </div>
    </div>
  );
}
