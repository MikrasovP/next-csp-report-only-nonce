import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  // The nonce-based policy being rolled out, report-only while its reports are collected.
  const noncePolicy = `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'; object-src 'none'; base-uri 'none'`;
  // The policy already enforced today, kept until the nonce policy is enforced.
  const currentPolicy = `script-src 'self' 'unsafe-inline'; object-src 'none'`;

  // As in the CSP guide, the nonce policy goes on the request so Next.js can read the nonce.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("Content-Security-Policy-Report-Only", noncePolicy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (process.env.WITHOUT_ENFORCED_POLICY !== "1") {
    response.headers.set("Content-Security-Policy", currentPolicy);
  }
  response.headers.set("Content-Security-Policy-Report-Only", noncePolicy);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
