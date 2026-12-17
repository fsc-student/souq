import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// A quick first check (video 162): no session cookie on a protected page -> redirect to log in.
// It only looks at the cookie. Every page and Server Action still checks the real session on the server.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/me/:path*",
    "/listings/new",
    "/listings/:id/edit",
    "/messages/:path*",
    "/notifications",
    "/payments/:path*",
  ],
};
