import { NextResponse } from "next/server";
import { finalizeOnlinePayment, verifySignature } from "@/lib/payments";
export async function POST(req: Request) {
  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = await req.json();
  if (!o || !p || !s || !verifySignature(o, p, s)) return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  const pay = await finalizeOnlinePayment(o, p, s);
  return NextResponse.json({ ok: true, receiptNo: pay?.receiptNo });
}
