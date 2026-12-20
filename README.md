# Ayushma Ayurveda Medical Center

A single-doctor clinic application for Sri Lanka. This release is for **synthetic-data evaluation only**. See [release review](COMPLETION.md) before considering real records.

## Local setup

Use Node 22, npm and an empty private PostgreSQL database. Node 20.20.2 and PostgreSQL 14 were used locally. For a fresh checkout with a running local PostgreSQL server and a role able to create databases, run the following in a POSIX shell.

```sh
npm ci
createdb ayushma
cp .env.example .env
chmod 600 .env
echo PGDATABASE=ayushma >> .env
npm run admin -- migrate
export DOCTOR_EMAIL=doctor@example.test
export DOCTOR_PASSWORD="$(openssl rand -hex 24)"
npm run admin -- create
npm run admin -- seed
npm run build
npm start
```

Save the generated password in a password manager before leaving the shell. For local testing you can inspect it in the shell with `printenv DOCTOR_PASSWORD`. Remove doctor setup variables from the runtime environment. The seed is optional, runs only in development and should be run once. It inserts fictional patients and sample prices.

Open [the clinic](http://127.0.0.1:4080). Express serves both the API and the built frontend. Run `npm run build` after frontend edits. For backend source development use `npm run dev` after a frontend build. Use `npm start` for the compiled server. Use either server at a time.

For a remote database set DATABASE_URL with verified TLS instead of PGDATABASE. The app also reads PGHOST, PGPORT, PGUSER and PGPASSWORD. PORT defaults to 4080. Keep NODE_ENV=development locally. See [.env.example](.env.example).

## Architecture

```mermaid
flowchart LR
  A[Doctor browser] -->|HTTPS and HttpOnly cookie| B[Express]
  B --> C[React static assets]
  B --> D[Validation and clinic authorization]
  D --> E[Serialized writes and audit]
  E --> F[(PostgreSQL)]
  D --> F
  F --> G[Encrypted scheduled archive]
  A --> H[Local PDF and XLSX generation]
```

The same-origin deployment avoids cross-site credentials. Direct PostgreSQL queries support transactional clinic locks. Shared metadata in shared.ts defines resource fields for both layers. The browser keeps records in memory. Private file bytes stay in PostgreSQL until a session-authorized download. The service worker stores only a public offline notice.

## Guides

[Doctor guide](USER_GUIDE.md) · [API](API_DOCUMENTATION.md) · [Database](DATABASE_SCHEMA.md) · [Security](SECURITY.md) · [Testing](TESTING.md) · [Deployment and recovery](DEPLOYMENT.md) · [Requirements](REQUIREMENTS.md) · [Checklist](TASKS.md)

## Optional client integrations

See [client deployment and reports](DEPLOYMENT.md) for Supabase PostgreSQL, hourly Google Sheets summaries and encrypted Google Drive copies. All cloud transfers are disabled by default. For the report worker, configure AYUSHMA_CLINIC_ID and run `npm run reports -- --preview` after building to count report rows locally.
