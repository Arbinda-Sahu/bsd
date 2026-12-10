import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { cloudinaryUrl, nextPaddedCode } from "@/lib/ids";
import { istNow } from "@/lib/india";

const BLOOD = new Set(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);

export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const fullName = String(b.fullName ?? "").trim();
  const guardianName = String(b.guardianName ?? "").trim();
  const address = String(b.address ?? "").trim();
  const bloodGroup = String(b.bloodGroup ?? "").trim();
  const mobile = String(b.mobile ?? "").replace(/\D/g, "").slice(-10);
  const email = String(b.email ?? "").trim();
  const password = String(b.password ?? "");
  const photoUrl = cloudinaryUrl(b.photoUrl);
  const dob = new Date(b.dob);

  if (fullName.length < 2 || fullName.length > 80) return NextResponse.json({ error: "Enter the full name." }, { status: 400 });
  if (guardianName.length < 2 || guardianName.length > 80) return NextResponse.json({ error: "Enter the father's or spouse's name." }, { status: 400 });
  if (!/^[6-9]\d{9}$/.test(mobile)) return NextResponse.json({ error: "Enter a valid 10-digit Indian mobile number." }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email or leave it blank." }, { status: 400 });
  if (address.length < 5 || address.length > 300) return NextResponse.json({ error: "Enter the full address in Dhakuakhana." }, { status: 400 });
  if (!BLOOD.has(bloodGroup)) return NextResponse.json({ error: "Select a blood group." }, { status: 400 });
  if (Number.isNaN(dob.getTime()) || dob > new Date() || dob < new Date("1920-01-01")) {
    return NextResponse.json({ error: "Enter a valid date of birth." }, { status: 400 });
  }
  if (password.length < 6 || password.length > 100) return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  if (!photoUrl) return NextResponse.json({ error: "Upload a passport photo and submit again." }, { status: 400 });

  const year = istNow().year;
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const applicationNo = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${910000 + year})`;
      const existing = await tx.member.findMany({
        where: { applicationNo: { startsWith: `APP-${year}-` } },
        select: { applicationNo: true },
      });
      const applicationNo = nextPaddedCode(existing.map((row) => row.applicationNo), `APP-${year}-`);
      await tx.member.create({
        data: {
          applicationNo,
          mobile,
          fullName,
          guardianName,
          email: email || null,
          address,
          bloodGroup,
          dob,
          photoUrl,
          passwordHash,
        },
      });
      return applicationNo;
    });
    return NextResponse.json({ applicationNo });
  } catch (e: unknown) {
    if (typeof e === "object" && e && "code" in e && (e as { code?: string }).code === "P2002") {
      return NextResponse.json({ error: "This mobile number is already registered." }, { status: 409 });
    }
    throw e;
  }
}
