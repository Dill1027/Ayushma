import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { plan, publish, reports } from './sheets'
import { db } from './db'
import { save } from './service'
import { today } from '../shared'
const table = { 'Ayushma Stock': [['Medicine'], ['=1+1']] }
test('Sheets request protects tabs and writes literal text, removing stale rows', () => {
  const clinic = randomUUID()
  const requests: any[] = plan([], table, clinic)
  const marker = requests[1].createDeveloperMetadata.developerMetadata
  const properties = requests[0].addSheet.properties
  properties.gridProperties.rowCount = 5
  const tab = { properties, developerMetadata: [marker] }
  assert.throws(() => plan([{ properties }], table, clinic))
  assert.throws(() => plan([tab], table, randomUUID()))
  const update: any[] = plan([tab], table, clinic)
  assert.equal(update[0].repeatCell.range.startRowIndex, 2)
  assert.deepEqual(update[1].updateCells.rows[1].values[0].userEnteredValue, {
    stringValue: '=1+1',
  })
})
test('Sheets readback rejects mismatched remote values', async () => {
  const mock = async (url: string) =>
    url.includes('batchGet') ? { valueRanges: [{ values: [] }] } : { sheets: [] }
  await assert.rejects(publish('mock', randomUUID(), table, mock), /Verification/)
})
test(
  'three reports reconcile with isolated synthetic ledger and exclude patient data',
  { skip: process.env.RUN_DB !== '1' },
  async () => {
    assert.equal(process.env.NODE_ENV, 'development')
    const client = await db.connect()
    try {
      await client.query('begin')
      const clinic = (await client.query('insert into clinics default values returning id')).rows[0]
        .id
      const add = (k: string, d: any) => save(client, clinic, '', k, d)
      const patient = await add('Patients', { name: 'Private Patient', status: 'Active' })
      const invoice = await add('Invoices', {
        patient,
        status: 'Final',
        items: [{ name: 'Test', category: 'Other', quantity: 1, unit: 'session', price: 200 }],
      })
      await add('Payments', { invoice, amount: 100.25, method: 'Cash' })
      await add('Refunds', { invoice, amount: 10.1, reason: 'Private', method: 'Cash' })
      const expense = await add('Expenses', {
        category: 'Rent',
        amount: 40,
        description: 'Private',
        status: 'Final',
        method: 'Cash',
      })
      await add('Corrections', { expense, amount: 35, reason: 'Private' })
      const medicine = await add('Medicines', {
        name: 'Oil',
        unit: 'Bottles',
        price: 15,
        reorder: 4,
        status: 'Active',
      })
      await add('Batches', { medicine, batch: 'A', quantity: 3, cost: 2, expiry: '2099-01-01' })
      await add('Batches', { medicine, batch: 'B', quantity: 2, cost: 3, expiry: '2020-01-01' })
      const result = await reports(client, clinic)
      assert.deepEqual(result['Ayushma Income'][1], [today(), 100.25, 10.1, 90.15])
      assert.deepEqual(result['Ayushma Expenses'][1], [today(), 35, 12, 47])
      assert.deepEqual(result['Ayushma Stock'][1].slice(1), [
        'Oil',
        'Bottles',
        3,
        4,
        'Low',
        '2099-01-01',
        2,
        today(),
      ])
      assert.ok(!JSON.stringify(result).includes('Private'))
      let writes = 0
      await publish('mock', clinic, result, async (url, body: any) => {
        if (body) {
          writes++
          assert.equal(body.requests.filter((r: any) => r.updateCells).length, 3)
        }
        return { sheets: [], valueRanges: Object.values(result).map((values) => ({ values })) }
      })
      assert.equal(writes, 1)
    } finally {
      await client.query('rollback')
      client.release()
      await db.end()
    }
  },
)
