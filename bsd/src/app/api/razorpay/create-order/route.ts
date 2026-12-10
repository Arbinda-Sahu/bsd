import { NextResponse } from "next/server";
import { prisma, getSettings } from "@/lib/db";
import { razorpay } from "@/lib/payments";
export async function POST(req: Request) {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return NextResponse.json({ error: "Online payments are not configured yet." }, { status: 503 });
  }
  const body = await req.json().catch(() => null);
  const membershipCode = String(body?.membershipCode ?? "").toUpperCase();
  const type = body?.type;
  const dueIds: string[] = Array.isArray(body?.dueIds) ? body.dueIds.map(String) : [];
  const m = await prisma.member.findFirst({ where: { membershipCode, role: "MEMBER" } });
  if (!m) return NextResponse.json({ error: "Member not found" }, { status: 404 });
  let amount = 0;
  const notes: Record<string, string> = { memberId: m.id, type: String(type) };
  if (type === "ENROLLMENT") {
    if (m.status !== "APPROVED_UNPAID") return NextResponse.json({ error: "Enrollment fee not payable." }, { status: 400 });
    amount = Number((await getSettings()).enrollmentFee);
  } else if (type === "MONTHLY") {
    if (m.status !== "ACTIVE" || dueIds.length === 0) return NextResponse.json({ error: "Select dues to pay." }, { status: 400 });
    if (dueIds.length > 12) return NextResponse.json({ error: "Select at most 12 months at a time." }, { status: 400 });
    const unique = Array.from(new Set(dueIds));
    const dues = await prisma.monthlyDue.findMany({ where: { id: { in: unique }, memberId: m.id, status: "UNPAID" } });
    if (dues.length !== unique.length) return NextResponse.json({ error: "Some dues are invalid or already paid." }, { status: 400 });
    amount = dues.reduce((a, d) => a + Number(d.amount), 0);
    notes.dueIds = dues.map((d) => d.id).join(",");
    if (notes.dueIds.length > 250) return NextResponse.json({ error: "Select fewer months at a time." }, { status: 400 });
  } else return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  if (amount <= 0) return NextResponse.json({ error: "Nothing to pay." }, { status: 400 });
  try {
    const order = await razorpay().orders.create({ amount: Math.round(amount * 100), currency: "INR", receipt: `r_${Date.now()}`, notes });
    return NextResponse.json({ orderId: order.id, amount: order.amount, currency: "INR", key: process.env.RAZORPAY_KEY_ID, name: m.fullName });
  } catch (e) {
    console.error("razorpay order", e);
    return NextResponse.json({ error: "Payment service is unavailable. Please try again shortly." }, { status: 502 });
  }
}
