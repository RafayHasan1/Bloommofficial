// ============================================================================
// PRODUCT LIST: this is the file to edit when you want to change a name or price.
//
//   name: "Pink Polka Charm",   <- change the name between the quotes
//   price: 2999,                <- change the price (numbers only: no Rs, no commas)
//   was: 3500,                  <- OPTIONAL: add this line to show an old, crossed-out price
//   measurements: "Length 54 in, chest 60 in",  <- OPTIONAL: real garment measurements
//   hidden: true,               <- OPTIONAL: add this line to hide a product (e.g. sold out)
//
// Do not change "id". Keep every quote " and comma , in place.
// To add a product: copy a whole block from { to }, paste it below the last one,
// give it a new id, and put its photos in /public/products.
// The first image in "images" is the cover shown in the shop.
// ============================================================================
import { SHOW_SAMPLE_PRODUCTS } from "./config";

export type Category = "kaftan" | "scrunchie" | "mehendi" | "nails";

export type Product = {
  id: string;
  category: Category;
  name: string;
  price: number; // PKR
  was?: number; // old price, shows as a strikethrough
  tag?: string; // small label on the photo
  free?: string; // free gift note
  universal?: boolean; // one size fits all
  measurements?: string; // real garment measurements, shown under the size
  description: string;
  images: string[]; // empty = an illustrated placeholder is drawn
  colors?: { name: string; hex: string }[];
  sizes?: string[];
  bg: "petal" | "sage" | "lilac";
  sample?: boolean; // placeholder product, replace with a real one
  hidden?: boolean; // true = not shown in the shop and cannot be ordered
};

