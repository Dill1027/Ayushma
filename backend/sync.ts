import { GoogleAuth } from 'google-auth-library'
import { z } from 'zod'
import { db, transaction } from './db'
import { publish, reports } from './sheets'

let stage = 'configuration'
try {
  const enabled = process.env.AYUSHMA_SHEETS_ENABLED === '1'
  const preview = process.argv.includes('--preview')
  if (!enabled && !preview) console.log('Google Sheets sync disabled.')
  else {
    const clinic = z.uuid().parse(process.env.AYUSHMA_CLINIC_ID)
    stage = 'database'
    await transaction(async (c) => {
      await c.query('set transaction isolation level repeatable read, read only')
      const lock = await c.query('select pg_try_advisory_xact_lock(hashtext($1)) as acquired', [
        'sheets/' + clinic,
      ])
      if (!lock.rows[0].acquired) throw Error('Busy')
      if (!(await c.query('select 1 from clinics where id=$1', [clinic])).rowCount)
        throw Error('Unknown clinic')
      const tables = await reports(c, clinic)
      for (const [name, rows] of Object.entries(tables)) console.log(name, rows.length - 1, 'rows')
      if (preview) return
      stage = 'destination'
      const id = z
        .string()
        .regex(/^[a-zA-Z0-9_-]{20,150}$/)
        .parse(process.env.AYUSHMA_SHEET_ID)
      const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/spreadsheets'] })
      const client = await auth.getClient()
      stage = 'Google Sheets sync or verification'
      await publish(id, clinic, tables, async (url, data) => {
        const result = await client.request({
          url,
          method: data ? 'POST' : 'GET',
          data,
          timeout: 30000,
          retry: false,
        })
        return result.data
      })
      console.log('Three report tabs verified.')
    })
  }
} catch {
  console.error(
    'Report job failed at ' +
      stage +
      '. Check configuration, permissions and report tab ownership.',
  )
  process.exitCode = 1
} finally {
  await db.end()
}
