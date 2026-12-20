import { readFileSync } from 'node:fs'
import type { PoolConfig } from 'pg'

export function connection(env: NodeJS.ProcessEnv): PoolConfig {
  const cloud = env.AYUSHMA_CLOUD === '1'
  const config: PoolConfig = { connectionString: env.DATABASE_URL || undefined }
  if (cloud) {
    if (
      env.DATABASE_URL ||
      !env.PGHOST ||
      !env.PGDATABASE ||
      !env.PGUSER ||
      !env.PGPASSWORD ||
      env.PGHOST.startsWith('/')
    )
      throw Error(
        'Cloud mode requires explicit PGHOST, PGDATABASE, PGUSER and PGPASSWORD, without DATABASE_URL',
      )
    config.ssl = {
      rejectUnauthorized: true,
      ...(env.PGSSLROOTCERT ? { ca: readFileSync(env.PGSSLROOTCERT, 'utf8') } : {}),
    }
    config.max = 5
    config.connectionTimeoutMillis = 10000
  }
  if (cloud || env.AYUSHMA_SCHEMA === 'ayushma') {
    if (config.connectionString) throw Error('Use PG variables for the private schema')
    config.options = '-c search_path=ayushma'
  }
  return config
}
