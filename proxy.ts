import { NextResponse, type NextRequest } from "next/server";

/** Optimistic redirect only. Real authorisation happens in requireUser() on every page and action. */
export function proxy(req: NextRequest) {
  if (!req.cookies.has("duet_session")) return NextResponse.redirect(new URL("/login", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!login|api/cron|_next|sw\\.js|manifest\\.webmanifest|icon|apple-icon|favicon\\.ico).*)"] };
