import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { getSettings, prisma } from "@/lib/db";

export async function GET(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ error: "Enter at least 2 characters." }, { status: 400 });
  const digits = q.replace(/\D/g, "");
  const members = await prisma.member.findMany({
    where: {
      role: "MEMBER",
      OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { membershipCode: { equals: q.toUpperCase(), mode: "insensitive" } },
        { applicationNo: { equals: q.toUpperCase(), mode: "insensitive" } },
        ...(digits.length >= 4 ? [{ mobile: { contains: digits } }] : []),
      ],
    },
    take: 10,
    orderBy: { fullName: "asc" },
    select: {
      id: true,
      fullName: true,
      membershipCode: true,
      applicationNo: true,
      mobile: true,
      address: true,
      status: true,
      dues: {
        where: { status: "UNPAID" },
        orderBy: [{ year: "asc" }, { month: "asc" }],
        select: { id: true, month: true, year: true, amount: true },
      },
    },
  });
  if (!members.length) return NextResponse.json({ error: "No member found." }, { status: 404 });
  const settings = await getSettings();
  return NextResponse.json({
    members: members.map((m) => ({ ...m, enrollmentFee: settings.enrollmentFee })),
  });
}