const ALL_PRODUCTS: Product[] = [
  {
    id: "k1",
    category: "kaftan",
    name: "Pink Polka Charm",
    price: 2999,
    universal: true,
    bg: "petal",
    description:
      "A flowy kaftan in soft pink with a scattered navy polka print. It has a relaxed V-neckline, wide flowing sleeves, and a gathered drawstring waist finished with lilac tassels. One size fits all, and the drawstring lets you adjust the waist to your shape.",
    images: ["/products/polka-cover.jpg", "/products/polka-angle.jpg", "/products/polka-front.jpg", "/products/polka-back.jpg"],
  },
  {
    id: "k2",
    category: "kaftan",
    name: "Floral Boho",
    price: 2500,
    universal: true,
    bg: "petal",
    description:
      "A statement kaftan in a patchwork-style floral print with deep pink, red and soft blue panels. It has a relaxed V-neckline, wide flowing sleeves, and a drawstring waist with tassels. One size fits all, and the drawstring lets you adjust the waist to your shape.",
    images: ["/products/floral-cover.jpg", "/products/floral-back.jpg", "/products/floral-side.jpg", "/products/floral-charms.jpg"],
  },
  {
    id: "k3",
    category: "kaftan",
    name: "Pink Zebra",
    price: 2500,
    universal: true,
    bg: "petal",
    description:
      "A breezy kaftan in a bold black-and-blush zebra print, crafted from soft, lightweight Malai lawn. Featuring a classic V-neckline, flowy wide sleeves, an adjustable waist belt, and chic black tassel detailing. Soft, breathable, and perfect for year-round comfort.\n\nSize: One size fits all.\n\nEffortlessly stylish and endlessly comfortable — your next wardrobe favourite awaits!",
    images: ["/products/zebra-cover.jpg", "/products/zebra-mannequin.jpg", "/products/zebra-full.jpg", "/products/zebra-tassels.jpg"],
  },
  {
    id: "k4",
    category: "kaftan",
    name: "Santorini Blue",
    price: 2500,
    universal: true,
    tag: "Free scrunchie",
    free: "Free matching scrunchie",
    bg: "lilac",
    description:
      "A kaftan in a bold cobalt blue and ivory tile-inspired paisley print, with a drawstring waist finished with matching blue tassels. Relaxed and flowy. One size fits all. Comes with a matching scrunchie made from the same fabric, free with your order.",
    images: ["/products/santorini-mannequin.jpg", "/products/santorini-flat.jpg", "/products/santorini-cover.jpg", "/products/santorini-scrunchie.jpg"],
  },
  {
    id: "k5",
    category: "kaftan",
    name: "Ruby Noir",
    price: 2999,
    universal: true,
    bg: "petal",
    description:
      "A bold kaftan in deep black with large fuchsia and soft pink rose shapes and scattered leaves. The drawstring waist is finished with lace charms, and the Bloom label sits at the neckline. Relaxed and flowy. One size fits all.",
    images: ["/products/fuchsia-model.jpg", "/products/fuchsia-model2.jpg", "/products/fuchsia-hanger.jpg", "/products/fuchsia-cover.jpg", "/products/fuchsia-charms.jpg"],
  },
  {
    id: "k7",
    category: "kaftan",
    name: "Leopard",
    price: 2999,
    universal: true,
    bg: "sage",
    description:
      "A bold kaftan in a golden leopard print with black spots on a warm, creamy base. The drawstring waist is finished with black lace charms. Relaxed and flowy. One size fits all.",
    images: ["/products/leopard-cover.jpg", "/products/leopard-charm.jpg"],
  },
  {
    id: "k8",
    category: "kaftan",
    name: "Coral Paisley",
    price: 2999,
    universal: true,
    bg: "petal",
    description:
      "A light and airy kaftan in an intricate coral-red botanical paisley print on a soft white base. It has a V-neckline, flowing sleeves, and a drawstring waist finished with red tassels. Relaxed and flowy. One size fits all.",
    images: ["/products/paisley-model.jpg", "/products/paisley-promo.jpg", "/products/paisley-hanger.jpg", "/products/paisley-fabric.jpg"],
  },
  {
    id: "k9",
    category: "kaftan",
    name: "Red Hibiscus",
    price: 2999,
    universal: true,
    bg: "lilac",
    description:
      "A cheerful kaftan in vivid red with large white hibiscus flowers all over. The drawstring waist is finished with red crochet-lace flower charms. Relaxed and flowy. One size fits all.",
    images: ["/products/hibiscus-model.jpg", "/products/hibiscus-hanger.jpg", "/products/hibiscus-charms.jpg"],
  },
  {
    id: "k10",
    category: "kaftan",
    name: "Poppy Folk",
    price: 2999,
    universal: true,
    bg: "sage",
    description:
      "A statement kaftan in rich poppy red with cream folk-style flowers and leaves. It has a V-neckline, wide flowing sleeves, and a drawstring waist finished with little flower charms and tassels. Relaxed and flowy. One size fits all.",
    images: ["/products/folk-cover.jpg", "/products/folk-front.jpg"],
  },
  {
    id: "k11",
    category: "kaftan",
    name: "Cocoa Polka",
    price: 2999,
    universal: true,
    bg: "petal",
    description:
      "A flowy kaftan in rich cocoa brown with large cream polka dots. It has a V-neckline, wide flowing sleeves, and a drawstring waist finished with soft pink lace tassels. Relaxed and flowy. One size fits all.",
    images: ["/products/cocoa-cover.jpg", "/products/cocoa-closeup.jpg"],
  },
  {
    id: "k12",
    category: "kaftan",
    name: "Sage Daisy",
    price: 2999,
    universal: true,
    bg: "sage",
    description:
      "A soft kaftan in sage green with a small cream daisy print. It has a V-neckline, wide flowing sleeves, and a gathered drawstring waist with braided cords and matching tassels. Relaxed and flowy. One size fits all.",
    images: ["/products/sage-cover.jpg"],
  },
  // ---- Mehendi stickers: gold henna-style temporary tattoo sheets. Prices are placeholders, set your own. ----
  {
    id: "m1",
    category: "mehendi",
    name: "Butterfly Garden",
    price: 800,
    bg: "petal",
    description:
      "A gold sheet with a lotus mandala centrepiece, curling vines, butterflies, flowers and little love hearts. Leaf bands and swirl borders are included for wrists and arms. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-butterfly-garden.jpg", "/products/mehendi-instructions.jpg"],
  },
  {
    id: "m2",
    category: "mehendi",
    name: "Golden Feathers",
    price: 800,
    bg: "sage",
    description:
      "A boho sheet of patterned gold feathers in different sizes, three small mandalas and a woven band. Wear them on the arm, shoulder or collarbone. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-golden-feathers.jpg", "/products/mehendi-instructions.jpg"],
  },
  {
    id: "m3",
    category: "mehendi",
    name: "Royal Mandala",
    price: 900,
    tag: "Bestseller",
    bg: "petal",
    description:
      "A full-size sheet with two large mandalas, ornate paisley drops, an arrow band and geometric bracelet strips. Made for weddings, mehendi nights and Eid. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-royal-mandala.jpg", "/products/mehendi-instructions.jpg"],
  },
  {
    id: "m4",
    category: "mehendi",
    name: "Moonlit Lace",
    price: 800,
    bg: "lilac",
    description:
      "Fine gold lace arches, crescent moons, stars and a jewelled drop necklace design, plus a trailing vine. Delicate and elegant for the neckline, shoulders and arms. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-moonlit-lace.jpg", "/products/mehendi-instructions.jpg"],
  },
  {
    id: "m5",
    category: "mehendi",
    name: "Heartvine Bands",
    price: 800,
    bg: "sage",
    description:
      "Two long heart-pattern bands for the arm, with flowering branches, leafy sprigs and tall paisley columns. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-heartvine-bands.jpg", "/products/mehendi-instructions.jpg"],
  },
  {
    id: "m6",
    category: "mehendi",
    name: "Sunlit Lotus",
    price: 850,
    bg: "petal",
    description:
      "A celestial sheet with a floral mandala, sun, crescent moon, sparkling stars, a lotus and dotted sunbursts. Light and modern, so you can mix and match. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-sunlit-lotus.jpg", "/products/mehendi-instructions.jpg"],
  },
  {
    id: "m7",
    category: "mehendi",
    name: "Lotus Crown",
    price: 850,
    bg: "lilac",
    description:
      "A border of scalloped gold with lotus flowers, a large lace-style arch, little stars and a sunrise. Pretty for the back, ankle and collarbone. Henna-style gold designs with no mess and no drying time.",
    images: ["/products/mehendi-lotus-crown.jpg", "/products/mehendi-instructions.jpg"],
  },
  // ---- Nails: press-on sets of 24. Prices are placeholders, set your own. ----
  {
    id: "n1",
    category: "nails",
    name: "Neon Rainbow",
    price: 899,
    bg: "lilac",
    description:
      "Bright rainbow and tie-dye press-on nails in neon green, yellow, pink, purple and blue. Fun, bold and made for summer. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-neon-rainbow-1.jpg", "/products/nails-neon-rainbow-2.jpg"],
  },
  {
    id: "n2",
    category: "nails",
    name: "Unicorn Holly",
    price: 899,
    bg: "petal",
    description:
      "Soft peach press-on nails with white stars, holly berries and a unicorn on hot pink accent nails. Cute for festive days and parties. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-unicorn-holly-1.jpg", "/products/nails-unicorn-holly-2.jpg"],
  },
  {
    id: "n3",
    category: "nails",
    name: "Magical Dreams",
    price: 899,
    bg: "lilac",
    description:
      "Playful press-on nails with rainbow stripes, a purple unicorn, heart-horn designs and magical dreams lettering on pink and white. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-magical-dreams.jpg"],
  },
  {
    id: "n4",
    category: "nails",
    name: "Polka Pop",
    price: 899,
    bg: "petal",
    description:
      "Pink press-on nails covered in bright blue, yellow, white and green polka dots. Cheerful and easy to wear every day. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-polka-pop.jpg"],
  },
  {
    id: "n5",
    category: "nails",
    name: "Flamingo Tropics",
    price: 899,
    bg: "sage",
    description:
      "Tropical press-on nails with flamingos, pineapples, palm leaves and yellow heart-dot accents on bubblegum pink. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-flamingo-tropics-1.jpg", "/products/nails-flamingo-tropics-2.jpg"],
  },
  {
    id: "n6",
    category: "nails",
    name: "Pink Bow Party",
    price: 899,
    bg: "petal",
    description:
      "Hot pink press-on nails with outlined bows, cupcakes and scalloped white tips with tiny stars. Sweet and girly. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-pink-bow-party.jpg"],
  },
  {
    id: "n7",
    category: "nails",
    name: "Daisy Garden",
    price: 899,
    bg: "sage",
    description:
      "White press-on nails covered in pink, yellow, mint and lilac daisies. Fresh and pretty for spring. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-daisy-garden.jpg"],
  },
  {
    id: "n8",
    category: "nails",
    name: "Burgundy Bows",
    price: 899,
    bg: "petal",
    description:
      "Glossy white press-on nails with burgundy polka dots and a little bow on every nail. Elegant for weddings and special days. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-burgundy-bows.jpg"],
  },
  {
    id: "n9",
    category: "nails",
    name: "Unicorn Sprinkles",
    price: 899,
    bg: "lilac",
    description:
      "Pink press-on nails with unicorn faces, rainbow swirls, candy stripes and star sprinkles. A happy mix for little ones. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-unicorn-sprinkles.jpg"],
  },
  {
    id: "n10",
    category: "nails",
    name: "Penguin Pals",
    price: 899,
    bg: "sage",
    description:
      "Cute penguins, hearts, chevrons and fish on pink, aqua and white press-on nails. Playful and wintery. Set of 24 press-on nails in a range of sizes.",
    images: ["/products/nails-penguin-pals-3.jpg", "/products/nails-penguin-pals-2.jpg", "/products/nails-penguin-pals-1.jpg"],
  },
  // ---- Sample scrunchies (illustrated placeholders). Replace with real products. ----
  {
    id: "s1",
    category: "scrunchie",
    name: "Silk Scrunchie",
    price: 650,
    tag: "New",
    bg: "lilac",
    sample: true,
    description: "Gentle on hair and kind to your ponytail. Pure silk finish, no pulling or creases.",
    images: [],
    colors: [
      { name: "Blush", hex: "#EDA9BE" },
      { name: "Lilac", hex: "#B79AD6" },
      { name: "Sage", hex: "#9DB58A" },
      { name: "Ink", hex: "#3C2A4D" },
    ],
  },
  {
    id: "s2",
    category: "scrunchie",
    name: "Satin Jumbo Scrunchie",
    price: 850,
    bg: "petal",
    sample: true,
    description: "Extra-large and extra-soft, for thick hair and big ponytails.",
    images: [],
    colors: [
      { name: "Rose", hex: "#D98BA8" },
      { name: "Peach", hex: "#EFA98F" },
      { name: "Cream", hex: "#EFE3CF" },
    ],
  },
  {
    id: "s3",
    category: "scrunchie",
    name: "Floral Cotton Scrunchie Set of 3",
    price: 1600,
    was: 1950,
    tag: "Sale",
    bg: "sage",
    sample: true,
    description: "Three printed cotton scrunchies in coordinating colours. Fits everyday wear and travel.",
    images: [],
    colors: [
      { name: "Garden", hex: "#C98FA6" },
      { name: "Meadow", hex: "#9DB58A" },
    ],
  },
  {
    id: "s4",
    category: "scrunchie",
    name: "Velvet Scrunchie",
    price: 750,
    bg: "lilac",
    sample: true,
    description: "Rich velvet for winter evenings and weddings. Soft grip that stays put.",
    images: [],
    colors: [
      { name: "Wine", hex: "#7B2D4F" },
      { name: "Navy", hex: "#2D3B6B" },
      { name: "Moss", hex: "#5D7447" },
    ],
  },
];

// Hidden products, and sample products (unless switched on in config.ts), are removed here,
// so customers can neither see nor order them.
export const PRODUCTS: Product[] = ALL_PRODUCTS.filter((p) => !p.hidden && (SHOW_SAMPLE_PRODUCTS || !p.sample));

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
