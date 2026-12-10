import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
const key = () => new TextEncoder().encode(process.env.JWT_SECRET!);
export type Session = { sub: string; role: "ADMIN" | "MEMBER" };
export const signSession = (s: Session) =>
  new SignJWT({ role: s.role }).setSubject(s.sub).setIssuedAt().setExpirationTime("7d").setProtectedHeader({ alg: "HS256" }).sign(key());
export async function getSession(): Promise<Session | null> {
  const t = cookies().get("bsd_session")?.value;
  if (!t) return null;
  try { const { payload } = await jwtVerify(t, key()); return { sub: payload.sub!, role: payload.role as Session["role"] }; }
  catch { return null; }
}
export async function requireAdmin() {
  const s = await getSession();
  return s?.role === "ADMIN" ? s : null;
}
export const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
