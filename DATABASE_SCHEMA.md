# PostgreSQL design
Clinic owns doctors, counters and records. UUID references scoped by clinic. Each resource has typed relational links, version, timestamps and validated JSONB detail fields. Embed ordered line snapshots in their parent. Serialize writes with clinic row locks. Append audit and request IDs atomically.

## Physical relationships
```mermaid
erDiagram
  CLINICS ||--o{ DOCTORS : authorizes
  CLINICS ||--o{ RECORDS : owns
  DOCTORS ||--o{ SESSIONS : authenticates
  DOCTORS ||--o{ AUDIT : acts
  RECORDS o|--o{ AUDIT : identifies
  RECORDS ||--o{ REVISIONS : preserves
  RECORDS ||--o| FILES : contains
  RECORDS o|--o{ RECORDS : references
  CLINICS {
    uuid id PK
    jsonb counters
  }
  DOCTORS {
    uuid id PK
    uuid clinic FK
    text email UK
    text password
    text secret
    text pending
  }
  SESSIONS {
    text token PK
    uuid doctor FK
    timestamptz started
    timestamptz seen
  }
  RECORDS {
    uuid id PK
    uuid clinic FK
    text kind
    text number
    jsonb data
    int version
    timestamptz created
    timestamptz updated
  }
  REVISIONS {
    uuid id FK
    int version
    jsonb data
  }
  FILES {
    uuid id PK
    uuid clinic FK
    bytea content
    text mime
  }
  AUDIT {
    uuid id PK
    uuid clinic FK
    uuid doctor FK
    uuid record FK
    uuid request
    text action
    timestamptz at
  }
  SCHEMA_VERSIONS {
    text version PK
    timestamptz applied
  }
```

Generated UUID columns enforce same-clinic links for patient, visit, invoice, medicine, supplier, treatment, expense and batchRef. The service checks each target kind. A unique clinic/kind/number constraint protects identifiers. Each mutation locks its clinic before checking the idempotency key and saving. Updates copy the previous payload to revisions. Audit rows identify the author of amendments.

## Logical relationships
```mermaid
erDiagram
 Patients ||--o{ Visits : attends
 Patients ||--o{ Invoices : receives
 Patients o|--o{ Appointments : books
 Visits o|--o{ Appointments : linked
 Visits ||--o{ Amendments : corrects
 Visits ||--o{ Procedures : includes
 Treatments ||--o{ Procedures : describes
 Visits ||--o{ Prescriptions : includes
 Visits o|--o{ Invoices : bills
 Invoices ||--o{ Payments : receives
 Invoices ||--o{ Refunds : returns
 Invoices ||--o{ Credits : adjusts
 Invoices ||--o| Cancellations : cancels
 Medicines ||--o{ Batches : received
 Suppliers o|--o{ Batches : supplies
 Medicines ||--o{ Movements : changes
 Visits o|--o{ Movements : dispenses
 Expenses ||--o{ Corrections : replaces
 Expenses o|--o{ Documents : supports
 Patients o|--o{ Documents : owns
 Visits o|--o{ Documents : includes
 Clinics ||--o| Settings : configures
```

Amounts are decimal strings in JSONB. Calculations use decimal.js on the server, with two decimal places per line and up to three for quantity. Visits contain assessment fields. Prescription and invoice rows store item arrays. Each purchase is a batch. Movement allocations are embedded. This aggregate model differs from the requested Prisma schema with normalized tables for every entity. Migration SQL is authoritative.
