// Client-safe re-exports of store settings used by the page.
export { ACTIVE_PAYMENTS, FREE_SHIPPING_THRESHOLD, REVIEWS, WHATSAPP, INSTAGRAM } from "./config";
import { ACTIVE_PAYMENTS, SHIPPING_FEE } from "./config";
import { rs } from "./format";
export const SHIP_FEE_LABEL = rs(SHIPPING_FEE);

// "bank transfer", "JazzCash or bank transfer"... every active way to pay except cash on delivery.
const PAY_WORDS = { cod: "", jazz: "JazzCash", easy: "Easypaisa", bank: "bank transfer", card: "card" };
export const OTHER_PAYMENTS = ACTIVE_PAYMENTS.filter((m) => m !== "cod")
  .map((m) => PAY_WORDS[m])
  .join(", ")
  .replace(/, ([^,]*)$/, " or $1");
