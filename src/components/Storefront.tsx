"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, INSTAGRAM, SHIP_FEE_LABEL, WHATSAPP } from "@/lib/config-ui";
import { rs } from "@/lib/format";
import { MehendiArt, NailsArt, ScrunchieArt } from "./Art";
import { CartDrawer } from "./CartDrawer";
import { useCart } from "./CartProvider";
import { Checkout } from "./Checkout";
import { ProductModal } from "./ProductModal";
import { Shop, type Filter, type Sort } from "./Shop";

function SubscribeForm({
  topic,
  placeholder = "Your email",
  button,
  className,
  onDone,
  label,
  buttonClass,
}: {
  topic: string;
  placeholder?: string;
  button: string;
  className?: string;
  label: string;
  buttonClass?: string;
  onDone: (msg: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, topic }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Please try again.");
      setEmail("");
      onDone(topic === "newsletter" ? "Thanks for joining Bloom" : `Thanks! We’ll tell you when ${topic} is live`);
    } catch (err) {
      onDone(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className={className} onSubmit={submit}>
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={placeholder} aria-label={label} />
      <button className={buttonClass ?? "btn btn-primary"} type="submit" disabled={busy}>
        {button}
      </button>
    </form>
  );
}

// Put each logo image in /public/payments/ using these file names.
// If a file is missing, the badge shows the name as text instead.
const PAY_LOGOS = [
  { file: "cod.png", name: "Cash on delivery" },
  { file: "jazzcash.png", name: "JazzCash" },
  { file: "easypaisa.png", name: "Easypaisa", tall: true },
  { file: "raast.png", name: "Raast", tall: true },
  { file: "bank-transfer.png", name: "Bank transfer" },
  { file: "visa-mastercard.png", name: "Visa / Mastercard", tall: true },
  { file: "paypak.png", name: "PayPak", tall: true },
];

function PayBadge({ file, name, tall }: { file: string; name: string; tall?: boolean }) {
  const [missing, setMissing] = useState(false);
  return (
    <span className={`pb${tall ? " tall" : ""}`} title={name}>
      {missing ? (
        name
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/payments/${file}`} alt={name} onError={() => setMissing(true)} />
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
      "Cash on delivery is available. You can also pay by JazzCash, Easypaisa, bank transfer or card.",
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
      "Our kaftans come in one universal size that fits comfortably.",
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

export function Storefront() {
  const { totals } = useCart();
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("new");
  const [modalId, setModalId] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [help, setHelp] = useState<keyof typeof HELP | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2400);
  }, []);

  const overlayOpen = !!modalId || cartOpen || checkoutOpen || !!help;
  useEffect(() => {
    document.body.style.overflow = overlayOpen ? "hidden" : "";
  }, [overlayOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalId(null);
        setCartOpen(false);
        setCheckoutOpen(false);
        setMenuOpen(false);
        setHelp(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (f: Filter) => () => setFilter(f);

  return (
    <>
      <div className="announce">
        <span>Free scrunchie on your first order</span>
        <span>Free delivery on orders above {rs(FREE_SHIPPING_THRESHOLD)}</span>
        <span>Cash on delivery across Pakistan</span>
      </div>

      <header className="site">
        <div className="wrap bar">
          <button
            className="icon-btn burger"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
          <a className="logo" href="#top" aria-label="Bloom home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logoimg" src="/logo.png" alt="Bloom" />
          </a>
          <nav className={`main${menuOpen ? " open" : ""}`} aria-label="Main" onClick={() => setMenuOpen(false)}>
            <a href="#shop" onClick={go("all")}>Shop all</a>
            <a href="#shop" onClick={go("kaftan")}>Kaftans</a>
            <a href="#shop" onClick={go("scrunchie")}>Scrunchies</a>
            <a href="#shop" onClick={go("nails")}>Nails</a>
            <a href="#shop" onClick={go("mehendi")}>Mehendi</a>
            <a href="#reviews">Reviews</a>
            <a href="#story">Our story</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="bar-actions">
            <a className="icon-btn bar-social" href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer" aria-label="Bloom on Instagram">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a className="btn btn-primary bar-shop" href="#shop" onClick={go("all")}>Shop now</a>
            <button className="icon-btn" aria-label="Open cart" onClick={() => setCartOpen(true)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8h12l-1 12H7L6 8z" />
                <path d="M9 8a3 3 0 0 1 6 0" />
              </svg>
              {totals.count > 0 && <span className="badge">{totals.count}</span>}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <h1>
                Comfortable kaftans.
                <br />
                Soft <em>scrunchies.</em>
              </h1>
              <p className="tagline">Where comfort meets style</p>
              <p className="lead">
                Relaxed cuts in breathable fabrics, and the little finishing touch your hair has been missing. Made for every season and every dawat in between.
              </p>
              <div className="hero-cta">
                <a className="btn btn-primary" href="#shop" onClick={go("kaftan")}>Shop kaftans</a>
                <a className="btn btn-ghost" href="#shop" onClick={go("scrunchie")}>Shop scrunchies</a>
              </div>
              <span className="freechip" style={{ marginTop: 20 }}>Free scrunchie on your first order</span>
            </div>
            <div className="hero-art" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/products/polka-cover.jpg" alt="" />
            </div>
          </div>
        </section>

        <section className="wrap">
          <div className="cats">
            <a className="cat k" href="#shop" onClick={go("kaftan")}>
              <div className="art photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/products/floral-cover.jpg" alt="" />
              </div>
              <h3>Kaftans</h3>
              <p>Flowy, breathable, effortless</p>
            </a>
            <a className="cat s" href="#shop" onClick={go("scrunchie")}>
              <div className="art"><ScrunchieArt color="#B79AD6" /></div>
              <h3>Scrunchies</h3>
              <p>Silk, satin and cotton</p>
            </a>
            <a className="cat n" href="#shop" onClick={go("nails")}>
              <div className="art"><NailsArt /></div>
              <h3>Nails</h3>
              <p>Press-on sets to match your outfit</p>
            </a>
            <a className="cat m" href="#shop" onClick={go("mehendi")}>
              <div className="art"><MehendiArt /></div>
              <h3>Mehendi stickers</h3>
              <p>Henna designs, no mess</p>
            </a>
          </div>
        </section>

        <Shop filter={filter} sort={sort} onFilter={setFilter} onSort={setSort} onOpen={setModalId} />

        <section className="wrap" id="reviews" style={{ paddingBottom: 20 }}>
          <div className="sec-head">
            <div>
              <h2>Reviews</h2>
              <p>Real messages from our customers.</p>
            </div>
          </div>
          <div className="shots">
            {[1, 2, 3].map((n) => (
              <div className="shot" key={n}>Review screenshot {n}</div>
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 20 }}>
          <div className="perks">
            <div className="perk">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>
              <b>Cash on delivery</b>
              <p>Pay at your doorstep, anywhere in Pakistan.</p>
            </div>
            <div className="perk">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="18" r="1.6" /><circle cx="17" cy="18" r="1.6" /></svg>
              <b>Delivery in 2 to 5 days</b>
              <p>Free above {rs(FREE_SHIPPING_THRESHOLD)}. {SHIP_FEE_LABEL} otherwise.</p>
            </div>
            <div className="perk">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2" /><path d="M20 4v5h-5M4 20v-5h5" /></svg>
              <b>7-day exchange</b>
              <p>Wrong size? Swap it, no fuss.</p>
            </div>
            <div className="perk">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M9 12l2 2 4-4" /></svg>
              <b>Secure payments</b>
              <p>JazzCash, Easypaisa, bank transfer and cards.</p>
            </div>
          </div>
        </section>

        <section className="block" id="story">
          <div className="wrap story">
            <div className="story-art" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/products/zebra-cover.jpg" alt="" />
            </div>
            <div>
              <h2>Made for days when getting dressed should be easy</h2>
              <p>Bloom started with one idea: a kaftan you can throw on for chai at home and still wear to a family lunch. We choose light, breathable fabrics, keep the cuts generous, and finish each piece by hand.</p>
              <p>Selected kaftans come with a matching scrunchie in the same fabric, because the small things make an outfit feel complete.</p>
              <p style={{ marginTop: 22 }}><a className="btn btn-primary" href="#shop">Start shopping</a></p>
            </div>
          </div>
        </section>

        <section className="wrap block">
          <div className="news">
            <h2>Be first to know about new drops</h2>
            <p>Join our list for early access to new kaftans, nails and mehendi stickers.</p>
            <SubscribeForm topic="newsletter" placeholder="Your email address" button="Join Bloom" label="Email address" buttonClass="btn" onDone={notify} />
          </div>
        </section>
      </main>

      {help && (
        <div className="modal on" role="dialog" aria-modal="true" aria-label={HELP[help].title} onClick={(e) => e.target === e.currentTarget && setHelp(null)}>
          <div className="sheet helpsheet">
            <button className="x" aria-label="Close" onClick={() => setHelp(null)}>✕</button>
            <div className="info">
              <h2>{HELP[help].title}</h2>
              <ul className="helplist">
                {HELP[help].points.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p style={{ marginTop: 18 }}>
                <a className="btn btn-primary" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
              </p>
            </div>
          </div>
        </div>
      )}

      <footer className="site" id="contact">
        <div className="wrap">
          <div className="foot">
            <div>
              <a className="logo" href="#top" style={{ display: "inline-block" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="logoimg foot" src="/logo.png" alt="Bloom" />
              </a>
              <p>Where comfort meets style. Kaftans and scrunchies, designed in Pakistan.</p>
            </div>
            <div>
              <h4>Shop</h4>
              <a href="#shop" onClick={go("all")}>All products</a>
              <a href="#shop" onClick={go("kaftan")}>Kaftans</a>
              <a href="#shop" onClick={go("scrunchie")}>Scrunchies</a>
            </div>
            <div>
              <h4>Help</h4>
              <button type="button" onClick={() => setHelp("shipping")}>Shipping and delivery</button>
              <button type="button" onClick={() => setHelp("exchange")}>Exchange policy</button>
              <button type="button" onClick={() => setHelp("size")}>Size guide</button>
              <button type="button" onClick={() => setHelp("track")}>Track my order</button>
            </div>
            <div>
              <h4>Contact</h4>
              <a href={`https://wa.me/${WHATSAPP}`}>WhatsApp: {WHATSAPP.replace(/^92/, "0").replace(/^(\d{4})(\d+)/, "$1 $2")}</a>
              <a href="#contact">hello@bloom.pk</a>
              <a href={`https://instagram.com/${INSTAGRAM}`}>Instagram: @{INSTAGRAM}</a>
              <h4 style={{ marginTop: 16 }}>We accept</h4>
              <div className="pay-badges">
                {PAY_LOGOS.map((p) => (
                  <PayBadge key={p.file} {...p} />
                ))}
              </div>
            </div>
          </div>
          <div className="copy"><span>© {new Date().getFullYear()} Bloom. All rights reserved.</span></div>
        </div>
      </footer>

      <a className="wa" href={`https://wa.me/${WHATSAPP}`} aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.100-1.400-.7-2.300-1.200-3.200-2.800-.2-.4.200-.4.700-1.200.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.7.700-1 1.500-1 2.300.1.900.4 1.700 1 2.400 1 1.400 2.300 2.500 3.800 3.100 1.400.6 1.900.6 2.600.5.700-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.1-1.200l-.5-.3z" /></svg>
      </a>

      {/* overlays */}
      <div className={`scrim${modalId || cartOpen ? " on" : ""}`} onClick={() => { setModalId(null); setCartOpen(false); }} />
      {modalId && (
        <ProductModal
          key={modalId}
          productId={modalId}
          onClose={() => setModalId(null)}
          onAdded={() => {
            setModalId(null);
            setCartOpen(true);
          }}
        />
      )}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
      />
      {checkoutOpen && <Checkout onClose={() => setCheckoutOpen(false)} />}

      <div className={`toast${toast ? " on" : ""}`} role="status">{toast}</div>
    </>
  );
}
