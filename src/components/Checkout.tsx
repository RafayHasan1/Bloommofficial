"use client";

import { useState } from "react";
import { BANK, CITIES, PAYMENT_METHODS, type PaymentMethod } from "@/lib/config";
import { getProduct } from "@/lib/products";
import { isEmail, isValidPkMobile, rs } from "@/lib/format";
import { useCart } from "./CartProvider";
import { LineThumb, variantText } from "./CartDrawer";

type Done = {
  orderId: string;
  total: number;
  paymentMethod: PaymentMethod;
  city: string;
  itemCount: number;
  payment: { message: string; redirectUrl?: string };
  name: string;
};

type Errors = Partial<Record<"name" | "phone" | "email" | "address" | "city" | "walletNumber", string>>;

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className={`fld${error ? " bad" : ""}`}>
      {label} {hint && <span className="h">({hint})</span>}
      {children}
      <span className="err">{error}</span>
    </label>
  );
}

export function Checkout({ onClose }: { onClose: () => void }) {
  const { lines, totals, clear } = useCart();
  const [pay, setPay] = useState<PaymentMethod>("cod");
  const [f, setF] = useState({ name: "", phone: "", email: "", address: "", city: "", postalCode: "", note: "", walletNumber: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState<Done | null>(null);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((prev) => ({ ...prev, [k]: e.target.value }));

  function validate(): Errors {
    const e: Errors = {};
    if (f.name.trim().length < 2) e.name = "Please enter your name.";
    if (!isValidPkMobile(f.phone)) e.phone = "Enter a valid 11-digit mobile number starting with 03.";
    if (f.email.trim() && !isEmail(f.email.trim())) e.email = "Enter a valid email address.";
    if (f.address.trim().length < 8) e.address = "Please enter your delivery address.";
    if (!f.city) e.city = "Please choose your city.";
    if ((pay === "jazz" || pay === "easy") && !isValidPkMobile(f.walletNumber)) {
      e.walletNumber = "Enter a valid 11-digit mobile number starting with 03.";
    }
    return e;
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    setServerError("");
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name: f.name, phone: f.phone, email: f.email, address: f.address, city: f.city, postalCode: f.postalCode, note: f.note },
          items: lines.map((l) => ({ productId: l.productId, color: l.color, size: l.size, qty: l.qty })),
          paymentMethod: pay,
          walletNumber: f.walletNumber,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setServerError(data.error || "Something went wrong. Please try again.");
        return;
      }
      clear();
      setDone({ ...data, name: f.name.trim().split(" ")[0] });
      if (data.payment?.redirectUrl) window.location.href = data.payment.redirectUrl;
    } catch {
      setServerError("We could not reach the server. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="checkout on" role="dialog" aria-modal="true" aria-label="Checkout">
      <div className="wrap">
        <div className="co-top">
          <a className="logo" href="#top" onClick={onClose}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logoimg" src="/logo.png" alt="Bloom" />
          </a>
          <button className="chip" onClick={onClose}>
            Back to shop
          </button>
        </div>

        {done ? (
          <div className="done">
            <div className="tick">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </div>
            <h2>Thank you, {done.name}</h2>
            <p>Your order has been placed.</p>
            <p>{done.payment.message}</p>
            <div className="kv">
              <div><span>Order number</span><b>{done.orderId}</b></div>
              <div><span>Items</span><b>{done.itemCount}</b></div>
              <div><span>Payment</span><b>{PAYMENT_METHODS[done.paymentMethod].name}</b></div>
              <div><span>Deliver to</span><b>{done.city}</b></div>
              <div><span>Total</span><b>{rs(done.total)}</b></div>
            </div>
            <p style={{ marginTop: 20 }}>
              <button className="btn btn-primary" onClick={onClose}>
                Continue shopping
              </button>
            </p>
          </div>
        ) : (
          <div className="co-grid">
            <form onSubmit={submit} noValidate>
              <div className="panel">
                <h3>Delivery details</h3>
                <div className="f2">
                  <Field label="Full name" error={errors.name}>
                    <input value={f.name} onChange={set("name")} autoComplete="name" placeholder="e.g. Ayesha Khan" />
                  </Field>
                  <Field label="Mobile number" error={errors.phone}>
                    <input value={f.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" />
                  </Field>
                </div>
                <Field label="Email" hint="optional" error={errors.email}>
                  <input type="email" value={f.email} onChange={set("email")} autoComplete="email" placeholder="you@example.com" />
                </Field>
                <Field label="Complete address" error={errors.address}>
                  <input value={f.address} onChange={set("address")} autoComplete="street-address" placeholder="House no., street, area" />
                </Field>
                <div className="f2">
                  <Field label="City" error={errors.city}>
                    <select value={f.city} onChange={set("city")}>
                      <option value="">Select city</option>
                      {CITIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Postal code" hint="optional">
                    <input value={f.postalCode} onChange={set("postalCode")} inputMode="numeric" placeholder="e.g. 75500" />
                  </Field>
                </div>
                <Field label="Order note" hint="optional">
                  <textarea rows={2} value={f.note} onChange={set("note")} placeholder="Landmark or delivery instructions" />
                </Field>
              </div>

              <div className="panel">
                <h3>Payment method</h3>
                {(Object.keys(PAYMENT_METHODS) as PaymentMethod[]).map((k) => {
                  const m = PAYMENT_METHODS[k];
                  return (
                    <div className={`pm${pay === k ? " sel" : ""}`} key={k}>
                      <label className="pm-head">
                        <input type="radio" name="pay" value={k} checked={pay === k} onChange={() => setPay(k)} />
                        <span className="pm-logo" style={{ background: m.color }}>{m.logo}</span>
                        <span>
                          <b>{m.name}</b>
                          <small>{m.sub}</small>
                        </span>
                      </label>
                      <div className="pm-body">
                        {k === "cod" && "Pay in cash to the rider when your parcel arrives. Please keep the exact amount ready. Orders are confirmed by a call or WhatsApp message."}
                        {(k === "jazz" || k === "easy") && (
                          <>
                            Enter your {m.name} mobile number. You’ll get a payment request on your {m.name} app to approve with your MPIN.
                            <Field label={`${m.name} mobile number`} error={errors.walletNumber}>
                              <input value={f.walletNumber} onChange={set("walletNumber")} inputMode="tel" placeholder="03XX XXXXXXX" autoComplete="tel" />
                            </Field>
                          </>
                        )}
                        {k === "bank" && (
                          <>
                            Transfer the total to our account and send the screenshot on WhatsApp. We’ll confirm and ship right away.
                            <div className="kv">
                              <div><span>Bank</span><b>{BANK.name}</b></div>
                              <div><span>Account title</span><b>{BANK.title}</b></div>
                              <div><span>Account no.</span><b>{BANK.account}</b></div>
                              <div><span>IBAN</span><b>{BANK.iban}</b></div>
                            </div>
                          </>
                        )}
                        {k === "card" && "You’ll be taken to a secure payment page to enter your card details. Bloom never sees or stores your card number."}
                      </div>
                    </div>
                  );
                })}
              </div>

              {serverError && (
                <p role="alert" style={{ color: "#D6336C", fontWeight: 500, marginBottom: 12 }}>
                  {serverError}
                </p>
              )}
              <button className="btn btn-primary btn-block" type="submit" disabled={busy || lines.length === 0}>
                {busy ? "Placing order…" : `Place order · ${rs(totals.total)}`}
              </button>
              <p style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, marginTop: 12 }}>
                By placing your order you agree to our shipping and exchange policy.
              </p>
            </form>

            <div>
              <div className="panel sum">
                <h3>Order summary</h3>
                {lines.map((l) => {
                  const p = getProduct(l.productId)!;
                  return (
                    <div className="item" key={l.key}>
                      <LineThumb line={l} />
                      <div>
                        <b>{p.name}</b>
                        <small>{variantText(l)} · Qty {l.qty}</small>
                      </div>
                      <div className="price">{rs(p.price * l.qty)}</div>
                    </div>
                  );
                })}
                <div style={{ marginTop: 14 }}>
                  <div className="line"><span>Subtotal</span><span>{rs(totals.subtotal)}</span></div>
                  <div className="line"><span>Delivery</span><span>{totals.shipping ? rs(totals.shipping) : "Free"}</span></div>
                  <div className="line total" style={{ marginBottom: 6 }}><span>Total</span><span>{rs(totals.total)}</span></div>
                </div>
                <div className="secure">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  Secure checkout
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
