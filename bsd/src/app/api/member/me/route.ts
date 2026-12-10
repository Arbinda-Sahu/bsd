import { NextResponse } from "next/server";
import { getSession, unauthorized } from "@/lib/auth";
import { getSettings, prisma } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) return unauthorized();
  const member = await prisma.member.findUnique({
    where: { id: session.sub },
    select: {
      fullName: true,
      guardianName: true,
      membershipCode: true,
      applicationNo: true,
      status: true,
      address: true,
      bloodGroup: true,
      mobile: true,
      email: true,
      photoUrl: true,
      dob: true,
      approvedAt: true,
      payments: {
        orderBy: { paidAt: "desc" },
        select: {
          id: true,
          receiptNo: true,
          paymentType: true,
          amount: true,
          paymentMode: true,
          paidAt: true,
          dues: { select: { month: true, year: true } },
        },
      },
      dues: {
        where: { status: "UNPAID" },
        orderBy: [{ year: "asc" }, { month: "asc" }],
        select: { id: true, month: true, year: true, amount: true },
      },
    },
  });
  if (!member || member.status === "REJECTED") return unauthorized();
  const settings = await getSettings();
  const totalPaid = member.payments.reduce((sum, p) => sum + Number(p.amount), 0);
  const duesPending = member.dues.reduce((sum, d) => sum + Number(d.amount), 0);
  const enrollmentPending = member.status === "APPROVED_UNPAID" ? Number(settings.enrollmentFee) : 0;
  const issue = member.payments.find((p) => p.paymentType === "ENROLLMENT");
  return NextResponse.json({
    ...member,
    enrollmentFee: settings.enrollmentFee,
    monthlyFee: settings.monthlyFee,
    totalPaid,
    totalPending: duesPending + enrollmentPending,
    issueDate: issue?.paidAt ?? member.approvedAt,
  });
}
