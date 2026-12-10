import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { signSession } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const identifier = String(body?.identifier ?? "").trim();
  const password = String(body?.password ?? "");
  if (!identifier || !password) return NextResponse.json({ error: "Enter your Membership ID or mobile and password." }, { status: 400 });

  const digits = identifier.replace(/\D/g, "");
  const member = await prisma.member.findFirst({
    where: {
      OR: [
        ...(digits.length >= 10 ? [{ mobile: digits.slice(-10) }] : []),
        { membershipCode: identifier.toUpperCase() },
      ],
    },
  });
  const ok = !!member && (await bcrypt.compare(password, member.passwordHash));
  if (!ok || !member) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  if (member.status === "REJECTED") {
    return NextResponse.json({ error: "This application was not approved. Please contact the Dhakuakhana office." }, { status: 403 });
  }

  const res = NextResponse.json({ role: member.role });
  res.cookies.set("bsd_session", await signSession({ sub: member.id, role: member.role }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
