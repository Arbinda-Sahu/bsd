import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { getSettings, prisma } from "@/lib/db";
import { istNow } from "@/lib/india";

const STATUSES = ["PENDING_APPROVAL", "APPROVED_UNPAID", "ACTIVE", "REJECTED"] as const;

export async function GET(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const url = new URL(req.url);
  const status = url.searchParams.get("status") ?? "ALL";
  const monthStatus = url.searchParams.get("monthStatus") ?? "ALL";
  const { month, year } = istNow();
  if (status !== "ALL" && !STATUSES.includes(status as (typeof STATUSES)[number])) {
    return NextResponse.json({ error: "Unknown status filter." }, { status: 400 });
  }
  const settings = await getSettings();
  const members = await prisma.member.findMany({
    where: {
      role: "MEMBER",
      ...(status !== "ALL" ? { status: status as (typeof STATUSES)[number] } : {}),
    },
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      membershipCode: true,
      fullName: true,
      mobile: true,
      address: true,
      status: true,
      payments: { select: { amount: true } },
      dues: { select: { month: true, year: true, amount: true, status: true } },
    },
  });
  const rows = members.map((m) => {
    const totalPaid = m.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const pendingDues = m.dues.filter((d) => d.status === "UNPAID").reduce((sum, d) => sum + Number(d.amount), 0);
    const thisMonth = m.dues.find((d) => d.month === month && d.year === year);
    const onMonthlyCycle = m.status === "ACTIVE" || m.status === "APPROVED_UNPAID";
    const monthPaid = onMonthlyCycle ? thisMonth?.status === "PAID" : null;
    return {
      id: m.id,
      membershipCode: m.membershipCode,
      fullName: m.fullName,
      mobile: m.mobile,
      address: m.address,
      status: m.status,
      totalPaid,
      totalPending: pendingDues + (m.status === "APPROVED_UNPAID" ? Number(settings.enrollmentFee) : 0),
      monthPaid,
    };
  });
  const filtered = rows.filter((row) => {
    if (monthStatus === "PAID") return row.monthPaid === true;
    if (monthStatus === "UNPAID") return row.monthPaid === false;
    return true;
  });
  return NextResponse.json({ month, year, members: filtered });
}
