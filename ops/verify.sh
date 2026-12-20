#!/bin/sh
# Run only on an empty, disposable database.
set -eu
: "${PGDATABASE:?set disposable PGDATABASE}"
case "$PGDATABASE" in ayushma_test_*) ;; *) echo 'Expected ayushma_test_ database' >&2; exit 1;; esac
export NODE_ENV=development DOCTOR_EMAIL=synthetic@example.test DOCTOR_PASSWORD="$(openssl rand -hex 24)" PORT=4179 DATABASE_URL="" RUN_DB=1
node dist/admin.js migrate
node dist/admin.js migrate
node dist/admin.js create
node dist/admin.js seed
node dist/server.js &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep 1
curl --retry 10 --retry-connrefused --retry-delay 1 -fsS http://127.0.0.1:4179/health
npm test
npm run e2e
