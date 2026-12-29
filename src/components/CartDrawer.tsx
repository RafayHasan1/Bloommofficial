"use client";

import { FREE_SHIPPING_THRESHOLD } from "@/lib/config";
import { getProduct, PRODUCTS } from "@/lib/products";
import { rs } from "@/lib/format";
import type { Nav } from "@/lib/view";
import { useCart, type CartLine } from "./CartProvider";
import { Icon } from "./Icons";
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
    <div className="it">
      <ProductImage product={p} colorIdx={ci} sizes="90px" alt="" />
    </div>
  );
}

type Props = { open: boolean; nav: Nav; onClose: () => void; onCheckout: () => void };

export function CartDrawer({ open, nav, onClose, onCheckout }: Props) {
  const { lines, totals, changeQty, remove, add } = useCart();
  const left = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.subtotal);
  // Two extras from categories that are not in the cart yet. Change the ids to suggest other pieces.
  const inCart = new Set(lines.map((l) => getProduct(l.productId)?.category));
  const extras = ["n8", "m3", "k1"]
    .flatMap((id) => PRODUCTS.find((p) => p.id === id && !inCart.has(p.category)) ?? [])
    .slice(0, 2);

  return (
    <aside className={`drawer${open ? " on" : ""}`} role="dialog" aria-modal="true" aria-label="Shopping cart" inert={!open} tabIndex={-1} data-overlay={open || undefined}>
      <div className="drawer-head">
        <h2>Your cart</h2>
        <button className="icon-btn" aria-label="Close cart" onClick={onClose}><Icon name="close" /></button>
      </div>

      <div className="drawer-body">
        {lines.length === 0 ? (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <a className="btn btn-primary" {...nav.link("all")}>Start shopping</a>
          </div>
        ) : (
          <>
            <div className="ship-note">
              <p>{left > 0 ? `Add ${rs(left)} more for free delivery.` : "You’ve unlocked free delivery."}</p>
              <span aria-hidden="true"><i style={{ transform: `scaleX(${Math.min(1, totals.subtotal / FREE_SHIPPING_THRESHOLD)})` }} /></span>
            </div>
            {lines.map((l) => {
              const p = getProduct(l.productId)!;
              return (
                <div className="item" key={l.key}>
                  <LineThumb line={l} />
                  <div>
                    <b>{p.name}</b>
                    <small>{variantText(l)}</small>
                    <div className="qty" role="group" aria-label={`Quantity of ${p.name}`}>
                      <button aria-label="Decrease" onClick={() => changeQty(l.key, -1)}><Icon name="minus" size={16} /></button>
                      <span>{l.qty}</span>
                      <button aria-label="Increase" disabled={l.qty >= 10} onClick={() => changeQty(l.key, 1)}><Icon name="plus" size={16} /></button>
                    </div>
                  </div>
                  <div className="item-end">
                    <span className="price">{rs(p.price * l.qty)}</span>
                    <button className="rm" aria-label={`Remove ${p.name}`} onClick={() => remove(l.key)}>Remove</button>
                  </div>
                </div>
              );
            })}
            {extras.length > 0 && (
              <div className="extras">
                <h3>Finish the look</h3>
                {extras.map((p) => (
                  <div className="extra" key={p.id}>
                    <div className="it"><ProductImage product={p} sizes="70px" alt="" /></div>
                    <div><b>{p.name}</b><span className="price">{rs(p.price)}</span></div>
                    <button className="chip" aria-label={`Add ${p.name} to cart`} onClick={() => add(p.id, "", "", 1)}>Add</button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {lines.length > 0 && (
        <div className="drawer-foot">
          <p className="offer">First order? A free scrunchie comes with it.</p>
          <div className="line"><span>Subtotal</span><span>{rs(totals.subtotal)}</span></div>
          <div className="line"><span>Delivery</span><span>{totals.shipping ? rs(totals.shipping) : "Free"}</span></div>
          <div className="line total"><span>Total</span><span>{rs(totals.total)}</span></div>
          <button className="btn btn-primary btn-block" onClick={onCheckout}>Checkout</button>
        </div>
      )}
    </aside>
  );
}
