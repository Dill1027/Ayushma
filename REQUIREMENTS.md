# AYUSHMA AYURVEDA MEDICAL CENTER
## Complete Full-Stack Application Development Master Prompt

### 1. Role and objective

Act as a senior full-stack software engineer, software architect, UI/UX designer, database engineer, cybersecurity engineer, QA engineer, and DevOps engineer.

Build a complete, secure, scalable, production-ready clinic management application named **Ayushma Ayurveda Medical Center**.

This application is specifically designed for a private Ayurveda medical practice in Sri Lanka.

Develop the entire application from initial project setup to final production deployment.

Do not create only a frontend demonstration, static website, or incomplete prototype. Build a fully functional application with a real backend, persistent database, secure authentication, business logic, validation, testing, documentation, and deployment configuration.

### 2. Confirmed project requirements

- Application name: Ayushma Ayurveda Medical Center
- Application type: Ayurveda Clinic Management System
- Platform: Responsive Web Application and Progressive Web App (PWA)
- Supported devices: Android, iPhone, tablets, laptops, and desktops
- Users: Single doctor account
- Connectivity: Online cloud-based system
- Billing: Simple and detailed billing
- Currency: Sri Lankan Rupees (LKR)
- Time zone: Asia/Colombo
- Primary language: English
- Future language support: Sinhala
- Theme: Premium purple and white
- Database: PostgreSQL
- Authentication: Secure password-protected authentication
- Storage: Private cloud storage
- Backups: Automated encrypted backups

Do not implement public user registration or patient login in Version 1.0.

Design the architecture so additional authorized users and multiple clinics can be supported in future versions without compromising existing patient data.

### 3. Development instructions

Before writing code:

1. Inspect the existing project directory and development environment.
2. Identify installed dependencies and available tools.
3. Create a detailed implementation plan.
4. Create a development task checklist.
5. Design the database schema and relationships.
6. Define the API architecture.
7. Establish the UI design system.
8. Identify security and privacy risks.
9. Begin implementation in logical development phases.

Create and maintain the following files:

- README.md
- PROJECT_PLAN.md
- REQUIREMENTS.md
- TASKS.md
- DATABASE_SCHEMA.md
- API_DOCUMENTATION.md
- SECURITY.md
- TESTING.md
- DEPLOYMENT.md
- USER_GUIDE.md
- CHANGELOG.md
- .env.example

Update TASKS.md after completing each development phase.

Do not mark a feature as completed unless it has been implemented and tested.

Do not stop after generating a project structure or implementation plan. Continue implementing all modules until the application is complete.

If a genuine blocker occurs, document it clearly and continue with independent tasks where possible.

Never invent API credentials, deployment URLs, test results, or completed functionality.

### 4. Technology stack

Use the following recommended technology stack.

**Frontend**

- React.js
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query
- React Hook Form
- Zod validation
- Lucide React icons
- Recharts
- date-fns
- Vite PWA plugin

**Backend**

- Node.js
- Express.js
- TypeScript
- Prisma ORM
- Zod
- Helmet
- Secure CORS configuration
- Rate limiting
- Structured logging with sensitive-data redaction

**Database and authentication**

- PostgreSQL
- Supabase PostgreSQL
- Supabase Auth
- Supabase private Storage
- TOTP-based multi-factor authentication

**Testing**

- Vitest
- React Testing Library
- Supertest
- Playwright

**DevOps**

- Git
- GitHub
- GitHub Actions
- Docker
- Docker Compose
- ESLint
- Prettier

**Deployment**

- Frontend: Cloudflare Pages or equivalent
- Backend: Render or equivalent
- Database: Supabase PostgreSQL
- Storage: Supabase private Storage

Use current stable, mutually compatible package versions. Verify compatibility using official documentation when necessary.

Do not unnecessarily introduce multiple libraries that perform the same function.

### 5. Project structure

Create a clean, modular, maintainable project structure.

