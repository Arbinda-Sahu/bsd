import { NextResponse } from "next/server";
import { prisma, getSettings } from "@/lib/db";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { receiptNo } from "@/lib/payments";
export async function POST(req: Request) {
  const admin = await requireAdmin(); if (!admin) return unauthorized();
  const body = await req.json().catch(() => null);
  const memberId = String(body?.memberId ?? "");
  const type = body?.type;
  const dueIds: string[] = Array.isArray(body?.dueIds) ? body.dueIds : [];
  const settings = await getSettings();
  try {
    const p = await prisma.$transaction(async (tx) => {
      const m = await tx.member.findUnique({ where: { id: memberId } });
      if (!m || m.role !== "MEMBER") throw new Error("Member not found");
      if (type === "ENROLLMENT") {
        if (m.status !== "APPROVED_UNPAID") throw new Error("Enrollment fee not payable");
        const pay = await tx.payment.create({ data: { receiptNo: receiptNo(), memberId, paymentType: "ENROLLMENT", paymentMode: "OFFLINE_CASH", amount: settings.enrollmentFee, recordedByAdminId: admin.sub } });
        await tx.member.update({ where: { id: memberId }, data: { status: "ACTIVE" } });
        return pay;
      }
      if (type !== "MONTHLY") throw new Error("Choose an enrollment fee or monthly renewal");
      if (m.status !== "ACTIVE") throw new Error("Monthly fees can be recorded only for active members");
      const wanted = Array.from(new Set(dueIds));
      const dues = await tx.monthlyDue.findMany({ where: { id: { in: wanted }, memberId, status: "UNPAID" } });
      if (!dues.length || dues.length !== wanted.length) throw new Error("Invalid or already paid dues");
      const pay = await tx.payment.create({ data: { receiptNo: receiptNo(), memberId, paymentType: "MONTHLY_RENEWAL", paymentMode: "OFFLINE_CASH", amount: dues.reduce((a, d) => a + Number(d.amount), 0), recordedByAdminId: admin.sub } });
      await tx.monthlyDue.updateMany({ where: { id: { in: dues.map((d) => d.id) } }, data: { status: "PAID", paymentId: pay.id } });
      return pay;
    });
    return NextResponse.json({ receiptNo: p.receiptNo });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
