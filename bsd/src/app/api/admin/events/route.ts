import { NextResponse } from "next/server";
import { requireAdmin, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseEventBody } from "@/lib/event-input";

export async function GET() {
  if (!(await requireAdmin())) return unauthorized();
  const events = await prisma.event.findMany({ orderBy: { eventDate: "desc" } });
  return NextResponse.json({ events });
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return unauthorized();
  const body = await req.json().catch(() => null);
  const parsed = parseEventBody(body ?? {});
  if ("error" in parsed) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const event = await prisma.event.create({ data: parsed.data });
  return NextResponse.json({ event });
}
