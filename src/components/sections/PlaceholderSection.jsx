import Reveal from "@/components/Reveal";

// Temporary section shell. Each one gets replaced 1-by-1 with the real design
// from the reference videos/screenshots. Keep data-bg / data-fg on the real
// section too — that's what drives the page colour change.
export default function PlaceholderSection({ id, index, title, note, bg, fg }) {
  return (
    <section
      id={id}
      data-bg={bg}
      data-fg={fg}
      className="flex min-h-screen items-center px-6 py-24 md:px-16"
    >
      <Reveal className="mx-auto w-full max-w-6xl">
        <p data-reveal className="mb-6 text-sm uppercase tracking-[0.3em] opacity-60">
          {String(index).padStart(2, "0")} — section
        </p>
        <h2 data-reveal className="font-display text-5xl leading-none md:text-8xl">
          {title}
        </h2>
        <p data-reveal className="mt-8 max-w-xl text-lg opacity-75">
          {note}
        </p>
      </Reveal>
    </section>
  );
}
