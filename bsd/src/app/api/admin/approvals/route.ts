import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const applications = await prisma.member.findMany({
    where: { status: "PENDING_APPROVAL", role: "MEMBER" },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      applicationNo: true,
      fullName: true,
      guardianName: true,
      mobile: true,
      email: true,
      address: true,
      dob: true,
      bloodGroup: true,
      photoUrl: true,
      createdAt: true,
    },
  });
  return NextResponse.json({ applications });
}
