import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { istMonthBounds } from "@/lib/india";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const { start, end, year, month } = istMonthBounds();
  const [activeMembers, pendingApplications, payments, pendingDues] = await Promise.all([
    prisma.member.count({ where: { status: "ACTIVE", role: "MEMBER" } }),
    prisma.member.count({ where: { status: "PENDING_APPROVAL" } }),
    prisma.payment.findMany({
      where: { paidAt: { gte: start, lt: end } },
      select: { amount: true, paymentMode: true },
    }),
    prisma.monthlyDue.count({ where: { status: "UNPAID", month, year } }),
  ]);
  const sum = (mode: "ONLINE_RAZORPAY" | "OFFLINE_CASH") =>
    payments.filter((p) => p.paymentMode === mode).reduce((a, p) => a + Number(p.amount), 0);
  return NextResponse.json({
    activeMembers,
    pendingApplications,
    month,
    year,
    collectedOnline: sum("ONLINE_RAZORPAY"),
    collectedCash: sum("OFFLINE_CASH"),
    pendingDues,
  });
}
