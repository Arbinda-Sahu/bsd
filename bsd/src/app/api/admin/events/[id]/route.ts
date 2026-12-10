import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseEventBody } from "@/lib/event-input";

type Ctx = { params: { id: string } };

export async function PATCH(req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const parsed = parseEventBody(body ?? {});
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  try {
    const event = await prisma.event.update({ where: { id: params.id }, data: parsed.data });
    return NextResponse.json({ event });
  } catch {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await requireAdmin())) return unauthorized();
  try {
    await prisma.event.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
}
