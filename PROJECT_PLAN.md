# Ayushma implementation plan
1. Bootstrap a same-origin React SPA and Express TypeScript service. Migrate isolated PostgreSQL and provision one doctor by CLI. Verify login and tenant boundaries.
2. Implement shared field validation, patient numbering, profiles, linked visits, structured assessment and private documents. Exercise draft updates.
3. Add catalogue snapshots, prescriptions and amendments. Test immutability.
4. Calculate invoices and cash ledger in decimal arithmetic inside serialized clinic writes. Check refunds and excess tender.
5. Build appointment agenda and conflicts using Colombo time.
6. Allocate eligible batches in expiry order. Race two deductions and replay requests.
7. Derive financial and clinical reports from ledger records. Reconcile totals and verify exports.
8. Configure clinic preferences, offline shell and session controls. Use Inter, purple #7950B5, white panels, compact sidebar, mobile tabs and labeled dialogs.
9. Run automated browser, database and security checks with fictional records.
10. Build release artifacts, document recovery and gate deployment on external review.

Browser → same-origin Express → PostgreSQL (private records and binary documents). Use explicit SQL via pg for transactional locking and constraints, shared declarative schemas for form and API field definitions. Use local identity for development. Keep cloud rollout separate.
