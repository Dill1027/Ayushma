# Deployment and recovery

## Local

Follow README.md for native development. The prepared local workspace has a socket-only cluster in .local/db. If stopped, restart from the project root with the following commands.

```sh
pg_ctl -D .local/db -o "-p 55438 -k $PWD/.local -c listen_addresses=''" -l "$PWD/.local/db.log" start
npm start
```

Alternatively use a new Compose volume with Docker and a generated POSTGRES_PASSWORD. Stop other listeners on port 4080 first. This setup binds only to loopback.

```sh
export POSTGRES_PASSWORD="$(openssl rand -hex 24)"
export DOCTOR_EMAIL=doctor@example.test
export DOCTOR_PASSWORD="$(openssl rand -hex 24)"
docker compose build
docker compose run --rm app node dist/admin.js migrate
docker compose run --rm -e DOCTOR_EMAIL -e DOCTOR_PASSWORD app node dist/admin.js create
docker compose run --rm -e DOCTOR_EMAIL app node dist/admin.js seed
docker compose up -d
```

Store credentials securely between restarts. The Compose database user is for local development only.

## Staging and production

1. Use independent development, disposable test, staging and production databases, secrets, volumes and network boundaries. Run the GitHub verification job before promotion. No automatic production push is configured.
2. Provision an owner-approved private encrypted PostgreSQL instance with TLS and backups. Keep application tables outside public schemas exposed by hosting APIs. Restrict inbound access to application and maintenance hosts. Set DATABASE_URL through a secret store. Use an administrative database role for migrations. Give a separate runtime role only the required schema usage, reads, inserts and updates plus session deletion. Review RLS before approval.
3. Build the Dockerfile from the verified revision on a container host. Configure NODE_ENV=production, PORT and DATABASE_URL. Terminate HTTPS on the same origin. Forward to the container port and check GET /health. Configure trusted proxy handling and edge throttling before exposure. Never log cookies or request bodies.
4. Back up before migration. Run `node dist/admin.js migrate` once as a private job. Supply DOCTOR_EMAIL and DOCTOR_PASSWORD only to `node dist/admin.js create` for first setup. Never seed production. Use `node dist/admin.js reset` after identity verification for password recovery. Reset preserves MFA.
5. Test sign-in, MFA, ownership, invoices, document access and recovery in staging. Obtain doctor acceptance, privacy approval and a security review. Promote the identical image only after signoff. Monitor health, error counts, disk usage and backup age.
6. For rollback, pause writes and retain a fresh encrypted snapshot. Revert the image only if the schema remains compatible. Otherwise restore into an isolated database, reconcile intervening writes and switch connections after verification. Keep the previous database inaccessible until retention review.

## Encrypted backup and recovery

Use a private runner with Node, dependencies and PostgreSQL client tools compatible with the server. Set PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE through the runner's secret service. For recovery leave DATABASE_URL empty. Generate a 32-byte key once with `openssl rand -hex 32`, escrow independently and inject as BACKUP_KEY. Mount a private offsite volume as BACKUP_DIR. With these variables injected, schedule the following cron entry using the actual checkout path.

```cron
15 1 * * * cd /srv/ayushma && ./ops/schedule.sh
```

The job encrypts a custom pg_dump archive with AES-256-GCM and excludes session data. Archive names include UTC time. Configure failure notifications, key rotation, immutable copies, retention and periodic drills. The current helper buffers dumps in memory with a 512 MiB limit. Replace it with a tested streaming or managed solution before larger volumes.

Restore only to an empty isolated database, using the matching key.

```sh
createdb ayushma_recovery
DATABASE_URL='' PGDATABASE=ayushma_recovery node ops/backup.mjs restore /secure/archive.enc
psql -d ayushma_recovery -c 'select kind,count(*) from records group by kind'
```

Verify checksums, file retrieval, login, stock totals, financial reconciliation and absent sessions. Review grants and ownership. Do not reconnect a production service without authorization.

## Database role separation

After migration, create a separate login without superuser, table ownership or BYPASSRLS. As owner, run `psql -v ON_ERROR_STOP=1 -v runtime=ayushma_runtime -f ops/grants.sql` against the application database, replacing the role name as appropriate. Configure that login only on the web service. Never use it for migration or backup. Policy migration 003 applies a transaction-local clinic scope to records, revisions and files. Verify unscoped access returns zero rows. In the prepared native sandbox, start with `PGUSER=ayushma_runtime npm start` after starting the isolated database.

## Optional managed PostgreSQL and Google Drive

Both integrations are off by default. The application continues using the existing local database. No cloud account is needed for local evaluation.

### Managed database

