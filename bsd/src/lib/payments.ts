import crypto from "crypto";
import Razorpay from "razorpay";
import { prisma } from "./db";
export const razorpay = () => new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
export const receiptNo = () => `RCP-${new Date().getFullYear()}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
export function verifySignature(orderId: string, paymentId: string, sig: string) {
  const exp = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEq(exp, sig);
}
export const safeEq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };

/** Idempotent: used by both /verify and /webhook. Amount & targets come from the Razorpay order notes we set server-side. */
export async function finalizeOnlinePayment(orderId: string, paymentId: string, signature?: string) {
  const existing = await prisma.payment.findUnique({ where: { razorpayPaymentId: paymentId } });
  if (existing) return existing;
  const order: any = await razorpay().orders.fetch(orderId);
  const { memberId, type, dueIds } = order.notes as { memberId: string; type: string; dueIds?: string };
  const amount = Number(order.amount) / 100;
  try {
    return await prisma.$transaction(async (tx) => {
      const p = await tx.payment.create({ data: {
        receiptNo: receiptNo(), memberId, amount, paymentMode: "ONLINE_RAZORPAY",
        paymentType: type === "ENROLLMENT" ? "ENROLLMENT" : "MONTHLY_RENEWAL",
        razorpayOrderId: orderId, razorpayPaymentId: paymentId, razorpaySignature: signature ?? null } });
      if (type === "ENROLLMENT") {
        await tx.member.updateMany({ where: { id: memberId, status: "APPROVED_UNPAID" }, data: { status: "ACTIVE" } });
      } else {
        await tx.monthlyDue.updateMany({ where: { id: { in: (dueIds ?? "").split(",") }, memberId, status: "UNPAID" }, data: { status: "PAID", paymentId: p.id } });
      }
      return p;
    });
  } catch (e: any) { // unique race between verify and webhook
    if (e.code === "P2002") return prisma.payment.findUnique({ where: { razorpayPaymentId: paymentId } });
    throw e;
  }
}
