import { NextResponse } from "next/server";
import { prisma, getSettings } from "@/lib/db";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { istNow } from "@/lib/india";

async function generate(req: Request, allowAdmin: boolean) {
  const cronSecret = process.env.CRON_SECRET;
  const cron = !!cronSecret && req.headers.get("authorization") === `Bearer ${cronSecret}`;
  if (!cron && !(allowAdmin && (await requireAdmin()))) return unauthorized();
  const { month, year } = istNow();
  const [{ monthlyFee }, active] = await Promise.all([
    getSettings(),
    prisma.member.findMany({ where: { status: "ACTIVE", role: "MEMBER" }, select: { id: true } }),
  ]);
  const created = await prisma.monthlyDue.createMany({
    data: active.map((m) => ({ memberId: m.id, month, year, amount: monthlyFee })),
    skipDuplicates: true,
  });
  return NextResponse.json({ created: created.count, month, year });
}

export function POST(req: Request) {
  return generate(req, true);
}

/** Vercel Cron calls this path with GET and Authorization: Bearer CRON_SECRET. */
export function GET(req: Request) {
  return generate(req, false);
}