```text
ayushma-clinic-management-system/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   ├── common/
│   │   │   ├── forms/
│   │   │   └── layouts/
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── patients/
│   │   │   ├── visits/
│   │   │   ├── ayurveda/
│   │   │   ├── treatments/
│   │   │   ├── prescriptions/
│   │   │   ├── appointments/
│   │   │   ├── billing/
│   │   │   ├── payments/
│   │   │   ├── inventory/
│   │   │   ├── expenses/
│   │   │   ├── reports/
│   │   │   └── settings/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── routes/
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── validators/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   └── package.json
├── e2e/
├── docs/
├── .github/
│   └── workflows/
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

Adjust the structure where technically appropriate, but document significant architectural decisions.

### 6. UI/UX design requirements

Create a premium, elegant, modern healthcare management interface.

The application must look like a professionally designed commercial healthcare SaaS product rather than a basic student project.

**Colour palette**

- Primary purple: #7950B5
- Deep purple: #352052
- Secondary purple: #9270C4
- Light purple: #F2EDF9
- Background: #F8F7FC
- White: #FFFFFF
- Primary text: #1F2937
- Secondary text: #6B7280
- Success: #16A34A
- Warning: #F59E0B
- Error: #DC2626

**Typography**

- English: Inter
- Sinhala: Noto Sans Sinhala

**Design principles**

- Clean and minimal interface.
- Consistent spacing and typography.
- Accessible colour contrast.
- Responsive layouts.
- Rounded cards and subtle shadows.
- Professional icons.
- Clear form labels.
- Accessible keyboard navigation.
- Touch-friendly buttons.
- Loading skeletons.
- Empty states.
- Error states.
- Success notifications.
- Confirmation dialogs.
- Searchable dropdowns.
- Pagination.
- Sorting and filtering.
- Light mode and optional dark mode.
- No unnecessary animations.
- No horizontal overflow on mobile devices.

**Desktop navigation**

Create a collapsible sidebar containing:

- Dashboard
- Patients
- Appointments
- Treatments
- Prescriptions
- Billing & Payments
- Medicine Inventory
- Expenses
- Reports
- Settings
- Logout

**Mobile navigation**

Create a fixed bottom navigation bar containing:

- Home
- Patients
- Appointments
- Billing
- More

Place remaining modules inside the More menu.

The application must be usable comfortably on screens from 320px width to large desktop displays.

### 7. Authentication module

Implement complete secure authentication.

Features:

- Doctor login using email and password.
- Password visibility toggle.
- Forgot password.
- Password reset.
- Change password.
- TOTP multi-factor authentication.
- Secure session management.
- Automatic session expiration.
- Inactivity timeout.
- Logout.
- Protected frontend routes.
- Protected backend endpoints.
- Login attempt rate limiting.
- Login activity records.

Disable public account registration.

Provision the initial doctor account through a secure administrator-controlled setup process.

Never hardcode usernames, passwords, service-role keys, or authentication secrets.

Validate the authenticated user's identity and clinic ownership on the backend for every protected operation.

### 8. Dashboard module

Create a real-time dashboard connected to the database.

Display:

- Today's unique patients.
- Today's total visits.
- New patients today.
- Returning patients today.
- Today's collected income.
- Today's billed revenue.
- Today's outstanding invoice balances.
- Total clinic outstanding balance.
- Today's appointments.
- Completed appointments.
- Upcoming appointments.
- Monthly collected income.
- Monthly billed revenue.
- Monthly expenses.
- Monthly net cash surplus.
- Low-stock medicines.
- Expiring medicines.
- Patients requiring follow-up.

Add charts for:

- Daily income.
- Weekly income.
- Monthly income.
- Patient visits.
- New vs returning patients.
- Treatment-wise revenue.
- Medicine sales.
- Income vs expenses.

Add quick action buttons:

- Register Patient
- Create Visit
- Generate Invoice
- Record Payment
- Book Appointment
- Add Expense
- Add Medicine

Include recent patient visits, recent payments, upcoming appointments, and important alerts.

All dashboard values must be calculated using real database records, not hardcoded statistics.

### 9. Patient management module

Implement patient registration, patient search, profile management, and medical history.

Patient fields:

- Internal UUID
- Automatically generated patient ID
- Full name
- Date of birth
- Estimated age when DOB is unavailable
- Gender
- Telephone number
- Alternative telephone number
- Address
- Occupation
- Emergency contact name
- Emergency contact number
- Registration date
- Optional profile photo
- General notes
- Active or archived status

Patient ID format:

```text
AYU-000001
AYU-000002
AYU-000003
```

Patient IDs must be unique and generated safely even when requests occur simultaneously.

Features:

- Register new patients.
- Edit patient details.
- Search by name, ID, and telephone number.
- Filter patients.
- Duplicate patient warnings.
- Patient profile page.
- Archive and restore patients.
- Patient registration history.
- Patient medical timeline.
- Treatment history.
- Prescription history.
- Appointment history.
- Invoice history.
- Payment history.
- Outstanding balance.
- Allergy warnings.
- Secure document attachments.

Support patients without telephone numbers.

Do not require unnecessary personal information.

Calculate current age from date of birth rather than permanently storing an age that becomes outdated.

### 10. Patient medical records and visits

Each patient must have one profile and multiple clinical visits.

Visit fields:

- Visit ID
- Patient ID
- Visit date and time
- Visit type
- Main complaint
- Symptom duration
- History of present illness
- Past medical history
- Previous surgeries
- Drug allergies
- Current medications
- Previous treatments
- Examination findings
- Blood pressure
- Pulse rate
- Temperature
- Weight
- Height
- Diagnosis
- Investigation findings
- Treatment plan
- Clinical notes
- Lifestyle advice
- Dietary advice
- Treatment response
- Patient progress
- Follow-up date
- Further treatment plan

Support draft and finalized visit states.

Allow the doctor to save unfinished visits as drafts.

Once a clinical visit is finalized, preserve its original content. Subsequent corrections must create an amendment record with the reason, author, and timestamp.

Provide a chronological patient medical timeline.

Allow secure upload of:

- PDF medical reports
- Laboratory reports
- X-rays
- Medical images
- Relevant supporting documents

Validate attachment types and sizes. Store files privately and use short-lived authorized access URLs.

### 11. Ayurveda clinical assessment

Create a dedicated Ayurveda assessment section inside each clinical visit.

Include:

- Prakriti
- Vikriti
- Vata assessment
- Pitta assessment
- Kapha assessment
- Dosha assessment
- Agni
- Ama / Nirama status
- Dhatu assessment
- Bala
- Nidana
- Samprapti
- Ayurveda diagnosis
- Additional observations

Use configurable dropdowns, radio buttons, multi-select fields, and free-text notes.

Allow the doctor to configure assessment options.

All clinical assessments must be entered or confirmed by the doctor.

Do not automatically diagnose patients, prescribe medicines, or recommend treatments using AI.

### 12. Treatment management

Create a customizable treatment catalogue.

Include initial editable sample treatments:

| Treatment | Minimum price | Maximum price |
|---|---:|---:|
| Oil application | 300 | 300 |
| Ankle Paththu | 500 | 600 |
| Wrist Paththu | 500 | 600 |
| Knee Paththu | 500 | 600 |
| Back Paththu | 600 | 700 |
| Shoulder Paththu | 600 | 700 |
| Back + Leg Paththu | 900 | 1000 |
| Zinc plaster | 400 | 400 |

Treat these prices as sample values requiring doctor approval.

Allow additional treatment categories, including Kadum Bidum treatments and consultations.

Treatment catalogue fields:

- Treatment ID
- Treatment name
- Category
- Description
- Default price
- Minimum price
- Maximum price
- Pricing type
- Default duration
- Active status

Treatment record fields:

- Patient ID
- Visit ID
- Treatment date
- Treatment type
- Body area
- Oil used
- Paththu details
- Quantity
- Duration
- Treatment response
- Unit price
- Additional notes

Allow price overrides with an optional reason.

Preserve historical treatment prices even when catalogue prices change.

### 13. Prescription management

Implement a complete prescription management module.

Prescription fields:

- Prescription ID
- Patient ID
- Visit ID
- Prescription date
- Medicine
- Dosage
- Frequency
- Duration
- Quantity
- Unit
- Administration instructions
- Additional advice

Support multiple medicines per prescription.

Allow medicines to be selected from inventory or entered as external medicines that are not stocked by the clinic.

Features:

- Create prescription.
- Save prescription draft.
- Finalize prescription.
- View prescription history.
- Print prescription.
- Generate professional prescription PDF.
- Share prescription through supported device sharing.

Prescription PDF must include clinic branding, doctor details, patient identification, date, prescribed medicines, instructions, and a signature area.

Do not reduce medicine stock when a prescription is merely created.

Reduce stock only when the medicine is actually dispensed.

### 14. Billing and invoice management

Create a complete billing system supporting two invoice formats.

**Simple invoice**

Display:

- Treatment total
- Medicine total
- Other charges
- Discount
- Grand total
- Paid amount
- Outstanding balance

**Detailed invoice**

Display:

- Individual treatment names
- Medicine names
- Quantity
- Unit
- Unit price
- Line total
- Subtotal
- Discount
- Grand total
- Paid amount
- Outstanding balance

Both formats must use the same underlying invoice and payment records.

Invoice ID format:

```text
INV-000001
INV-000002
```

Features:

- Generate invoices from patient visits.
- Create standalone patient invoices.
- Automatically import performed treatments.
- Import dispensed medicines.
- Add manual bill items.
- Edit quantities.
- Override prices with audit history.
- Apply fixed discounts.
- Apply percentage discounts.
- Save draft invoices.
- Finalize invoices.
- Record full payments.
- Record partial payments.
- Record multiple payments.
- Track outstanding balances.
- Print invoices.
- Download PDF invoices.
- Share invoices through WhatsApp or device sharing.
- Cancel invoices with reasons.
- Record refunds and credit adjustments.
- View payment history.

Payment methods:

- Cash
- Bank transfer
- Card
- Other

Invoice statuses:

- Draft
- Unpaid
- Partially paid
- Paid
- Cancelled

Use precise decimal arithmetic for all financial calculations.

Calculation rules:

```text
Line Total = Quantity × Unit Price

