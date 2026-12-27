// Server-side order validation. Prices ALWAYS come from the product catalogue here,
// never from the browser, so a customer cannot change what they pay.
import { randomBytes } from "crypto";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, CITIES, type PaymentMethod } from "./config";
import type { Order, OrderItem } from "./db";
import { isEmail, isValidPkMobile, normalizePkMobile } from "./format";
import { getProduct } from "./products";

const METHODS: PaymentMethod[] = ["cod", "jazz", "easy", "bank", "card"];

export type OrderInput = {
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    postalCode?: string;
    note?: string;
  };
  items?: { productId?: string; color?: string; size?: string; qty?: number }[];
  paymentMethod?: string;
  walletNumber?: string;
};

export type ValidationResult =
  | { ok: true; order: Order }
  | { ok: false; errors: Record<string, string> };

const clean = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function newOrderId(): string {
  // e.g. BLM-7F3K9Q
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(6);
  return "BLM-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export function buildOrder(input: OrderInput): ValidationResult {
  const errors: Record<string, string> = {};
  const c = input.customer ?? {};

  const name = clean(c.name, 100);
  const phone = clean(c.phone, 30);
  const email = clean(c.email, 120);
  const address = clean(c.address, 300);
  const city = clean(c.city, 60);

  if (name.length < 2) errors.name = "Please enter your name.";
  if (!isValidPkMobile(phone)) errors.phone = "Enter a valid 11-digit mobile number starting with 03.";
  if (email && !isEmail(email)) errors.email = "Enter a valid email address.";
  if (address.length < 8) errors.address = "Please enter your delivery address.";
  if (!(CITIES as readonly string[]).includes(city)) errors.city = "Please choose your city.";

  const method = input.paymentMethod as PaymentMethod;
  if (!METHODS.includes(method)) errors.paymentMethod = "Please choose a payment method.";

  let walletNumber: string | undefined;
  if (method === "jazz" || method === "easy") {
    const w = clean(input.walletNumber, 30);
    if (!isValidPkMobile(w)) errors.walletNumber = "Enter a valid 11-digit mobile number starting with 03.";
    else walletNumber = normalizePkMobile(w);
  }

  const items: OrderItem[] = [];
  const rawItems = Array.isArray(input.items) ? input.items.slice(0, 40) : [];
  if (rawItems.length === 0) errors.items = "Your cart is empty.";

  for (const it of rawItems) {
    const product = getProduct(clean(it.productId, 40));
    const qty = Math.floor(Number(it.qty));
    if (!product || !Number.isFinite(qty) || qty < 1 || qty > 10) {
      errors.items = "One of the items in your cart is no longer available.";
      break;
    }
    const color = clean(it.color, 40) || undefined;
    const size = clean(it.size, 20) || undefined;
    if (product.colors && !product.colors.some((x) => x.name === color)) {
      errors.items = `Please choose a colour for ${product.name}.`;
      break;
    }
    if (product.sizes?.length && (!size || !product.sizes.includes(size))) {
      errors.items = `Please choose a size for ${product.name}.`;
      break;
    }
    items.push({
      productId: product.id,
      name: product.name,
      color: product.colors ? color : undefined,
      size: product.sizes?.length ? size : undefined,
      free: product.free,
      qty,
      price: product.price,
    });
  }

  if (Object.keys(errors).length) return { ok: false, errors };

  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return {
    ok: true,
    order: {
      id: newOrderId(),
      createdAt: new Date().toISOString(),
      status: "new",
      paymentMethod: method,
      walletNumber,
      customer: {
        name,
        phone: normalizePkMobile(phone),
        email: email || undefined,
        address,
        city,
        postalCode: clean(c.postalCode, 12) || undefined,
        note: clean(c.note, 300) || undefined,
      },
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
    },
  };
}
