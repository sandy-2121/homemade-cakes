// All cakes in one place — the hero carousel (and later the cakes list) read from here.
// bg = page colour while this cake is in front, ink = text colour on that background.
// Images: square, cake centred and filling the whole circle, transparent corners (public/cakes/).
export const CAKES = [
  {
    slug: "berry-bliss",
    name: "Berry Bliss",
    type: "Cream Cake",
    desc: "Soft vanilla sponge, whipped cream-cheese frosting, fresh strawberries & blueberries.",
    img: "/cakes/berry-bliss.webp",
    bg: "#E8A0B4",
    ink: "#4A1F33",
  },
  {
    slug: "pistachio-orange",
    name: "Pistachio Orange",
    type: "Tea Cake",
    desc: "Orange-zest sponge, white chocolate glaze, roasted pistachios & redcurrants.",
    img: "/cakes/pistachio-orange.webp",
    bg: "#F5D4BA",
    ink: "#5A3216",
  },
  {
    slug: "rainbow-sprinkle",
    name: "Rainbow Sprinkle",
    type: "Birthday Cake",
    desc: "Strawberry buttercream, pastel piped swirls and a shower of sprinkles.",
    img: "/cakes/rainbow-sprinkle.webp",
    bg: "#A9C6E8",
    ink: "#22355C",
  },
];

export const BRAND = {
  logoTop: "Homemade", // replace with the client's brand name / logo
  logoBottom: "Cakes",
  heroTitle: "HOMEMADE",
};

export const NAV_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "About Us", href: "#about" },
  { label: "Cakes", href: "#cakes" },
  { label: "Contact Us", href: "#contact" },
];
