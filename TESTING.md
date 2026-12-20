# Local test report · 20 December 2026

Node 20.20.2, PostgreSQL 14.24, local Chrome on macOS. All data was synthetic.

| Check | Result |
|---|---|
| Prettier formatting, strict TypeScript, Vite and esbuild | Passed locally |
| npm audit | Zero reported vulnerabilities at check time |
| Node test runner with RUN_DB=1 | 4 passed, 0 failed, 0 skipped |
| Playwright | 2 workflows passed |
| Restricted role | Saw zero unscoped records. All four Node tests and Chrome workflow passed with that role serving requests |
| Encrypted recovery | 139 record payloads and two file bodies matched source checksums, no sessions restored. Altered archive rejected |
| Docker, GitHub-hosted CI, live staging and production | Not run |

The Node suites cover decimal rounding, invalid discounts and quantities, draft updates, final locks, amendments, prescriptions without stock consumption, procedures, expense corrections, competing withdrawals, earliest expiry, duplicate keys, partial payments, change, refund, credit, appointment overlap, unauthorized sessions, tenant references, invalid file headers, binary downloads, TOTP, password changes and financial reconciliation. The race test checks one successful withdrawal and verifies resulting stock. A second recovery drill after migration 003 matched all 100 record payloads and one file in the isolated test database, restored three row policies and excluded its live session. The final demo login returned 12 fictional patients and 12 invoices.

Chrome signs in, creates a patient, saves a visit with an assessment, finalizes an invoice, downloads an invoice PDF, records a payment, creates a medicine, downloads an Excel report and prints a report to PDF. The layout suite visited login, all ten sections, their tabs, available creation forms, sample record dialogs and each report option at widths of 320, 375, 390, 768, 1024, 1440 and 1920 pixels. It checked container overflow, mobile navigation, sidebar collapse, calendar date transfer and invalid report ranges. These are Chrome viewport checks, not physical device tests. Download tests establish file creation, not full document fidelity.

## Reproduce

Use a disposable PostgreSQL database. Browser tests mutate records. For local Chrome run the commands below from the project root. Export the appropriate PGHOST, PGUSER and PGPORT for your installation first. The prepared workspace can load its socket location using `set -a; . ./.env; set +a` in a trusted shell.

```sh
npm ci
npm run lint
npm run build
npm audit
export PGDATABASE=ayushma_test_$(date +%s)
createdb "$PGDATABASE"
./ops/verify.sh
```

The verification helper migrates twice to check repeatability, provisions an isolated doctor, starts the compiled app on port 4179, runs tests and stops that app. Plain npm test skips database-dependent suites. The workflow in .github uses Playwright Chromium. Screenshots and sample PDFs under test-results are excluded from Git.

## Manual acceptance still required

Check a real phone and tablet with synthetic data, PWA installation, offline navigation and update prompts, keyboard-only access, screen readers, long histories, slow connections, concurrent tabs, supported printers, file sharing, Sinhala shaping and page breaks. Reconcile selected invoices and stock against independent calculations. Exercise disaster recovery with the operational key store and agreed maximum outage. Arrange independent security and privacy reviews before real use.

## Optional cloud configuration checks

The private schema was migrated twice on isolated local PostgreSQL and tested with a restricted service login. Five Node tests passed, including the cloud configuration test. The disabled Drive flag left a local test directory empty. The enabled path was simulated using a separate local directory outside Drive. Restoring that encrypted file matched all 74 synthetic record payloads by checksum. No remote connection, Drive sync or cloud recovery was tested.

## Google Sheets reporting check

The latest clean test run passed eight Node tests and two Chrome workflows. A local, restricted-role preview produced eight income rows, one expense row and three stock rows for the demo clinic. An isolated ledger test checked refunds, expense corrections, purchases, expiry, low stock and exclusion of synthetic private details. Simulated Sheets calls checked literal text, stale rows, managed tab ownership and readback mismatch handling. Remote Google authorization and scheduled delivery have not run.
