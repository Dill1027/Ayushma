# API
/api/v1 sessions, authenticated workspace reads and resource writes. Require JSON and custom header on mutations. Reject stale versions and cross-clinic references.

## HTTP contract

Base path is `/api/v1`. All writes require Content-Type application/json and X-Clinic 1. Browsers must use the same origin and retain the session cookie. Use a fresh UUID in Idempotency-Key for each record mutation. A retry with the same key returns the original record ID. Never recycle a key for another payload.

| Method | Path | Purpose |
|---|---|---|
| POST | /login | email, password and optional code |
| POST | /logout | Revoke current cookie |
| POST | /security | password and action setup, confirm, password or revoke. Include code for MFA and newPassword for rotation |
| GET | /workspace | Clinic records grouped by kind, email, MFA state and 100 recent audit events |
| GET | /{kind}?page=1&limit=25 | Latest records, maximum 100 per page |
| POST | /{kind} | Create a record, returning id |
| PATCH | /{kind}/{id} | Supply the complete editable record with current version |
| GET | /documents/{id} | Authenticated attachment download |
| GET | /health outside the base path | Database connectivity |

Resource names are case sensitive. See [OpenAPI](openapi.json) and [field definitions](shared.ts). An asterisk denotes required, @ is a calendar date, # a number, $ an amount and ~ multiline text. Include status on resources which have one. Use YYYY-MM-DD dates and 24-hour HH:mm times in Asia/Colombo. Documents accept a raw Base64 file value up to 5 MiB decoded. The request limit is 8 MiB.

A patient can be created with `{"name":"Example Patient","status":"Active"}`. Use the returned UUID in a visit such as `{"patient":"<uuid>","complaint":"Synthetic example","status":"Draft"}`. PATCH with version 1 and status Final to lock. Payments accept invoice, amount, method and optional reference. Record refunds and credits as separate creations with a reason. A cancellation requires all payments refunded first. Corrections carry a replacement expense amount.

Success returns HTTP 200. A missing or expired session returns 401, a missing write header 403, a missing private document 404, excessive uploads 413, field or version failures 422 and throttling 429. Error messages can be plain text or an error object. X-Request-ID correlates errors without recording request bodies. Search, dashboards and reports run in the authorized client using workspace data.
