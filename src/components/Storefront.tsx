"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { PaymentMethod } from "@/lib/config";
import { ACTIVE_PAYMENTS, FREE_SHIPPING_THRESHOLD, INSTAGRAM, OTHER_PAYMENTS, REVIEWS, SHIP_FEE_LABEL, WHATSAPP } from "@/lib/config-ui";
import { rs } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { readView, SHOP_CATEGORIES, viewUrl, type HelpKey, type Nav, type Page, type View } from "@/lib/view";
import { CartDrawer } from "./CartDrawer";
import { useCart } from "./CartProvider";
import { Checkout, EMPTY_DETAILS, type Details } from "./Checkout";
import { Home } from "./Home";
import { Icon } from "./Icons";
import { Listing } from "./Listing";
import { ProductView } from "./ProductView";
import { SearchPanel } from "./SearchPanel";

// Put each logo image in /public/payments/ using these file names.
// If a file is missing, the badge shows the name as text instead.
// Only the methods switched on in ACTIVE_PAYMENTS (config.ts) are shown.
const ALL_PAY_LOGOS: { method: PaymentMethod; file: string; name: string; tall?: boolean }[] = [
  { method: "cod", file: "cod.png", name: "Cash on delivery" },
  { method: "jazz", file: "jazzcash.png", name: "JazzCash" },
  { method: "easy", file: "easypaisa.png", name: "Easypaisa", tall: true },
  { method: "bank", file: "raast.png", name: "Raast", tall: true },
  { method: "bank", file: "bank-transfer.png", name: "Bank transfer" },
  { method: "card", file: "visa-mastercard.png", name: "Visa / Mastercard", tall: true },
  { method: "card", file: "paypak.png", name: "PayPak", tall: true },
];
const PAY_LOGOS = ALL_PAY_LOGOS.filter((l) => ACTIVE_PAYMENTS.includes(l.method));

