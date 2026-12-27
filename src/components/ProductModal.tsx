"use client";

import { useState } from "react";
import { getProduct } from "@/lib/products";
import { rs } from "@/lib/format";
import { useCart } from "./CartProvider";
import { ProductImage } from "./ProductImage";

type Props = { productId: string; onClose: () => void; onAdded: () => void };

export function ProductModal({ productId, onClose, onAdded }: Props) {
  const product = getProduct(productId);
  const { add } = useCart();
  const [color, setColor] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const [sizeErr, setSizeErr] = useState(false);

  if (!product) return null;
  const p = product;
  const hasSizes = !!p.sizes?.length;

  function addToCart() {
    if (hasSizes && !size) {
      setSizeErr(true);
      return;
    }
    add(p.id, p.colors ? p.colors[color].name : "", size ?? "", qty);
    onAdded();
  }

  return (
    <div className="modal on" role="dialog" aria-modal="true" aria-label="Product details" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="sheet">
        <button className="x" aria-label="Close" onClick={onClose}>
          ✕
        </button>

        <div className="pic">
          <div className="main" style={{ background: `var(--${p.bg})` }}>
            <ProductImage product={p} colorIdx={color} src={p.images[img]} />
          </div>
          {p.images.length > 1 && (
            <div className="thumbs">
              {p.images.map((src, i) => (
                <button key={src} aria-label={`Photo ${i + 1}`} aria-pressed={i === img} onClick={() => setImg(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" />
                </button>
              ))}
            </div>
          )}
          <p className="pic-note">Note: Colours may slightly vary from the picture.</p>
        </div>

        <div className="info">
          <h2>{p.name}</h2>
          <div className="price">
            {rs(p.price)}
            {p.was && <s>{rs(p.was)}</s>}
          </div>
          {p.free && (
            <span className="freechip" style={{ margin: "0 0 10px" }}>
              {p.free}
            </span>
          )}
          <p>{p.description}</p>

          {p.category === "kaftan" && (
            <div className="care">
              <p className="care-thanks">
                Thank you. We appreciate your support. We hope this piece brings you comfort and confidence.
              </p>
              <h4>Care instructions</h4>
              <ul>
                <li>Line dry. Do not use a dryer as it will likely shrink the garment.</li>
                <li>Do not bleach.</li>
                <li>Machine washable at a cool temperature, gentle cycle recommended.</li>
              </ul>
            </div>
          )}

          {p.universal && <div className="opt">Size: Universal (one size fits all)</div>}

          {p.colors && (
            <>
              <div className="opt">Colour: {p.colors[color].name}</div>
              <div className="opts">
                {p.colors.map((c, i) => (
                  <button key={c.name} className="dot" aria-label={c.name} aria-pressed={i === color} style={{ background: c.hex }} onClick={() => setColor(i)} />
                ))}
              </div>
            </>
          )}

          {hasSizes && (
            <>
              <div className="opt">Size</div>
              <div className="opts">
                {p.sizes!.map((s) => (
                  <button
                    key={s}
                    aria-pressed={size === s}
                    onClick={() => {
                      setSize(s);
                      setSizeErr(false);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {sizeErr && <div className="err" style={{ display: "block", color: "#D6336C" }}>Please choose a size.</div>}
            </>
          )}

          <div className="opt">Quantity</div>
          <div className="qty">
            <button aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <span>{qty}</span>
            <button aria-label="Increase" onClick={() => setQty((q) => Math.min(10, q + 1))}>+</button>
          </div>

          <div style={{ marginTop: 24 }}>
            <button className="btn btn-primary btn-block" onClick={addToCart}>
              Add to cart · {rs(p.price * qty)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
