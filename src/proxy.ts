import { type NextRequest, NextResponse } from "next/server";
import { contentPolicy, securityHeaders } from "@/server/securityHeaders";

/** Gives every page a new nonce and the security headers. Next.js puts the nonce on its scripts. */
export function proxy(request: NextRequest): NextResponse {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy = contentPolicy(nonce, process.env.NODE_ENV === "development");
  const headers = new Headers(request.headers);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers } });
  for (const [name, value] of Object.entries(securityHeaders(policy))) {
    response.headers.set(name, value);
  }
  return response;
}

export const config = { matcher: "/((?!api|_next/static|_next/image|favicon.ico).*)" };
