# Threat model
Stolen sessions, cross-tenant reads, accidental logging, replayed payments, malicious files and offline caches require short sessions, scoped queries, metadata-only logs, unique request keys, private downloads and network-only API access. Synthetic records only until review.

## Controls and remaining risks

Only an administrator can provision a doctor. Passwords use scrypt with a random salt. The browser receives a random HttpOnly, SameSite Strict cookie with Secure enabled in production. The server stores a token hash, enforces 20 minutes idle and eight hours absolute lifetime, and revokes sessions on password changes. TOTP is opt-in. Login throttling is process-local. Helmet and same-origin JSON requests with a custom header restrict cross-site writes. No public registration or analytics are included.

Database access uses parameterized statements and clinic-scoped application checks. Keep database and backups private. Require encryption at rest, managed keys and verified TLS. TOTP seeds and records currently depend on database encryption. Enforce MFA, isolate secrets, add database row policies with a restricted runtime role, review access logs and deploy distributed throttling before wider use. Do not expose database tables through public data APIs. File signatures and size are checked. A valid header cannot rule out malicious content. Integrate malware scanning and quarantine before patient files are accepted.

Session-authenticated file responses and clinic APIs are marked no-store. The offline service worker only caches a static offline notice. Device downloads, browser history, shared printers and screenshots are outside that boundary. Protect endpoints with managed devices and local disk encryption. Avoid logging payloads, query strings, tokens and file names. Disable access and preserve audit evidence after a suspected incident. Have the owner and legal adviser determine response and notification obligations.

## Sri Lanka review

The [Data Protection Authority's legislative background](https://dpa.gov.lk/Background) identifies the Personal Data Protection Act No. 9 of 2022 and Amendment Act No. 22 of 2025. Commencement depends on Gazette orders. Obtain current local legal advice on applicable provisions, lawful processing of health information, transparency, consent records, access and correction rights, retention, secure disposal, cross-border hosting, breach response, vendor agreements and any impact assessment or officer obligations. Free-text consent and policy settings require operational procedures. There is no certification or claim of compliance.
