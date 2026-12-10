import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { getSettings, prisma } from "@/lib/db";

function fee(value: unknown) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0 || n > 100000) return null;
  return Math.round(n * 100) / 100;
}

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const settings = await getSettings();
  return NextResponse.json({ enrollmentFee: settings.enrollmentFee, monthlyFee: settings.monthlyFee });
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const enrollmentFee = fee(body?.enrollmentFee);
  const monthlyFee = fee(body?.monthlyFee);
  if (enrollmentFee == null || monthlyFee == null) {
    return NextResponse.json({ error: "Enter fees greater than zero." }, { status: 400 });
  }
  const settings = await prisma.systemSetting.update({
    where: { id: 1 },
    data: { enrollmentFee, monthlyFee },
  });
  return NextResponse.json({ enrollmentFee: settings.enrollmentFee, monthlyFee: settings.monthlyFee });
}
