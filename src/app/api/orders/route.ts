import { NextResponse } from "next/server";
import { saveOrder } from "@/lib/db";
import { buildOrder, type OrderInput } from "@/lib/orders";
import { startPayment } from "@/lib/payments";
import { notifyNewOrder } from "@/lib/notify";

export async function POST(req: Request) {
  let body: OrderInput;
  try {
    body = (await req.json()) as OrderInput;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const result = buildOrder(body);
  if (!result.ok) {
    return NextResponse.json({ error: "Please check your details.", errors: result.errors }, { status: 422 });
  }

  const order = result.order;
  try {
    await saveOrder(order);
  } catch (err) {
    console.error("Could not save order", err);
    return NextResponse.json(
      { error: "We could not place your order right now. Please try again or message us on WhatsApp." },
      { status: 500 },
    );
  }

  const payment = await startPayment(order);
  await notifyNewOrder(order);

  return NextResponse.json({
    orderId: order.id,
    total: order.total,
    paymentMethod: order.paymentMethod,
    city: order.customer.city,
    itemCount: order.items.reduce((a, i) => a + i.qty, 0),
    payment,
  });
}
