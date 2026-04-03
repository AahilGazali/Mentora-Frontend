import { NextRequest, NextResponse } from "next/server";
import { MENTORA_ROLE_COOKIE } from "./lib/authConstants";

/** Supabase JWT uses top-level `role: "authenticated"` — app role lives in `user_metadata.role`. */
const decodeAppRoleFromJwt = (token: string): "mentor" | "student" | null => {
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const payload = parts[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = atob(padded);
    const parsed = JSON.parse(json) as { user_metadata?: { role?: string } };
    const r = parsed?.user_metadata?.role;
    if (r === "mentor" || r === "student") return r;
    return null;
  } catch {
    return null;
  }
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const protectedPrefix =
    pathname.startsWith("/mentor") || pathname.startsWith("/student") || pathname.startsWith("/session");

  if (!protectedPrefix) return NextResponse.next();

  const token = req.cookies.get("token")?.value;
  if (!token) {
    const url = new URL("/login", req.url);
    return NextResponse.redirect(url);
  }

  const cookieRole = req.cookies.get(MENTORA_ROLE_COOKIE)?.value;
  const jwtRole = decodeAppRoleFromJwt(token);
  const role =
    cookieRole === "mentor" || cookieRole === "student" ? cookieRole : jwtRole;

  if (role === "student" && pathname.startsWith("/mentor")) {
    const url = new URL("/student/dashboard", req.url);
    return NextResponse.redirect(url);
  }

  if (role === "mentor" && pathname.startsWith("/student")) {
    const url = new URL("/mentor/dashboard", req.url);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/mentor/:path*", "/student/:path*", "/session/:path*"]
};

