# Verification checklist
- [ ] Foundation and authentication
- [ ] Patients and visits
- [ ] Clinical workflows
- [ ] Billing
- [ ] Scheduling
- [ ] Inventory
- [ ] Expenses and reporting
- [ ] Settings and PWA
- [ ] Full acceptance matrix in REQUIREMENTS.md
- [ ] Staging, recovery and production signoff

## Backend checkpoints
- [x] Phase 1 migration, CLI provisioning, authenticated API smoke test
- [x] Phase 2 registration, visit draft and invalid attachment rejection
- [x] Phase 3 final visit lock and amendment
- [x] Phase 4 invoice, partial payment, cash change, replay and refund
- [x] Phase 5 scheduling and overlap rejection
- [x] Phase 6 concurrent deductions and replay
All checked paths ran against local PostgreSQL. Full phase signoff remains open.
- [x] Phase 7 expense corrections and financial reconciliation fixtures, report PDF and Excel smoke tests
- [x] Phase 8 MFA, session revocation, responsive dashboard and billing checks
- [x] Phase 9 isolated migrations, restricted database role, browser workflow and encrypted recovery drill
- [x] Phase 10 compiled frontend and server, local smoke test, operating guides and deployment templates

## Open items
- [ ] Obtain agreement on SQL aggregate schema versus full Prisma normalization, local identity versus managed auth, and private database files versus cloud object storage
- [ ] Finish and validate all remaining requirements listed in COMPLETION.md
- [ ] Verify containers and CI on target infrastructure, configure real backup operations and monitor recovery
- [ ] Complete privacy, penetration, accessibility and doctor acceptance reviews
- [ ] Obtain owner approval before staging with sensitive data or going live
