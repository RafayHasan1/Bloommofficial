// Optional email alert to the shop owner for every new order (uses Resend's HTTP API, no extra package).
import type { Order } from "./db";
import { PAYMENT_METHODS } from "./config";
import { rs } from "./format";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function notifyNewOrder(order: Order): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_ALERT_TO;
  const from = process.env.ORDER_ALERT_FROM;
  if (!key || !to || !from) return; // not configured, skip silently

  const lines = order.items
    .map(
      (i) =>
        `<li>${esc(i.name)}${i.color ? ` (${esc(i.color)})` : ""}${i.size ? ` size ${esc(i.size)}` : ""} × ${i.qty}` +
        `${i.free ? ` + ${esc(i.free)}` : ""} — ${rs(i.price * i.qty)}</li>`,
    )
    .join("");

  const c = order.customer;
  const html = `
    <h2>New Bloom order ${esc(order.id)}</h2>
    <p><b>${esc(c.name)}</b><br>${esc(c.phone)}${c.email ? `<br>${esc(c.email)}` : ""}<br>${esc(c.address)}, ${esc(c.city)}${c.postalCode ? " " + esc(c.postalCode) : ""}</p>
    ${c.note ? `<p>Note: ${esc(c.note)}</p>` : ""}
    <ul>${lines}</ul>
    <p>Subtotal ${rs(order.subtotal)}<br>Delivery ${order.shipping ? rs(order.shipping) : "Free"}<br><b>Total ${rs(order.total)}</b></p>
    <p>Payment: ${esc(PAYMENT_METHODS[order.paymentMethod].name)}${order.walletNumber ? ` (wallet ${esc(order.walletNumber)})` : ""}</p>`;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: to.split(",").map((s) => s.trim()), subject: `New order ${order.id} (${rs(order.total)})`, html }),
    });
  } catch (err) {
    console.error("Order alert email failed", err);
  }
}
