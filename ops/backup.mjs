import 'dotenv/config'
import { copyEncrypted } from './drive-copy.mjs'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { writeFileSync, readFileSync } from 'node:fs'
const [mode, path] = process.argv.slice(2)
if (!/^[0-9a-f]{64}$/i.test(process.env.BACKUP_KEY || ''))
  throw Error('Expected 64 hexadecimal characters in BACKUP_KEY')
const key = Buffer.from(process.env.BACKUP_KEY || '', 'hex')
if (key.length !== 32 || !path) throw Error('Supply BACKUP_KEY and archive path')
function run(command, args, input) {
  const r = spawnSync(command, args, {
    input,
    maxBuffer: 512 * 1024 * 1024,
    env: { ...process.env, PGDATABASE: process.env.DATABASE_URL || process.env.PGDATABASE },
  })
  if (r.status !== 0) throw Error(command + ' failed')
  return r.stdout
}
if (mode === 'backup') {
  const iv = randomBytes(12),
    cipher = createCipheriv('aes-256-gcm', key, iv)
  const cloud = process.env.AYUSHMA_CLOUD === '1'
  if (cloud) {
    if (
      process.env.DATABASE_URL ||
      !process.env.PGHOST ||
      !process.env.PGUSER ||
      !process.env.PGDATABASE ||
      !process.env.PGSSLROOTCERT
    )
      throw Error('Cloud backup requires PG variables and PGSSLROOTCERT')
    process.env.PGSSLMODE = 'verify-full'
  }
  const isolated = cloud || process.env.AYUSHMA_SCHEMA === 'ayushma'
  const dump = run('pg_dump', [
    '-Fc',
    '--no-owner',
    '--no-acl',
    '--exclude-table-data=*.sessions',
    ...(isolated ? ['--schema=ayushma', '--strict-names'] : []),
  ])
  const body = Buffer.concat([cipher.update(dump), cipher.final()])
  const encrypted = Buffer.concat([iv, cipher.getAuthTag(), body])
  writeFileSync(path, encrypted, { flag: 'wx', mode: 0o600 })
  console.log(
    copyEncrypted(path, encrypted)
      ? 'Encrypted backup saved and verified in sync folder. Remote sync pending verification.'
      : 'Encrypted backup saved locally. Drive copy disabled.',
  )
} else if (mode === 'restore') {
  if (process.env.DATABASE_URL || !process.env.PGDATABASE)
    throw Error('Unset DATABASE_URL and specify a new PGDATABASE for restore')
  const archive = readFileSync(path),
    decipher = createDecipheriv('aes-256-gcm', key, archive.subarray(0, 12))
  decipher.setAuthTag(archive.subarray(12, 28))
  const dump = Buffer.concat([decipher.update(archive.subarray(28)), decipher.final()])
  run(
    'pg_restore',
    [
      '--single-transaction',
      '--no-owner',
      '--no-acl',
      '--exit-on-error',
      '--dbname',
      process.env.PGDATABASE || 'postgres',
    ],
    dump,
  )
} else throw Error('Choose backup or restore')
