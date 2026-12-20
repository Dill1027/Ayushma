import { test } from 'node:test'
import assert from 'node:assert/strict'
import { connection } from './connection'
test('cloud mode requires explicit configuration and TLS verification', () => {
  const env = {
    AYUSHMA_CLOUD: '1',
    PGHOST: 'example.invalid',
    PGUSER: 'test',
    PGPASSWORD: 'fixture',
    PGDATABASE: 'test',
  }
  assert.throws(() => connection({ ...env, PGHOST: '' }))
  assert.throws(() => connection({ ...env, DATABASE_URL: 'postgresql://example.invalid' }))
  const config = connection(env)
  assert.deepEqual(config.ssl, { rejectUnauthorized: true })
  assert.equal(config.options, '-c search_path=ayushma')
  assert.equal(connection({}).options, undefined)
})
