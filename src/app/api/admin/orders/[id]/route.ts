import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { updateOrderStatus } from "@/lib/db";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/config";

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const { status } = (await req.json().catch(() => ({}))) as { status?: string };
  if (!status || !(ORDER_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid status." }, { status: 422 });
  }
  const ok = await updateOrderStatus(id, status as OrderStatus);
  if (!ok) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
