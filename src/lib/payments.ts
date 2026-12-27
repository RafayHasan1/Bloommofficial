// Payment hand-off. Cash on delivery and bank transfer work out of the box.
// JazzCash, Easypaisa and card payments need a merchant account and API keys,
// so they are marked "pending" and the clearly-marked TODO blocks show where to plug each one in.
import type { Order } from "./db";
import type { PaymentMethod } from "./config";
import { BANK } from "./config";
import { rs } from "./format";

export type PaymentInstructions = {
  method: PaymentMethod;
  /** What the customer sees on the confirmation screen. */
  message: string;
  /** Set when the customer must be sent to a hosted payment page. */
  redirectUrl?: string;
};

export async function startPayment(order: Order): Promise<PaymentInstructions> {
  const total = rs(order.total);

  switch (order.paymentMethod) {
    case "cod":
      return {
        method: "cod",
        message: `Pay ${total} in cash to the rider on delivery. We will confirm your order on WhatsApp shortly.`,
      };

    case "bank":
      return {
        method: "bank",
        message: `Transfer ${total} to ${BANK.name}, account title ${BANK.title}, IBAN ${BANK.iban}. Then send the screenshot with your order number ${order.id} on WhatsApp.`,
      };

    case "jazz":
      // TODO (live JazzCash): call the JazzCash MWallet / Hosted Checkout API here with your
      // merchant ID, password and integrity salt, using order.walletNumber and order.total.
      // Return its checkout URL as redirectUrl, then confirm the payment in a webhook route.
      return {
        method: "jazz",
        message: `Approve the ${total} payment request in your JazzCash app. Your order ships once payment is received.`,
      };

    case "easy":
      // TODO (live Easypaisa): call the Easypaisa merchant API (Telenor Microfinance Bank)
      // with your store ID and hash key, then confirm the payment in a webhook route.
      return {
        method: "easy",
        message: `Approve the ${total} payment request in your Easypaisa app. Your order ships once payment is received.`,
      };

    case "card":
      // TODO (live cards): create a hosted checkout session with a Pakistani gateway such as
      // PayFast or Safepay, and return its URL as redirectUrl. Never collect card numbers on this site.
      return {
        method: "card",
        message: `You will be taken to a secure payment page to pay ${total} by card. Your order ships once payment is received.`,
      };
  }
}
