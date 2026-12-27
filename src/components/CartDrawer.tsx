"use client";

import { FREE_SHIPPING_THRESHOLD } from "@/lib/config";
import { getProduct } from "@/lib/products";
import { rs } from "@/lib/format";
import { useCart, type CartLine } from "./CartProvider";
import { ProductImage } from "./ProductImage";

export function variantText(l: CartLine): string {
  const p = getProduct(l.productId);
  const parts: string[] = [];
  if (l.color) parts.push(l.color);
  if (l.size) parts.push(l.size);
  if (p?.universal) parts.push("One size fits all");
  if (p?.free) parts.push(p.free);
  return parts.join(" · ");
}

export function LineThumb({ line }: { line: CartLine }) {
  const p = getProduct(line.productId);
  if (!p) return null;
  const ci = p.colors ? Math.max(0, p.colors.findIndex((c) => c.name === line.color)) : 0;
  return (
    <div className="it" style={{ background: `var(--${p.bg})` }}>
      <ProductImage product={p} colorIdx={ci} />
    </div>
  );
}

type Props = { open: boolean; onClose: () => void; onCheckout: () => void };

export function CartDrawer({ open, onClose, onCheckout }: Props) {
  const { lines, totals, changeQty, remove } = useCart();
  const left = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);

  return (
    <aside className={`drawer${open ? " on" : ""}`} aria-label="Shopping cart" aria-hidden={!open}>
      <div className="drawer-head">
        <h3>Your cart</h3>
        <button className="icon-btn" aria-label="Close cart" onClick={onClose}>
          ✕
        </button>
      </div>

      <div className="drawer-body">
        {lines.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <a className="btn btn-primary" href="#shop" onClick={onClose}>
              Start shopping
            </a>
          </div>
        ) : (
          <>
            <p style={{ color: "var(--muted)", fontSize: 14, margin: "14px 0 0" }}>
              {left > 0 ? `Add ${rs(left)} more for free delivery.` : "You’ve unlocked free delivery."}
            </p>
            {lines.map((l) => {
              const p = getProduct(l.productId)!;
              return (
                <div className="item" key={l.key}>
                  <LineThumb line={l} />
                  <div>
                    <b>{p.name}</b>
                    <small>{variantText(l)}</small>
                    <br />
                    <div className="qty">
                      <button aria-label="Decrease" onClick={() => changeQty(l.key, -1)}>−</button>
                      <span>{l.qty}</span>
                      <button aria-label="Increase" onClick={() => changeQty(l.key, 1)}>+</button>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="price">{rs(p.price * l.qty)}</div>
                    <button className="rm" onClick={() => remove(l.key)}>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {lines.length > 0 && (
        <div className="drawer-foot">
          <div className="line"><span>Subtotal</span><span>{rs(totals.subtotal)}</span></div>
          <div className="line"><span>Delivery</span><span>{totals.shipping ? rs(totals.shipping) : "Free"}</span></div>
          <div className="line total"><span>Total</span><span>{rs(totals.total)}</span></div>
          <button className="btn btn-primary btn-block" onClick={onCheckout}>
            Checkout
          </button>
        </div>
      )}
    </aside>
  );
}
