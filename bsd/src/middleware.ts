import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isApi = pathname.startsWith("/api/");
  const cronSecret = process.env.CRON_SECRET;
  if (
    pathname === "/api/admin/generate-dues" &&
    cronSecret &&
    req.headers.get("authorization") === `Bearer ${cronSecret}`
  ) {
    return NextResponse.next();
  }

  const token = req.cookies.get("bsd_session")?.value;
  const deny = () =>
    isApi
      ? NextResponse.json({ error: "Unauthorized" }, { status: 401 })
      : NextResponse.redirect(new URL("/login", req.url));

  if (!token) return deny();
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET!));
    const role = payload.role;
    const adminArea = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
    const memberArea = pathname.startsWith("/member") || pathname.startsWith("/api/member");
    if (adminArea && role !== "ADMIN") {
      return isApi
        ? NextResponse.json({ error: "Forbidden" }, { status: 403 })
        : NextResponse.redirect(new URL("/member", req.url));
    }
    if (memberArea && role === "ADMIN") {
      return isApi
        ? NextResponse.json({ error: "Use the admin portal." }, { status: 403 })
        : NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  } catch {
    return deny();
  }
}

export const config = {
  matcher: ["/member", "/member/:path*", "/admin", "/admin/:path*", "/api/member/:path*", "/api/admin/:path*"],
};
