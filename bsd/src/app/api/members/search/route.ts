import { NextResponse } from "next/server";
import { prisma, getSettings } from "@/lib/db";

export async function GET(req: Request) {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 6) return NextResponse.json({ error: "Enter a Membership ID or mobile number." }, { status: 400 });
  const digits = q.replace(/\D/g, "").slice(-10);
  const member = await prisma.member.findFirst({
    where: {
      role: "MEMBER",
      OR: [
        ...(digits.length === 10 ? [{ mobile: digits }] : []),
        { membershipCode: q.toUpperCase() },
        { applicationNo: q.toUpperCase() },
      ],
    },
    select: {
      membershipCode: true,
      applicationNo: true,
      fullName: true,
      status: true,
      rejectionReason: true,
      dues: {
        where: { status: "UNPAID" },
        orderBy: [{ year: "asc" }, { month: "asc" }],
        select: { id: true, month: true, year: true, amount: true },
      },
    },
  });
  if (!member) return NextResponse.json({ error: "No member found." }, { status: 404 });
  const settings = await getSettings();
  const name = member.fullName
    .split(" ")
    .filter(Boolean)
    .map((word, i) => (i === 0 ? word : word[0] + "***"))
    .join(" ");
  return NextResponse.json({
    membershipCode: member.membershipCode,
    applicationNo: member.applicationNo,
    name,
    status: member.status,
    rejectionReason: member.status === "REJECTED" ? member.rejectionReason : null,
    enrollmentFee: settings.enrollmentFee,
    dues: member.status === "ACTIVE" ? member.dues : [],
  });
}
