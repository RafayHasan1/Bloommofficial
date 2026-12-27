// Client-safe re-exports of store settings used by the page.
export { FREE_SHIPPING_THRESHOLD, WHATSAPP, INSTAGRAM } from "./config";
import { SHIPPING_FEE } from "./config";
import { rs } from "./format";
export const SHIP_FEE_LABEL = rs(SHIPPING_FEE);
