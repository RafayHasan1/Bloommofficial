// Store-wide settings. Change prices, thresholds and contact details here.

export const FREE_SHIPPING_THRESHOLD = 6000; // PKR
export const SHIPPING_FEE = 250; // PKR

// The four illustrated scrunchies in products.ts are samples, not real products.
// Keep this false on the live shop so nobody can order them. Set true only for demos.
export const SHOW_SAMPLE_PRODUCTS = false;

export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || "923001234567";
export const INSTAGRAM = "bloomm_official";

export const CITIES = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Rawalpindi",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Quetta",
  "Hyderabad",
  "Sialkot",
  "Gujranwala",
  "Other city",
] as const;

export type PaymentMethod = "cod" | "jazz" | "easy" | "bank" | "card";

export const PAYMENT_METHODS: Record<
  PaymentMethod,
  { name: string; sub: string; logo: string; color: string }
> = {
  cod: { name: "Cash on delivery", sub: "Pay when your order arrives", logo: "COD", color: "#5B6B7A" },
  jazz: { name: "JazzCash", sub: "Mobile wallet or JazzCash account", logo: "JC", color: "#C8102E" },
  easy: { name: "Easypaisa", sub: "Mobile wallet or Easypaisa account", logo: "EP", color: "#2E9E4F" },
  bank: { name: "Bank transfer / Raast", sub: "Send from any bank app, 1Link or Raast", logo: "BANK", color: "#2D5BA8" },
  card: { name: "Debit / Credit card", sub: "Visa, Mastercard, UnionPay and PayPak", logo: "CARD", color: "#6B3FA0" },
};

// Payment methods customers can choose. JazzCash ("jazz"), Easypaisa ("easy") and cards ("card")
// are switched off because no provider is connected yet (see payments.ts), so nobody could pay.
// Once one is connected, add it here, for example: ["cod", "jazz", "bank"].
// The checkout, footer logos and help text all follow this list.
export const ACTIVE_PAYMENTS: PaymentMethod[] = ["cod", "bank"];

// Real customer review screenshots. Put the images in /public/reviews and list them here, for example:
//   { src: "/reviews/review-1.jpg", alt: "WhatsApp message from a customer about her kaftan" },
// The Reviews section and its menu link stay hidden while this list is empty.
export const REVIEWS: { src: string; alt: string }[] = [];

export const BANK = {
  name: process.env.NEXT_PUBLIC_BANK_NAME || "Meezan Bank",
  title: process.env.NEXT_PUBLIC_BANK_TITLE || "Bloom",
  account: process.env.NEXT_PUBLIC_BANK_ACCOUNT || "0000 0000 0000",
  iban: process.env.NEXT_PUBLIC_BANK_IBAN || "PK00 MEZN 0000 0000 0000 0000",
};

export const ORDER_STATUSES = ["new", "confirmed", "paid", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
