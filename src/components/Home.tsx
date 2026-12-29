"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, OTHER_PAYMENTS, REVIEWS, SHIP_FEE_LABEL } from "@/lib/config-ui";
import { rs } from "@/lib/format";
import { getProduct, PRODUCTS, type Category, type Product } from "@/lib/products";
import { CATEGORIES, inShop, type Nav } from "@/lib/view";
import { Icon } from "./Icons";
import { ProductCard } from "./ProductCard";
import { SubscribeForm } from "./SubscribeForm";

// The print picker: a close-up of the fabric, and the photo of that kaftan being worn.
// "zoom" enlarges part of the worn photo, for prints whose close-up is missing or shows a different colour.
const PRINTS: { id: string; fabric: string; worn: string; at?: string; zoom?: string }[] = [
  { id: "k1", fabric: "/products/polka-cover.jpg", worn: "/products/polka-cover.jpg", zoom: "58% 88%" },
  { id: "k9", fabric: "/products/hibiscus-charms.jpg", worn: "/products/hibiscus-model.jpg" },
  { id: "k8", fabric: "/products/paisley-model.jpg", worn: "/products/paisley-model.jpg", zoom: "50% 72%" },
  { id: "k5", fabric: "/products/fuchsia-charms.jpg", worn: "/products/fuchsia-model.jpg" },
  { id: "k2", fabric: "/products/floral-charms.jpg", worn: "/products/floral-cover.jpg", at: "50% 82%" },
  { id: "k3", fabric: "/products/zebra-cover.jpg", worn: "/products/zebra-cover.jpg", zoom: "48% 84%" },
];

function Hero({ nav }: { nav: Nav }) {
  const prints = PRINTS.flatMap((x) => {
    const p = getProduct(x.id);
    return p ? [{ ...x, p }] : [];
  });
  const [[now, before], setPick] = useState<[number, number | null]>([0, null]);
  const [ready, setReady] = useState(false);

  // Fetch the other photos once the page has settled, so changing prints is instant.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(t);
  }, []);

  const pick = (i: number) => {
    setReady(true);
    if (i !== now) setPick([i, now]);
  };
  const p: Product | undefined = prints[now]?.p;

  return (
    <section className="hero">
      <div className="hero-head">
        <h1>
          Comfortable kaftans. <span>Soft scrunchies.</span>
        </h1>
        <p className="tagline">Where comfort meets style</p>
      </div>
      <p className="lead">
        Relaxed cuts in breathable fabrics, and the little finishing touch your hair has been missing. Made for every season and every dawat in between.
      </p>

      <div className="hero-photo">
        {prints.map((x, i) =>
          i === now || i === before || ready ? (
            <Image
              key={x.id}
              src={x.worn}
              alt={i === now ? `${x.p.name} kaftan, worn` : ""}
              fill
              sizes="(max-width: 860px) 100vw, 50vw"
              preload={i === 0}
              loading={i === 0 ? undefined : "eager"}
              className={i === now ? (before === null ? "on" : "on wipe") : i === before ? "before" : ""}
            />
          ) : null,
        )}
      </div>

      {p && (
        <div className="picker">
          <p className="picker-label" id="picker-label">Pick a print, see it worn</p>
          <div className="swatches" role="group" aria-labelledby="picker-label">
            {prints.map((x, i) => (
              <button key={x.id} aria-label={x.p.name} aria-pressed={i === now} onClick={() => pick(i)}>
                <Image
                  src={x.fabric}
                  alt=""
                  fill
                  loading="eager"
                  sizes={x.zoom ? "240px" : "80px"}
                  style={x.zoom ? { transform: "scale(3)", transformOrigin: x.zoom } : { objectPosition: x.at }}
                />
              </button>
            ))}
          </div>
          <div className="picker-buy">
            <a className="picker-name" {...nav.productLink(p.id)} aria-live="polite">
              <b>{p.name}</b> <span>{rs(p.price)}</span>
            </a>
            <button className="btn btn-primary" onClick={() => nav.quickAdd(p.id)}>Add to cart</button>
          </div>
        </div>
      )}
    </section>
  );
}

function Collection({ cat, lead, picks, flip, nav }: { cat: Category; lead: string; picks: string[]; flip?: boolean; nav: Nav }) {
  const all = PRODUCTS.filter((p) => p.category === cat);
  if (!all.length) return null;
  const info = CATEGORIES.find((c) => c.id === cat)!;
  // Chosen pieces first, then anything else, so hiding a product never leaves a gap.
  const order = [lead, ...picks];
  const rank = (p: Product) => (order.includes(p.id) ? order.indexOf(p.id) : order.length);
  const show = [...all].sort((a, b) => rank(a) - rank(b)).slice(0, 5);
  return (
    <section className="wrap collection" aria-labelledby={`c-${cat}`}>
      <div className="sec-head">
        <div>
          <h2 id={`c-${cat}`}>{info.label}</h2>
          <p>{info.sub}</p>
        </div>
        <a className="more-link" {...nav.link(cat)}>
          View all {all.length} <span className="sr">{info.label}</span> <Icon name="arrow" size={18} />
        </a>
      </div>
      <div className={`feature${flip ? " flip" : ""}`}>
        {show.map((p, i) => (
          <ProductCard key={p.id} p={p} nav={nav} lead={i === 0} sizes={i === 0 ? "(max-width: 760px) 100vw, 50vw" : undefined} />
        ))}
      </div>
    </section>
  );
}

