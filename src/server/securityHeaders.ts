/** The headers that stop a page from running foreign code or being shown inside another site. */

const FIXED = {
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

/** Only scripts that carry this page's `nonce`, and what they load, may run. */
export function contentPolicy(nonce: string, isDeveloping: boolean): string {
  return [
    "default-src 'self'",
    // React needs `eval` for its messages while developing.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDeveloping ? " 'unsafe-eval'" : ""}`,
    // React writes the widths of bars and charts as style attributes, which cannot have a nonce.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function securityHeaders(policy: string): Record<string, string> {
  return { ...FIXED, "Content-Security-Policy": policy };
}
