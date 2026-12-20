#!/bin/sh
set -eu
umask 077
: "${BACKUP_DIR:?mount protected backup volume}"
node ops/backup.mjs backup "$BACKUP_DIR/ayushma-$(date -u +%Y%m%dT%H%M%SZ).enc"