export function Home({ nav }: { nav: Nav }) {
  const set = getProduct("k4");
  return (
    <>
      <Hero nav={nav} />

      <ul className="service" aria-label="Delivery and payment">
        <li><b>Cash on delivery</b> Anywhere in Pakistan</li>
        <li><b>2 to 5 days</b> {SHIP_FEE_LABEL}, free above {rs(FREE_SHIPPING_THRESHOLD)}</li>
        <li><b>7-day exchange</b> Wrong size? Swap it, no fuss</li>
        <li><b>Free scrunchie</b> On your first order</li>
      </ul>

      <Collection cat="kaftan" lead="k10" picks={["k12", "k11", "k4", "k9"]} nav={nav} />

      <section className="fit" aria-labelledby="fit-h">
        <div className="fit-text">
          <h2 id="fit-h">One size fits all</h2>
          <p>Most kaftans have a drawstring waist, so you can adjust the fit to your shape.</p>
          <button className="btn btn-line" onClick={() => nav.help("size")}>Size guide</button>
        </div>
        <div className="fit-photos">
          {([["front", "polka-front"], ["side", "polka-angle"], ["back", "polka-back"]] as const).map(([side, file]) => (
            <div key={side}><Image src={`/products/${file}.jpg`} alt={`Pink Polka Charm kaftan from the ${side}`} fill sizes="(max-width: 860px) 34vw, 23vw" /></div>
          ))}
        </div>
      </section>

      <Collection cat="nails" lead="n5" picks={["n1", "n8", "n7", "n4"]} flip nav={nav} />

      {set && (
        <section className="pairing" aria-labelledby="set-h">
          <div className="pairing-photo"><Image src="/products/santorini-cover.jpg" alt="Santorini Blue fabric with its blue tassels" fill sizes="(max-width: 860px) 50vw, 33vw" /></div>
          <div className="pairing-photo"><Image src="/products/santorini-scrunchie.jpg" alt="Scrunchie in the same blue and ivory fabric" fill sizes="(max-width: 860px) 50vw, 33vw" /></div>
          <div className="pairing-text">
            <h2 id="set-h">The kaftan and its scrunchie</h2>
            <p>{set.name} comes with a matching scrunchie made from the same fabric, free with your order.</p>
            <div className="pairing-buy">
              <button className="btn btn-white" onClick={() => nav.quickAdd(set.id)}>Add to cart · {rs(set.price)}</button>
              <a className="more-link" {...nav.productLink(set.id)}>See {set.name} <Icon name="arrow" size={18} /></a>
            </div>
          </div>
        </section>
      )}

      <Collection cat="mehendi" lead="m3" picks={["m1", "m2", "m4", "m6"]} nav={nav} />
      {inShop("scrunchie") && <Collection cat="scrunchie" lead="" picks={[]} flip nav={nav} />}

      {REVIEWS.length > 0 && (
        <section className="wrap collection" id="reviews">
          <div className="sec-head"><div><h2>Reviews</h2><p>Real messages from our customers.</p></div></div>
          <div className="reviews">
            {REVIEWS.map((r) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={r.src} src={r.src} alt={r.alt} loading="lazy" />
            ))}
          </div>
        </section>
      )}

      <section className="story" id="story">
        <div className="story-photo"><Image src="/products/zebra-cover.jpg" alt="Pink Zebra kaftan, worn at home" fill sizes="(max-width: 860px) 100vw, 42vw" /></div>
        <div className="story-text">
          <h2>Made for days when getting dressed should be easy</h2>
          <p>Bloom started with one idea: a kaftan you can throw on for chai at home and still wear to a family lunch. We choose light, breathable fabrics, keep the cuts generous, and finish each piece by hand.</p>
          <p>Selected kaftans come with a matching scrunchie in the same fabric, because the small things make an outfit feel complete.</p>
          <a className="btn btn-primary" {...nav.link("kaftan")}>Shop kaftans</a>
        </div>
      </section>

      <section className="news">
        <h2>Be first to know about new drops</h2>
        <div>
          <p>Join our list for early access to new kaftans, nails and mehendi stickers.</p>
          <SubscribeForm />
        </div>
      </section>
    </>
  );
}
