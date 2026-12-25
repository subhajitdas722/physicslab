# PhysicsLab security baseline

## Implemented

- Direct-UPI payment details are generated from a fixed server allowlist.
- Browser-provided prices and product codes are ignored.
- Payment activation requires an administrator to verify the credit in the bank statement.
- UTR values are normalized, format-checked and globally unique.
- Payment requests and UTR submissions are rate-limited.
- Database row locks make UTR submission atomic.
- Payment state transitions are constrained; only a submitted request can be approved.
- Rejecting an activated request revokes its linked pass.
- Payment security events are stored in an administrator-only audit table.
- Students cannot write payment status or passes through public RLS policies.
- Edge Functions validate JWTs, methods, payload sizes, provider/model allowlists and browser origins.
- Edge responses use no-store, no-referrer and nosniff headers.
- AI use is server-counted and rate-limited, including enrolled accounts.
- CSP, HSTS, clickjacking protection, MIME protection and Permissions Policy are supplied in `_headers`.
- A CSP meta policy protects the homepage when host-level CSP is unavailable.
- Supabase, DOMPurify, Marked and QR generation dependencies used by the critical page are pinned and hosted locally.
- Razorpay code, secrets and webhook are absent from the active implementation.
- Service worker cache version: `physicslab-v350`.

## Fail-closed production requirement

`ALLOWED_SITE_ORIGINS` has deliberately not been configured because there is no live domain yet. Both payment and AI browser requests are rejected until it is set to the exact HTTPS production origin. Never configure it as `*`.

## Owner controls that cannot be enabled from source code

Before launch, the owner must:

1. Enable MFA on Supabase, hosting, source control, domain registrar and business email.
2. Use a dedicated password manager and unique passwords.
3. Keep the Supabase service-role key only in Edge Function secrets.
4. Configure `ALLOWED_SITE_ORIGINS` with the final HTTPS domain.
5. Confirm the hosting provider applies `_headers`, or reproduce those headers in its configuration.
6. Verify every UPI credit in the actual bank statement before approval.
7. Prefer a merchant VPA that does not expose a phone number.
8. Back up and periodically review `upi_payment_requests`, `upi_payment_audit` and active passes.

## Residual limitations

No website can be made impossible to hack. The legacy homepage contains substantial inline JavaScript, so its CSP currently permits inline scripts. Removing that allowance requires a staged extraction of all inline scripts into audited local files. The direct-UPI flow remains protected by server authorization and manual bank verification even if browser content is manipulated; manipulated amounts or recipients must never be approved.
