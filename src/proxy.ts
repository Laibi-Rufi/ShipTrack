import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "./lib/auth";

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("shiptrack_session")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const session = await verifySession(token);

  if (!session) {
    const response = NextResponse.redirect(new URL("/login", request.url));

    response.cookies.delete("shiptrack_session");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/releases/:path*",
    "/incidents/:path*",
  ],
};
