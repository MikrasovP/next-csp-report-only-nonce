# Nonce missing when an enforced CSP sits beside a report-only nonce policy

Next.js reads the script nonce from `Content-Security-Policy`, and falls back to `Content-Security-Policy-Report-Only` only when the enforced header is absent. A common rollout looks like this:

- keep an existing enforced policy without a nonce;
- add a nonce-based policy as report-only, to collect reports before enforcing it.

With that setup, the enforced header hides the report-only nonce, and none of the framework's `<script>` tags get a `nonce` attribute.

`proxy.ts` follows the CSP guide: it puts the nonce policy on the request as `Content-Security-Policy-Report-Only`, and sets both policies on the response.

## Steps

```bash
npm install
npm run build
npm start                                   # port 3000, with the enforced policy
WITHOUT_ENFORCED_POLICY=1 npx next start -p 3001   # control, report-only policy alone
```

```bash
curl -s localhost:3000 | grep -o '<script[^>]*>' | grep -c nonce=   # 0
curl -s localhost:3001 | grep -o '<script[^>]*>' | grep -c nonce=   # every script tag
```

## Expected

Every script tag carries the report-only policy's nonce in both runs. The enforced policy has no nonce, so the report-only one is the only nonce source.

## Actual

With the enforced header present, no script tag has a nonce. The browser reports a violation of the report-only policy for every inline script.

## Cause

`getScriptNonceFromHeaders` reads `content-security-policy || content-security-policy-report-only`. The proxy's response headers are copied onto the request after its request-header overrides, so the request ends up with the enforced policy (no nonce) as `content-security-policy`, and the report-only header is never read. Taking the nonce from whichever of the two headers has one fixes it.

Reproduced on `next@16.4.6` and `next@16.5.0-canary.75`.
