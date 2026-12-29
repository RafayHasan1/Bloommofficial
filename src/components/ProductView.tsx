"use client";

import { useRef, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, OTHER_PAYMENTS, SHIP_FEE_LABEL, WHATSAPP } from "@/lib/config-ui";
import { getProduct, PRODUCTS } from "@/lib/products";
import { rs } from "@/lib/format";
import type { Nav } from "@/lib/view";
import { useCart } from "./CartProvider";
import { Icon } from "./Icons";
import { Price, ProductCard } from "./ProductCard";
import { ProductImage } from "./ProductImage";

type Props = { productId: string; nav: Nav; onClose: () => void; onCart: () => void };

export function ProductView({ productId, nav, onClose, onCart }: Props) {
  const p = getProduct(productId);
  const { add, totals } = useCart();
  const [color, setColor] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const [sizeErr, setSizeErr] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);

  if (!p) return null;
  const product = p;
  const photos = p.images.length ? p.images : [undefined];
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
  const start = PRODUCTS.filter((x) => x.category === p.category).findIndex((x) => x.id === p.id);
  const more = [...related.slice(start), ...related.slice(0, start)].slice(0, 4);

  function addToCart() {
    if (product.sizes?.length && !size) {
      setSizeErr(true);
      sizeRef.current?.scrollIntoView({ block: "center" });
      return;
    }
    add(product.id, product.colors ? product.colors[color].name : "", size ?? "", qty);
    onCart();
  }

  const goPhoto = (i: number) => {
    const s = strip.current;
    s?.scrollTo({ left: i * s.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="pdp" role="dialog" aria-modal="true" aria-label={p.name} tabIndex={-1} data-overlay>
      <div className="pdp-bar">
        <button className="textbtn" onClick={onClose}>
          <Icon name="back" size={20} /> <span>Back<span className="wide"> to shop</span></span>
        </button>
        <span className="wordmark" aria-hidden="true">Bloom</span>
        <button className="icon-btn" aria-label={`Open cart, ${totals.count} ${totals.count === 1 ? "item" : "items"}`} onClick={onCart}>
          <Icon name="bag" />
          {totals.count > 0 && <span className="badge">{totals.count}</span>}
        </button>
      </div>

      <div className="pdp-grid">
        <div className={`gallery n${Math.min(photos.length, 5)} ${p.category}`}>
          <div className="strip" ref={strip} onScroll={(e) => setPhoto(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {photos.map((src, i) => (
              <div className="shot" key={src ?? i}>
                <ProductImage product={p} colorIdx={color} src={src} alt={i === 0 ? p.name : `${p.name}, photo ${i + 1}`} sizes="(max-width: 860px) 100vw, 34vw" priority={i === 0} />
              </div>
            ))}
          </div>
          {photos.length > 1 && (
            <div className="dots">
              {photos.map((src, i) => (
                <button key={src ?? i} aria-label={`Photo ${i + 1} of ${photos.length}`} aria-current={i === photo} onClick={() => goPhoto(i)} />
              ))}
            </div>
          )}
        </div>

        <div className="buy">
          <h2>{p.name}</h2>
          <Price p={p} />
          {p.free && <p className="offer">{p.free}</p>}

          {p.colors && (
            <fieldset className="choice">
              <legend>Colour: {p.colors[color].name}</legend>
              {p.colors.map((c, i) => (
                <button key={c.name} className="dot" aria-label={c.name} aria-pressed={i === color} style={{ background: c.hex }} onClick={() => setColor(i)} />
              ))}
            </fieldset>
          )}

          {!!p.sizes?.length && (
            <div ref={sizeRef}>
              <fieldset className="choice">
                <legend>Size</legend>
                {p.sizes.map((s) => (
                  <button key={s} className="chip" aria-pressed={size === s} onClick={() => { setSize(s); setSizeErr(false); }}>
                    {s}
                  </button>
                ))}
              </fieldset>
              {sizeErr && <p className="formerr" role="alert">Please choose a size.</p>}
            </div>
          )}

          {p.universal && (
            <div className="size-note">
              <b>One size fits all</b>
              <p>
                {p.measurements ? `${p.measurements}. ` : ""}
                <a
                  href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hi Bloom, I have a question about the size of ${p.name}.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ask about the fit on WhatsApp
                </a>
              </p>
            </div>
          )}

          <div className="buy-row">
            <div className="qty" role="group" aria-label="Quantity">
              <button aria-label="Decrease quantity" disabled={qty === 1} onClick={() => setQty((q) => q - 1)}><Icon name="minus" size={18} /></button>
              <span aria-live="polite">{qty}</span>
              <button aria-label="Increase quantity" disabled={qty === 10} onClick={() => setQty((q) => q + 1)}><Icon name="plus" size={18} /></button>
            </div>
            <button className="btn btn-primary" onClick={addToCart}>
              Add to cart<span className="btn-price"> · {rs(p.price * qty)}</span>
            </button>
          </div>

          <dl className="terms">
            <div><dt>Delivery</dt><dd>2 to 5 days across Pakistan. {SHIP_FEE_LABEL}, or free above {rs(FREE_SHIPPING_THRESHOLD)}.</dd></div>
            <div><dt>Payment</dt><dd>Cash on delivery{OTHER_PAYMENTS && ` or ${OTHER_PAYMENTS}`}.</dd></div>
            <div><dt>Exchange</dt><dd>Within 7 days.</dd></div>
          </dl>

          <p className="desc">{p.description}</p>

          {p.category === "kaftan" && (
            <details>
              <summary>Care instructions <Icon name="plus" size={18} /></summary>
              <ul>
                <li>Line dry. Do not use a dryer as it will likely shrink the garment.</li>
                <li>Do not bleach.</li>
                <li>Machine washable at a cool temperature, gentle cycle recommended.</li>
              </ul>
            </details>
          )}
          <p className="fine">Colours may slightly vary from the picture.</p>
        </div>
      </div>

      {more.length > 0 && (
        <section className="more">
          <h3 className="h-section">You may also like</h3>
          <div className="grid">
            {more.map((x) => <ProductCard key={x.id} p={x} nav={nav} heading="h3" />)}
          </div>
        </section>
      )}
    </div>
  );
}