1. After approval, provision an isolated staging PostgreSQL project. For Supabase use a [direct connection](https://supabase.com/docs/guides/database/connecting-to-postgres) for migrations, the service and backups. This configuration depends on session startup options. Do not use a transaction pooler. Keep the ayushma schema outside any exposed Data API schemas.
2. Use a separate secret environment, outside the checkout. Set AYUSHMA_CLOUD=1 and leave DATABASE_URL empty. Supply PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD and PGSSLROOTCERT (absolute path to the provider CA). Run from a clean environment without local PG variables. Verify values in the provider console. Keep setup credentials separate from the running application.
3. Run npm run build and then node dist/admin.js migrate as migration owner. Cloud mode creates the private ayushma schema. Check that it contains the expected tables. Create a restricted login with no ownership, superuser or RLS bypass privileges. As owner run the following after setting PGSSLMODE=verify-full.

```sh
PGOPTIONS='-c search_path=ayushma' psql -v ON_ERROR_STOP=1 -v runtime=ayushma_runtime -f ops/grants.sql
```

4. For an empty installation provision a doctor as owner with node dist/admin.js create. Start the web process with restricted credentials, NODE_ENV=production and HTTPS. Verify login, organization scope, reports and recovery using synthetic data. A change of connection does not migrate local rows. Never point a new cloud deployment at the local demo seed as a live data source. Plan existing-data transfer separately after approval, with a write freeze, verified counts and rollback.
5. Use the schema owner for cloud backups with a compatible pg_dump version, all cloud settings above and no DATABASE_URL. The helper selects only the ayushma schema and excludes sessions. For a recovery drill, restore into an empty isolated database and use AYUSHMA_SCHEMA=ayushma when testing locally. A recovery operator must reapply runtime grants.

### Optional encrypted Drive copy

The backup runner supports an existing [Google Drive for desktop](https://support.google.com/drive/answer/10838124) folder on the runner machine. Keep the local BACKUP_DIR outside any synced folder. Store BACKUP_KEY separately from Drive and the web service. Supply these two additional variables to the backup runner only after approving the destination account and access controls.

- AYUSHMA_DRIVE_DIR is the absolute path to an existing private synced folder.
- AYUSHMA_DRIVE_ENABLED must equal 1 to copy. Keep it at 0 to disable.

Run ops/schedule.sh from the checkout with the variables exported. The runner writes the encrypted local archive first, copies only the encrypted bytes and compares the destination bytes. A folder error leaves the local backup available and exits with a failure. Verify remote completion separately in Drive before relying on it. Local readback cannot establish that Google received the archive. Scheduling and retention are separate administrative actions. No background job is installed by the application.

## Client-owned Google Sheets reports

The compiled worker runs separately from Express. It never needs the client's Google password. The default is disabled. No remote resources or schedules are created by installing the app.

1. Use the client's approved Google Cloud project, enable Google Sheets API and assign a dedicated service account. Prefer an attached identity or workload federation via [Application Default Credentials](https://cloud.google.com/docs/authentication/application-default-credentials). If a credential file is necessary, keep it outside this checkout, restrict file access and set GOOGLE_APPLICATION_CREDENTIALS only on the worker.
2. Have the client create a new restricted spreadsheet in their own Drive. Share only that file with the service account as Editor. Keep general access restricted. Set AYUSHMA_SHEET_ID to the ID between /d/ and /edit. Do not put any manual data on the three generated tabs. Separate tabs are left alone.
3. Use a private reporting database login with schema usage and SELECT on clinics and records, without ownership or BYPASSRLS. Use the cloud connection settings above. Set AYUSHMA_CLINIC_ID to the verified clinic UUID obtained by the administrator. Bind one worker and destination spreadsheet per clinic. The reporting login can read sensitive columns, so restrict it to the reporting process.
4. Run `npm run build` and `npm run reports -- --preview`. Preview always stops before Google authentication and prints only counts. Check totals against the clinic dashboard using fictional data.
5. Only after explicit approval set AYUSHMA_SHEETS_ENABLED=1 on the report worker. Run `npm run reports` once. The worker creates or refreshes the three tabs in one [batch update](https://developers.google.com/workspace/sheets/api/guides/batchupdate) and checks the returned cell values with a separate read. It refuses to overwrite same-named tabs without a matching ownership marker. Existing generated report data is replaced, including obsolete rows. Never manually rename or repurpose managed tabs.
6. Verify the client's destination and contents before installing the sample hourly job in ops/clinic.cron.example. Configure secret injection, paths, job failure alerts and backup verification separately. Use only the relevant cron entry per account. Turning AYUSHMA_SHEETS_ENABLED off stops new writes. It does not delete existing exports. Google Drive copies require independent opt-in and access to the approved sync folder on the backup runner.

Reports use Colombo dates. Income shows daily payments minus refunds. Expenses show finalized operating expenses with the latest applicable correction attributed to the original expense date, plus stock purchase costs. Stock shows current active medicine identifiers, catalogue names, units, sellable quantities, reorder levels, next expiry and expired quantities. Keep patient information out of medicine names. Patient records, diagnoses, payment references, notes and attachments are excluded from Sheets. The worker stops if the batch exceeds 1.9 MB. The encrypted database archive contains sensitive records and belongs in a separate protected destination.