Subtotal = Sum of Line Totals

Discount = Fixed Amount
or
Discount = Subtotal × Discount Percentage / 100

Grand Total = Subtotal - Discount

Net Payments = Applied Payments - Refunded Payments

Outstanding Balance = Grand Total - Net Payments
```

Implement credit adjustments separately where necessary.

Prevent negative quantities, invalid prices, discounts greater than the subtotal, and duplicate payments.

For cash overpayments, calculate change separately without incorrectly increasing recorded revenue.

Finalized invoices must not be silently edited or deleted.

Use cancellation, refund, or documented correction workflows.

Generate professional invoices with:

- Clinic logo
- Clinic name
- Clinic address
- Telephone number
- Invoice number
- Patient name
- Patient ID
- Invoice date
- Billing details
- Payment details
- Outstanding balance
- Thank-you message

Support A4 and 80mm thermal printer layouts.

Do not include unnecessary clinical information in invoices.

### 15. Appointment management

Implement calendar-based appointment management.

Appointment fields:

- Appointment ID
- Patient ID or provisional patient details
- Appointment date
- Start time
- Duration
- Reason
- Appointment type
- Notes
- Status

Appointment statuses:

- Scheduled
- Completed
- Cancelled
- Missed

Features:

- Create appointments.
- Edit appointments.
- Reschedule appointments.
- Cancel appointments.
- Mark appointments as completed.
- Mark missed appointments.
- Daily calendar.
- Weekly calendar.
- Monthly calendar.
- Upcoming appointment list.
- Today's appointments.
- Follow-up reminders within the application.
- Overlapping appointment warnings.
- Link appointments to clinical visits.

Include patients who have not returned for recommended follow-up appointments.

Do not automatically send patient messages without appropriate authorization and consent.

### 16. Medicine and inventory management

Implement a complete medicine stock management system.

Medicine fields:

- Medicine ID
- Medicine name
- Category
- Description
- Base measurement unit
- Default purchase price
- Default selling price
- Reorder level
- Active status

Medicine batch fields:

- Batch ID
- Medicine ID
- Batch number
- Supplier
- Purchase date
- Manufacturing date
- Expiry date
- Purchased quantity
- Remaining quantity
- Purchase unit cost

Support measurement units:

- Tablets
- Capsules
- Grams
- Kilograms
- Millilitres
- Litres
- Bottles
- Packs
- Pieces

Use validated unit conversions where applicable.

Features:

- Add medicines.
- Edit medicines.
- Add suppliers.
- Record medicine purchases.
- Record stock batches.
- Record stock received.
- Dispense medicine.
- Record medicine sales.
- Record treatment supply consumption.
- Record damaged stock.
- Record expired stock.
- Adjust stock with reasons.
- View stock movement history.
- Low-stock alerts.
- Expiry alerts.
- Inventory valuation.
- Medicine search.
- Category filters.

Use FEFO (First Expired, First Out) for eligible medicine batches by default.

Prevent dispensing expired medicines.

Prevent negative inventory.

Use atomic database transactions to update stock safely.

Ensure repeated requests cannot deduct the same stock twice.

Do not automatically return dispensed medicines to sellable inventory after a refund. Require a documented stock return decision.

### 17. Expense management

Create a complete expense tracking module.

Expense categories:

- Medicine purchases
- Treatment supplies
- Rent
- Electricity
- Water
- Transport
- Equipment
- Marketing
- Maintenance
- Other expenses

Expense fields:

- Expense ID
- Expense date
- Category
- Description
- Amount
- Payment method
- Supplier or payee
- Reference number
- Receipt attachment
- Additional notes

Features:

- Add expense.
- Edit draft expense.
- View expense history.
- Search and filter expenses.
- Expense categories.
- Daily expense summary.
- Monthly expense summary.
- Annual expense summary.
- Export expenses.
- Documented expense corrections.

Ensure medicine purchases and cost of goods sold are not double-counted in financial reports.

### 18. Reports and analytics

Create professional reports with date filters, charts, summaries, tables, and export functionality.

Required reports:

1. Daily income report.
2. Weekly income report.
3. Monthly income report.
4. Annual income report.
5. Treatment-wise revenue report.
6. Medicine sales report.
7. Patient registration report.
8. Patient visit report.
9. New vs returning patient report.
10. Outstanding payment report.
11. Payment method report.
12. Expense report.
13. Profit and loss report.
14. Cash flow summary.
15. Inventory valuation report.
16. Low-stock medicine report.
17. Expiring medicine report.
18. Appointment report.
19. Missed appointment report.
20. Patient follow-up report.

Support filters by:

- Today
- Yesterday
- This week
- This month
- Last month
- This year
- Custom date range
- Patient
- Treatment category
- Medicine category
- Payment method

Support PDF and Excel exports.

Clearly distinguish:

- Billed revenue
- Collected payments
- Outstanding receivables
- Refunds
- Cash expenses
- Cost of goods sold
- Operating expenses
- Net cash surplus
- Estimated operating profit

Use consistent reporting definitions.

Calculate financial reports using actual database transactions.

For treatment-wise collected revenue, use a documented allocation method when an invoice contains multiple categories and partial payments.

### 19. Settings module

Create settings sections for:

**Clinic information**

- Clinic name
- Clinic logo
- Address
- Telephone number
- Email address
- Website

**Doctor information**

- Doctor name
- Qualifications
- Registration number
- Contact information
- Signature area or authorized signature image

**Billing settings**

- Invoice prefix
- Default invoice format
- Invoice footer
- Currency
- Default payment method
- Printing preferences

**Clinical settings**

- Treatment categories
- Ayurveda assessment options
- Medicine categories
- Measurement units
- Appointment duration

**Security settings**

- Change password
- Multi-factor authentication
- Session management
- Login activity
- Audit history

**Data settings**

- Backup status
- Authorized data export
- Backup and restore instructions
- Data retention settings

### 20. Database design

Create a normalized PostgreSQL database with Prisma ORM.

Include at minimum:

- users
- clinics
- clinic_settings
- patients
- patient_allergies
- visits
- visit_amendments
- ayurveda_assessments
- attachments
- treatment_categories
- treatment_catalog
- visit_treatments
- medicine_categories
- medicines
- medicine_batches
- suppliers
- stock_purchases
- stock_purchase_items
- stock_movements
- prescriptions
- prescription_items
- dispensations
- dispensation_items
- appointments
- invoices
- invoice_items
- payments
- refunds
- credit_adjustments
- expense_categories
- expenses
- audit_logs

Use:

- UUID primary keys.
- Foreign key constraints.
- Unique constraints.
- Appropriate indexes.
- Decimal monetary values.
- Validated decimal quantities.
- UTC timestamps.
- Asia/Colombo display timezone.
- Created and updated timestamps.
- Record ownership identifiers.
- Transactional operations.
- Optimistic concurrency controls where needed.

Generate database migrations and a complete ER diagram.

Use archive or documented correction workflows instead of uncontrolled permanent deletion.

Create seed data containing fictional patients, sample treatments, sample medicines, sample appointments, and sample invoices.

Never seed real patient information.

### 21. REST API development

Use versioned REST APIs under:

```text
/api/v1
```

Implement API modules for:

- Authentication
- Dashboard
- Patients
- Visits
- Ayurveda assessments
- Treatments
- Prescriptions
- Appointments
- Invoices
- Payments
- Refunds
- Medicines
- Inventory
- Suppliers
- Expenses
- Reports
- Settings
- Attachments
- Audit logs

Implement appropriate GET, POST, PATCH, and authorized action endpoints.

Include:

- Authentication middleware.
- Authorization middleware.
- Request validation.
- Pagination.
- Search.
- Filtering.
- Sorting.
- Consistent response formats.
- Centralized error handling.
- Appropriate HTTP status codes.
- Request identifiers.
- Idempotency for financial and stock operations.
- OpenAPI documentation.

Never expose internal database errors, secrets, stack traces, or sensitive clinical information in production error responses.

### 22. Security and privacy requirements

Treat patient medical information as highly sensitive.

Implement:

- HTTPS for production.
- Encryption at rest.
- Secure managed authentication.
- Multi-factor authentication.
- Server-side authorization.
- Clinic-level data isolation.
- Private database access.
- Private file storage.
- Short-lived signed file URLs.
- Secure session handling.
- CSRF protection where applicable.
- XSS prevention.
- SQL injection prevention.
- Strict input validation.
- Rate limiting.
- Security headers.
- Restricted CORS.
- File upload validation.
- Sensitive-data log redaction.
- Dependency vulnerability checks.
- Audit logging.
- Encrypted backups.
- Secure backup restoration.
- Production and development environment separation.

Do not store authentication secrets or patient medical records in browser localStorage.

Do not cache patient medical records, authenticated API responses, or private files through the PWA service worker.

Do not include patient information in URLs, analytics events, public error tracking, or third-party advertising services.

Do not expose Supabase service-role keys to the frontend.

Configure database permissions and row-level security where applicable. Ensure privileged backend connections cannot bypass application-level ownership checks.

Do not use real patient data during development or automated testing.

Include configurable privacy notices, consent records where required, retention policies, and authorized data export procedures.

Document applicable Sri Lankan personal data protection requirements and unresolved legal or regulatory questions.

Do not claim legal compliance or production security certification without independent verification.

### 23. Progressive Web App requirements

Make the application installable as a PWA.

Include:

- Web app manifest.
- Application icons.
- Theme colour.
- Splash screen configuration.
- Standalone display mode.
- Mobile installation instructions.
- Responsive navigation.
- Network connection status.
- Application update notifications.
- Safe offline fallback page.

The application is online-only.

When internet connectivity is unavailable:

- Clearly display a connection warning.
- Disable actions requiring server access.
- Prevent duplicate transactions.
- Preserve unsaved form input in memory where possible.
- Provide a safe retry mechanism.

Do not implement offline storage of patient medical records.

### 24. PDF and Excel generation

Implement professional document generation for:

- Simple invoices.
- Detailed invoices.
- Payment receipts.
- Prescriptions.
- Financial reports.
- Inventory reports.
- Patient visit summaries.
- Appointment reports.

PDF requirements:

- Clinic branding.
- Clear typography.
- Correct page sizes.
- Page numbers for multi-page reports.
- Proper table alignment.
- Accurate monetary values.
- Print-friendly layouts.
- Unicode font support for future Sinhala content.

Excel exports must include clear column headers, appropriate data types, date formats, numeric currency formats, and report totals.

Protect exported medical information through authorized access.

### 25. Testing requirements

Implement comprehensive automated and manual testing.

**Unit tests**

- Invoice calculations.
- Discount calculations.
- Payment calculations.
- Refund calculations.
- Patient ID generation.
- Age calculations.
- Stock calculations.
- Unit conversions.
- Expiry validation.
- Financial reporting calculations.

**Integration tests**

- Authentication.
- Patient registration.
- Medical visit creation.
- Clinical record amendments.
- Treatment recording.
- Prescription creation.
- Medicine dispensing.
- Invoice generation.
- Partial payments.
- Refund processing.
- Appointment management.
- Stock purchases.
- Expense management.
- Report generation.

**End-to-end tests**

Test the complete clinic workflow:

1. Doctor logs in.
2. Doctor registers a new patient.
3. Doctor creates a clinical visit.
4. Doctor records Ayurveda assessment.
5. Doctor adds treatments.
6. Doctor creates a prescription.
7. Doctor dispenses medicine.
8. System updates medicine stock.
9. Doctor generates an invoice.
10. Doctor records a partial payment.
11. System calculates the outstanding balance.
12. Doctor records the remaining payment.
13. System marks the invoice as paid.
14. Doctor schedules a follow-up appointment.
15. Dashboard and reports update correctly.

**Security tests**

- Unauthenticated API requests.
- Unauthorized record access.
- Invalid authentication tokens.
- Expired sessions.
- Invalid input.
- Malicious file uploads.
- Duplicate financial requests.
- Concurrent stock deductions.
- Sensitive information leakage.

**Responsive testing**

Test at:

- 320px
- 375px
- 390px
- 768px
- 1024px
- 1440px
- 1920px

Do not claim that tests passed unless they were actually executed successfully.

### 26. Deployment requirements

Prepare the application for secure production deployment.

Create:

- Production frontend build.
- Production backend build.
- Docker configuration.
- Docker Compose configuration for local development.
- Environment variable templates.
- Database migration scripts.
- GitHub Actions CI/CD workflows.
- Health check endpoints.
- Deployment documentation.
- Backup procedures.
- Restore procedures.
- Rollback procedures.

Use separate environments:

- Development
- Testing
- Staging
- Production

CI/CD must run:

- Dependency installation.
- Linting.
- Type checking.
- Unit tests.
- Integration tests where configured.
- Production builds.
- Dependency security checks.

Do not automatically deploy untested code to production.

Do not purchase paid hosting services, register domains, or expose real patient data without explicit owner approval.

If deployment credentials are unavailable, prepare all deployment files and provide exact setup instructions. Clearly identify deployment as pending.

### 27. Development phases

Complete the project in the following order.

**Phase 1 – Foundation**

- Project planning.
- Repository setup.
- Frontend setup.
- Backend setup.
- Database setup.
- Design system.
- Application layouts.
- Authentication.
- Environment configuration.

**Phase 2 – Patient management**

- Patient registration.
- Patient search.
- Patient profiles.
- Patient history.
- Medical visits.
- Ayurveda assessments.
- Medical attachments.

**Phase 3 – Clinical management**

- Treatment catalogue.
- Treatment records.
- Prescriptions.
- Clinical record finalization.
- Clinical amendments.

**Phase 4 – Billing**

- Invoice generation.
- Simple billing.
- Detailed billing.
- Payments.
- Outstanding balances.
- Refunds.
- PDF invoices.

**Phase 5 – Appointments**

- Calendar.
- Appointment scheduling.
- Follow-up appointments.
- Appointment statuses.

**Phase 6 – Inventory**

- Medicine catalogue.
- Suppliers.
- Medicine purchases.
- Stock batches.
- Medicine dispensing.
- Expiry management.
- Stock alerts.

**Phase 7 – Financial management**

- Expenses.
- Dashboard calculations.
- Reports.
- Charts.
- PDF exports.
- Excel exports.

**Phase 8 – Application completion**

- Settings.
- PWA configuration.
- Responsive improvements.
- Accessibility.
- Security hardening.
- Performance optimization.

**Phase 9 – Testing**

- Unit tests.
- Integration tests.
- End-to-end tests.
- Security tests.
- Responsive tests.
- Backup restoration tests.
- Bug fixes.

**Phase 10 – Deployment and documentation**

- Production builds.
- CI/CD.
- Staging deployment.
- Doctor acceptance testing.
- Production deployment preparation.
- User documentation.
- Developer documentation.
- Final project review.

### 28. Definition of done

The project is complete only when:

- All required modules are implemented.
- All frontend pages are connected to real backend APIs.
- Database records persist correctly.
- Authentication works.
- Authorization protects patient records.
- Patient registration works.
- Multiple visits can be recorded.
- Ayurveda assessments work.
- Treatments and prescriptions work.
- Billing calculations are accurate.
- Partial payments work.
- Refund workflows work.
- Medicine stock updates correctly.
- Appointment management works.
- Expense management works.
- Reports reconcile with database transactions.
- PDF and Excel exports work.
- Mobile and desktop layouts work.
- PWA installation works on supported devices.
- Loading and error states are implemented.
- Automated tests have been executed.
- No known unresolved critical security issues remain.
- No hardcoded credentials exist.
- No essential functionality depends on mock data.
- Documentation is complete.
- Production deployment configuration is complete.
- Backup and restore procedures have been tested.
- Remaining external approvals and deployment blockers are documented.

Real patient information must not be entered until the clinic owner approves the application and appropriate security, privacy, and operational reviews are completed.

### 29. Final deliverables

Provide:

1. Complete frontend source code.
2. Complete backend source code.
3. PostgreSQL database schema.
4. Database migrations.
5. Synthetic demonstration data.
6. Working authentication system.
7. All clinic management modules.
8. Responsive UI.
9. PWA configuration.
10. PDF document generation.
11. Excel report exports.
12. Automated tests.
13. API documentation.
14. Database ER diagram.
15. System architecture diagram.
16. GitHub-ready repository.
17. CI/CD configuration.
18. Docker configuration.
19. Deployment guide.
20. Security documentation.
21. Backup and recovery guide.
22. Doctor user manual.
23. Final testing report.
24. Final project completion report.

### 30. Final execution instructions

Start development now.

First inspect the workspace, then create the implementation plan and task checklist.

Proceed directly with implementation after planning.

Work through every development phase systematically.

After each phase:

- Review the implemented code.
- Run relevant tests.
- Fix identified errors.
- Update TASKS.md.
- Update documentation.
- Verify that existing features still work.
- Continue to the next phase.

Do not repeatedly ask for confirmation on ordinary technical implementation decisions.

Use configurable placeholders for unavailable clinic branding, doctor details, clinical options, and final treatment prices.

Ask for owner input only when essential information, credentials, external authorization, financial commitments, or important clinical and privacy decisions are required.

Do not stop at the frontend, mock data, UI prototype, database schema, or project scaffolding stage.

Build a complete working full-stack application.

At the end, provide:

- Project completion summary.
- Implemented features.
- Remaining limitations.
- Actual test results.
- Local installation commands.
- Required environment variables.
- Database setup instructions.
- Application startup commands.
- Deployment instructions.
- Production readiness checklist.
- Pending owner approvals.

The final application must be professional, secure, maintainable, responsive, and suitable for the Ayushma Ayurveda Medical Center after successful acceptance testing and production security review.

Begin implementation.
