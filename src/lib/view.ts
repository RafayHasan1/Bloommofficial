// What is on screen. The page and product live in the address (?c=kaftan, ?p=k1), so they can be
// shared. Everything that opens adds a history entry, so the phone's Back button closes it.
import { getProduct, PRODUCTS, type Category } from "./products";

export type HelpKey = "shipping" | "exchange" | "size" | "track";
export type Page = "home" | "all" | Category;
export type Overlay = "menu" | "search" | "cart" | "checkout" | `help-${HelpKey}`;
export type View = { page: Page; productId: string | null; overlay: Overlay | null };

export const CATEGORIES: { id: Category; label: string; short: string; sub: string; cover: string }[] = [
  { id: "kaftan", label: "Kaftans", short: "Kaftans", sub: "Flowy, breathable, effortless. One size fits all.", cover: "/products/folk-cover.jpg" },
  { id: "scrunchie", label: "Scrunchies", short: "Scrunchies", sub: "Silk, satin and cotton", cover: "/products/santorini-scrunchie.jpg" },
  { id: "nails", label: "Nails", short: "Nails", sub: "Press-on sets to match your outfit", cover: "/products/nails-flamingo-tropics-1.jpg" },
  { id: "mehendi", label: "Mehendi stickers", short: "Mehendi", sub: "Gold henna designs, no mess", cover: "/products/mehendi-royal-mandala.jpg" },
];

// Links to a category appear only while it has something to sell.
export const inShop = (c: Category) => PRODUCTS.some((p) => p.category === c);
export const SHOP_CATEGORIES = CATEGORIES.filter((c) => inShop(c.id));

export function readView(): View {
  const q = new URLSearchParams(window.location.search);
  const c = q.get("c");
  const p = q.get("p");
  return {
    page: c === "all" || (c && inShop(c as Category)) ? (c as Page) : "home",
    productId: p && getProduct(p) ? p : null,
    overlay: (window.history.state?.bloomOverlay as Overlay | undefined) ?? null,
  };
}

export function viewUrl(v: View): string {
  const url = new URL(window.location.href);
  if (v.page === "home") url.searchParams.delete("c");
  else url.searchParams.set("c", v.page);
  if (v.productId) url.searchParams.set("p", v.productId);
  else url.searchParams.delete("p");
  return url.pathname + url.search;
}

/** Everything the page sections need to move around the shop. */
export type Nav = {
  link: (page: Page, anchor?: string) => { href: string; onClick: (e: React.MouseEvent) => void };
  productLink: (id: string) => { href: string; onClick: (e: React.MouseEvent) => void };
  /** Adds one straight to the cart, or opens the product when a colour or size must be chosen. */
  quickAdd: (id: string) => void;
  help: (k: HelpKey) => void;
};
