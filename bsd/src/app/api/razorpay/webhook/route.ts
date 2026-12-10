import { NextResponse } from "next/server";
import crypto from "crypto";
import { finalizeOnlinePayment, safeEq } from "@/lib/payments";
export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!process.env.RAZORPAY_WEBHOOK_SECRET) return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 });
  const raw = await req.text(); // must use the raw body for HMAC
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  const exp = crypto.createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!).update(raw).digest("hex");
  if (!safeEq(exp, sig)) return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  const ev = JSON.parse(raw);
  if (ev.event === "payment.captured" || ev.event === "order.paid") {
    const pay = ev.payload?.payment?.entity;
    if (pay?.order_id && pay?.id) await finalizeOnlinePayment(pay.order_id, pay.id);
  }
  return NextResponse.json({ ok: true });
}