function PayBadge({ file, name, tall }: { file: string; name: string; tall?: boolean }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={`pb${tall ? " tall" : ""}`} title={name}>
      {missing ? (
        name
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/payments/${file}`} alt={name} loading="lazy" onError={() => setMissing(true)} />
      )}
    </span>
  );
}

const HELP = {
  shipping: {
    title: "Shipping and delivery",
    points: [
      "We deliver across Pakistan.",
      `Delivery takes 2 to 5 days.`,
      `Delivery is free above ${rs(FREE_SHIPPING_THRESHOLD)}. Otherwise the delivery fee is ${SHIP_FEE_LABEL}.`,
      `Cash on delivery is available.${OTHER_PAYMENTS ? ` You can also pay by ${OTHER_PAYMENTS}.` : ""}`,
    ],
  },
  exchange: {
    title: "Exchange policy",
    points: [
      "You have 7 days to exchange an item, for example if the size is wrong.",
      "Message us on WhatsApp to start an exchange.",
    ],
  },
  size: {
    title: "Size guide",
    points: [
      "Our kaftans come in one size that fits all.",
      "Most kaftans have a drawstring waist, so you can adjust the fit to your shape.",
      "Not sure? Message us on WhatsApp and we will help.",
    ],
  },
  track: {
    title: "Track my order",
    points: [
      "Send us your name and order details on WhatsApp and we will tell you where your order is.",
    ],
  },
} as const;

const plainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Storefront() {
  const { totals, add } = useCart();
  const [view, setView] = useState<View>({ page: "home", productId: null, overlay: null });
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const opener = useRef<HTMLElement | null>(null);
  const scrollTo = useRef<number | string | null>(null);
  const pageRef = useRef<Page>("home");

  const { page, overlay } = view;
  const productId = overlay ? null : view.productId;
  const help = overlay?.startsWith("help-") ? (overlay.slice(5) as HelpKey) : null;
  const openKey = overlay ?? productId;
  const overlayOpen = !!openKey;

  useEffect(() => {
    const sync = () => {
      const v = readView();
      // Going back to an earlier page returns to where the customer was on it.
      if (v.page !== pageRef.current && !v.productId && !v.overlay) scrollTo.current = window.history.state?.bloomY ?? 0;
      setView(v);
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const show = useCallback(
    (next: Pick<View, "productId" | "overlay">) => {
      const v: View = { page, ...next };
      // Moving from one overlay to another replaces it, so Back always returns to the shop.
      if (overlayOpen) {
        window.history.replaceState({ bloomOverlay: v.overlay, bloomPushed: !!window.history.state?.bloomPushed }, "", viewUrl(v));
      } else {
        opener.current = document.activeElement as HTMLElement | null;
        window.history.pushState({ bloomOverlay: v.overlay, bloomPushed: true }, "", viewUrl(v));
      }
      setView(v);
    },
    [page, overlayOpen],
  );

  const close = useCallback(() => {
    if (window.history.state?.bloomPushed) {
      window.history.back();
      return;
    }
    // Opened straight from a shared link: there is no shop page behind it to go back to.
    const v: View = { page, productId: null, overlay: null };
    window.history.replaceState({}, "", viewUrl(v));
    setView(v);
  }, [page]);

  const goTo = (to: Page, anchor?: string) => {
    const v: View = { page: to, productId: null, overlay: null };
    scrollTo.current = anchor ?? 0;
    opener.current = null;
    if (overlayOpen) {
      window.history.replaceState({}, "", viewUrl(v));
    } else {
      window.history.replaceState({ ...window.history.state, bloomY: window.scrollY }, "");
      window.history.pushState({}, "", viewUrl(v));
    }
    setView(v);
  };

  // The tapped photo grows into the product page, in browsers that support it.
  const openProduct = (id: string, from?: Element | null) => {
    const img = from?.querySelector<HTMLElement>(".thumb");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!img || calm || !document.startViewTransition) {
      show({ productId: id, overlay: null });
      return;
    }
    img.style.viewTransitionName = "product";
    document.startViewTransition(() => {
      img.style.viewTransitionName = "";
      flushSync(() => show({ productId: id, overlay: null }));
    });
  };

  const nav: Nav = {
    link: (to, anchor) => ({
      href: to === "home" ? (anchor ? `/#${anchor}` : "/") : `/?c=${to}`,
      onClick: (e) => {
        if (!plainClick(e)) return;
        e.preventDefault();
        goTo(to, anchor);
      },
    }),
    productLink: (id) => ({
      href: `/?p=${id}`,
      onClick: (e) => {
        if (!plainClick(e)) return;
        e.preventDefault();
        openProduct(id, e.currentTarget);
      },
    }),
    quickAdd: (id) => {
      const p = getProduct(id);
      if (!p) return;
      if (p.colors || p.sizes?.length) return openProduct(id);
      add(id, "", "", 1);
      show({ productId: null, overlay: "cart" });
    },
    help: (k) => show({ productId: null, overlay: `help-${k}` }),
  };

  useIsoLayoutEffect(() => {
    pageRef.current = page;
    const to = scrollTo.current;
    if (to === null) return;
    scrollTo.current = null;
    if (typeof to === "string") document.getElementById(to)?.scrollIntoView();
    else window.scrollTo({ top: to, behavior: "instant" });
  }, [view, page]);

  // Move keyboard and screen-reader focus into whatever opened, and back again when it closes.
  useEffect(() => {
    if (openKey) {
      const root = document.querySelector<HTMLElement>("[data-overlay]");
      (root?.querySelector<HTMLElement>("[data-autofocus]") ?? root)?.focus({ preventScroll: true });
    } else {
      opener.current?.focus({ preventScroll: true });
      opener.current = null;
    }
    document.documentElement.classList.toggle("locked", !!openKey);
  }, [openKey]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && overlayOpen) close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlayOpen, close]);

  // The WhatsApp button waits until the first Add to cart is out of the way, so it never covers it.
  const [chat, setChat] = useState(false);
  useEffect(() => {
    const picker = page === "home" ? document.querySelector(".picker") : null;
    if (!picker) {
      setChat(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setChat(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(picker);
    return () => io.disconnect();
  }, [page]);

  const catLinks = SHOP_CATEGORIES.map((c) => (
    <a key={c.id} aria-current={page === c.id ? "page" : undefined} {...nav.link(c.id)}>{c.short}</a>
  ));

  return (
    <>
      <div inert={overlayOpen}>
        <a className="skip" href="#main">Skip to content</a>
        <p className="announce">
          <span>Free scrunchie on your first order</span>
          <span className="wide">Free delivery above {rs(FREE_SHIPPING_THRESHOLD)}</span>
          <span>Cash on delivery</span>
        </p>

        <header className="site">
          <div className="bar">
            <button className="icon-btn burger" aria-label="Open menu" onClick={() => show({ productId: null, overlay: "menu" })}><Icon name="menu" /></button>
            <nav className="main" aria-label="Main">
              {catLinks}
              <a aria-current={page === "all" ? "page" : undefined} {...nav.link("all")}>Shop all</a>
              <a {...nav.link("home", "story")}>Our story</a>
            </nav>
            <a className="wordmark" aria-label="Bloom home" {...nav.link("home")}>Bloom</a>
            <div className="bar-actions">
              <a className="icon-btn wide" href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer" aria-label="Bloom on Instagram"><Icon name="instagram" /></a>
              <button className="icon-btn" aria-label="Search" onClick={() => show({ productId: null, overlay: "search" })}><Icon name="search" /></button>
              <button className="icon-btn" aria-label={`Open cart, ${totals.count} ${totals.count === 1 ? "item" : "items"}`} onClick={() => show({ productId: null, overlay: "cart" })}>
                <Icon name="bag" />
                {totals.count > 0 && <span className="badge">{totals.count}</span>}
              </button>
            </div>
          </div>
          <nav className="catbar" aria-label="Categories">
            {catLinks}
            <a aria-current={page === "all" ? "page" : undefined} {...nav.link("all")}>Shop all</a>
          </nav>
        </header>

        <main id="main">{page === "home" ? <Home nav={nav} /> : <Listing key={page} page={page} nav={nav} />}</main>

        <footer className="site" id="contact">
          <div className="foot">
            <div>
              <p className="wordmark">Bloom</p>
              <p>Where comfort meets style. Kaftans and scrunchies, designed in Pakistan.</p>
            </div>
            <div>
              <h2>Shop</h2>
              <a {...nav.link("all")}>All products</a>
              {SHOP_CATEGORIES.map((c) => <a key={c.id} {...nav.link(c.id)}>{c.label}</a>)}
            </div>
            <div>
              <h2>Help</h2>
              <button type="button" onClick={() => nav.help("shipping")}>Shipping and delivery</button>
              <button type="button" onClick={() => nav.help("exchange")}>Exchange policy</button>
              <button type="button" onClick={() => nav.help("size")}>Size guide</button>
              <button type="button" onClick={() => nav.help("track")}>Track my order</button>
            </div>
            <div>
              <h2>Contact</h2>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">WhatsApp: {WHATSAPP.replace(/^92/, "0").replace(/^(\d{4})(\d+)/, "$1 $2")}</a>
              <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer">Instagram: @{INSTAGRAM}</a>
              <span>hello@bloom.pk</span>
            </div>
          </div>
          <div className="foot-end">
            <span>© {new Date().getFullYear()} Bloom. All rights reserved.</span>
            <div className="pay-badges" role="group" aria-label="We accept">
              {PAY_LOGOS.map((p) => <PayBadge key={p.file} file={p.file} name={p.name} tall={p.tall} />)}
            </div>
          </div>
        </footer>

        <a className={`wa${chat ? " on" : ""}`} href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
          <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100-1.400-.7-2.300-1.200-3.200-2.800-.2-.4.200-.4.700-1.200.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.7.700-1 1.500-1 2.300.1.900.4 1.700 1 2.400 1 1.400 2.300 2.500 3.800 3.100 1.400.6 1.900.6 2.600.5.700-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200l-.5-.3z" /></svg>
        </a>
      </div>

      {/* overlays */}
      <div className={`scrim${overlay && overlay !== "checkout" ? " on" : ""}`} onClick={close} />

      {overlay === "menu" && (
        <aside className="menu" role="dialog" aria-modal="true" aria-label="Menu" tabIndex={-1} data-overlay>
          <div className="drawer-head">
            <span className="wordmark">Bloom</span>
            <button className="icon-btn" aria-label="Close menu" onClick={close}><Icon name="close" /></button>
          </div>
          <nav aria-label="Menu">
            {SHOP_CATEGORIES.map((c) => (
              <a className="menu-cat" key={c.id} {...nav.link(c.id)}>
                <span><Image src={c.cover} alt="" fill sizes="80px" /></span>
                {c.label}
              </a>
            ))}
            <a {...nav.link("all")}>Shop all</a>
            {REVIEWS.length > 0 && <a {...nav.link("home", "reviews")}>Reviews</a>}
            <a {...nav.link("home", "story")}>Our story</a>
            <a {...nav.link(page, "contact")}>Contact</a>
            <button onClick={() => nav.help("size")}>Size guide</button>
            <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer">Instagram</a>
          </nav>
        </aside>
      )}

      {overlay === "search" && <SearchPanel nav={nav} onClose={close} />}

      {help && (
        <div className="modal" role="dialog" aria-modal="true" aria-label={HELP[help].title} tabIndex={-1} data-overlay onClick={(e) => e.target === e.currentTarget && close()}>
          <div className="helpsheet">
            <button className="icon-btn" aria-label="Close" onClick={close}><Icon name="close" /></button>
            <h2>{HELP[help].title}</h2>
            <ul>{HELP[help].points.map((t) => <li key={t}>{t}</li>)}</ul>
            <a className="btn btn-primary" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
          </div>
        </div>
      )}

      {productId && <ProductView key={productId} productId={productId} nav={nav} onClose={close} onCart={() => show({ productId: null, overlay: "cart" })} />}

      <CartDrawer open={overlay === "cart"} nav={nav} onClose={close} onCheckout={() => show({ productId: null, overlay: "checkout" })} />
      {overlay === "checkout" && <Checkout onClose={close} details={details} setDetails={setDetails} />}
    </>
  );
}
