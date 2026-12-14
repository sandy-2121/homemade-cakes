// Tiny shared handle to the Lenis instance so any component can scroll / pause it.
let instance = null;

export const setLenis = (l) => {
  instance = l;
};
export const getLenis = () => instance;

export function scrollToHash(hash) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (instance) instance.scrollTo(el, { duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}
