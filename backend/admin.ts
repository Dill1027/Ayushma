import { db, transaction, hash } from './db'
import { readFileSync } from 'node:fs'
import { z } from 'zod'
const cmd = process.argv[2]
try {
  await transaction(async (c) => {
    if (cmd === 'migrate') {
      await c.query('select pg_advisory_xact_lock(994203)')
      if (process.env.AYUSHMA_CLOUD === '1' || process.env.AYUSHMA_SCHEMA === 'ayushma') {
        await c.query('create schema if not exists ayushma')
        await c.query('revoke all on schema ayushma from public')
        await c.query('set local search_path=ayushma')
      }
      await c.query(
        'create table if not exists schema_versions(version text primary key,applied timestamptz default now())',
      )
      for (const version of ['001', '002', '003']) {
        if ((await c.query('select 1 from schema_versions where version=$1', [version])).rowCount)
          continue
        await c.query(readFileSync('backend/' + version + '.sql', 'utf8'))
        await c.query('insert into schema_versions(version) values($1) on conflict do nothing', [
          version,
        ])
      }
      return
    }
    const email = z.email().parse(process.env.DOCTOR_EMAIL).toLowerCase()
    if (cmd === 'seed') {
      if (process.env.NODE_ENV !== 'development') throw Error('Development only')
      const { clinic } = (await c.query('select clinic from doctors where email=$1', [email]))
        .rows[0]
      const { seed } = await import('./seed')
      await seed(c, clinic)
      return
    }
    const pw = await hash(z.string().min(14).max(128).parse(process.env.DOCTOR_PASSWORD))
    if (cmd === 'create')
      await c.query(
        'with t as (insert into clinics default values returning id) insert into doctors(clinic,email,password) select id,$1,$2 from t',
        [email, pw],
      )
    else if (cmd === 'reset') {
      const r = await c.query('update doctors set password=$1 where email=$2 returning id', [
        pw,
        email,
      ])
      if (!r.rowCount) throw Error('Unknown account')
      await c.query('delete from sessions where doctor=$1', [r.rows[0].id])
    } else throw Error('Unknown command')
  })
} finally {
  await db.end()
}
