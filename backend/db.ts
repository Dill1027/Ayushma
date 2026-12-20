import 'dotenv/config'
import pg from 'pg'
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { connection } from './connection'
export const db = new pg.Pool(connection(process.env))
export async function transaction<T>(fn: (c: pg.PoolClient) => Promise<T>) {
  const c = await db.connect()
  try {
    await c.query('begin')
    const out = await fn(c)
    await c.query('commit')
    return out
  } catch (e) {
    await c.query('rollback')
    throw e
  } finally {
    c.release()
  }
}
export async function hash(password: string, salt = randomBytes(16).toString('hex')) {
  const key = await new Promise<Buffer>((ok, fail) =>
    scrypt(password, salt, 64, { N: 65536, maxmem: 128 * 1024 * 1024 }, (e, b) =>
      e ? fail(e) : ok(b),
    ),
  )
  return salt + ':' + key.toString('hex')
}
export async function verify(password: string, value: string) {
  return timingSafeEqual(Buffer.from(await hash(password, value.split(':')[0])), Buffer.from(value))
}
