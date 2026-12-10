import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { nextPaddedCode } from "@/lib/ids";
import { istNow } from "@/lib/india";

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const memberId = String(body?.memberId ?? "");
  const action = body?.action === "REJECT" ? "REJECT" : body?.action === "APPROVE" ? "APPROVE" : "";
  if (!memberId || !action) return NextResponse.json({ error: "Missing application." }, { status: 400 });

  if (action === "REJECT") {
    const reason = String(body?.reason ?? "").trim().slice(0, 300);
    const updated = await prisma.member.updateMany({
      where: { id: memberId, status: "PENDING_APPROVAL", role: "MEMBER" },
      data: { status: "REJECTED", rejectionReason: reason || null },
    });
    if (!updated.count) return NextResponse.json({ error: "Application is not pending." }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  const year = istNow().year;
  try {
    const member = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${920000 + year})`;
      const current = await tx.member.findUnique({ where: { id: memberId } });
      if (!current || current.status !== "PENDING_APPROVAL" || current.role !== "MEMBER") {
        throw Object.assign(new Error("Application is not pending."), { status: 400 });
      }
      const codes = await tx.member.findMany({
        where: { membershipCode: { startsWith: `BSD-${year}-` } },
        select: { membershipCode: true },
      });
      const membershipCode = nextPaddedCode(
        codes.map((row) => row.membershipCode).filter((code): code is string => !!code),
        `BSD-${year}-`,
      );
      return tx.member.update({
        where: { id: memberId },
        data: { membershipCode, status: "APPROVED_UNPAID", approvedAt: new Date() },
      });
    });
    const base = process.env.NEXT_PUBLIC_APP_URL || "";
    const text = `Namaste ${member.fullName}, your Bhojpuri Samaaj Dhakuakhana application is approved. Membership ID: ${member.membershipCode}. Pay the enrollment fee here: ${base}/quick-pay?q=${member.membershipCode}`;
    return NextResponse.json({
      membershipCode: member.membershipCode,
      whatsappUrl: `https://wa.me/91${member.mobile}?text=${encodeURIComponent(text)}`,
    });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Could not approve.";
    const status = typeof e === "object" && e && "status" in e ? Number((e as { status: number }).status) : 400;
    return NextResponse.json({ error: message }, { status: status || 400 });
  }
}
