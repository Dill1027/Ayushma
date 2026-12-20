# Release review · local evaluation build

The repository contains a runnable application with persistent PostgreSQL records. The local environment uses fictional data. **Production approval is pending.**

## Delivered

- React and Express TypeScript application, responsive navigation, PWA manifest, icons and safe offline notice.
- Doctor provisioning, password recovery via administrator, TOTP setup, session revocation, audit history and scoped data access.
- Patient profiles, assessments, visits, amendments, treatment catalogue, procedures, multi-item prescriptions and private attachments.
- Invoice drafts and finalization, discounts, payments, change, credits, refunds, cancellations, PDF exports and device sharing when supported.
- Agenda and calendar, suppliers, stock batches, movements, expiry allocation, alerts, expenses, corrections, dashboard and report exports.
- Migrations, sample records, automated tests, container and CI configuration, encrypted backup helper, restore procedure and owner guides.

## Remaining differences and release blockers

1. The project uses pg with JSONB aggregates, locally managed credentials and PostgreSQL file bytes. Prisma normalization, Supabase Auth, signed object storage and email reset links are absent. Confirm or change that architecture before deployment. Database RLS covers records, files and revisions under a non-owner runtime role. Authentication and audit tables rely on backend checks and database grants.
2. The workspace loads a full clinic snapshot and polls every 30 seconds. Split large datasets into server-side queries before scaling. Report and dashboard computations are client-side. Filtering, charts and Excel formatting cover only part of the requested matrix. The server ledger uses decimal arithmetic while some display and summary operations use JavaScript numbers. Independently review financial rounding, corrections, historical reporting and category attribution.
3. Some requested refinements remain, including profile photos, custom logo/signature images, configurable units and conversions, more assessment controls, searchable relation pickers, detailed revision browsing, consent and retention enforcement, a complete data export and backup status UI. Use one base unit per medicine. Direct PDF generation needs long-text and Sinhala typography review. The print route provides a browser-rendered alternative.
4. No physical mobile device, PWA installation, thermal printer or cloud deployment has been validated. Malware scanning, managed key storage, mandatory MFA, distributed throttling, monitoring and independent security testing remain operational gates. See SECURITY.md and TESTING.md.
5. Docker is unavailable locally. Hosting, storage, automated offsite schedules, retention and monitoring need authorized infrastructure and secrets. The workflow builds verified artifacts. It does not deploy them. No cloud resources or public endpoints were created.

## Owner decisions

Approve doctor identity, branding, sample charges, clinical options, receipt templates, inventory conventions and financial definitions. Confirm hosting jurisdiction, vendors, recovery objectives, key custody, privacy notices, consent, retention and sharing policy with qualified advisers. Require documented doctor acceptance, security approval, a tested staging rollback and explicit release authorization before any real patient entry.
