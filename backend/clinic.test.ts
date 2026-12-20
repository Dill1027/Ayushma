import 'dotenv/config'
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { bill } from './service'
import { today } from '../shared'
test('decimal rounding, discounts and invalid lines', () => {
  const items = [{ name: 'A', category: 'Other', quantity: '1.5', unit: 'g', price: '2.25' }]
  assert.equal(bill({ items, discountType: 'Percent', discount: 10 }).total, '3.04')
  assert.throws(() => bill({ items, discount: 4 }))
  assert.throws(() => bill({ items: [{ ...items[0], quantity: -1 }] }))
})
test('synthetic workflow', { skip: process.env.RUN_DB !== '1' }, async () => {
  assert.equal(process.env.NODE_ENV, 'development')
  const url = 'http://127.0.0.1:' + process.env.PORT + '/api/v1/'
  let cookie = ''
  async function call(path: string, data?: any, key = randomUUID(), status = 200) {
    const r = await fetch(url + path, {
      method: data ? (path.includes('/') ? 'PATCH' : 'POST') : 'GET',
      headers: {
        cookie,
        'Content-Type': 'application/json',
        'X-Clinic': '1',
        'Idempotency-Key': key,
      },
      body: JSON.stringify(data),
    })
    assert.equal(r.status, status, path + ' ' + r.status)
    if (r.headers.has('set-cookie')) cookie = r.headers.get('set-cookie')!.split(';')[0]
    return r.ok ? r.json() : null
  }
  await call('workspace', undefined, undefined, 401)
  await call('login', { email: process.env.DOCTOR_EMAIL, password: process.env.DOCTOR_PASSWORD })
  const patient = (await call('Patients', { name: 'Test ' + randomUUID(), status: 'Active' })).id
  const v = { patient, complaint: 'Example', prakriti: 'Test', status: 'Draft' }
  const visit = (await call('Visits', v)).id
  await call('Visits/' + visit, { ...v, status: 'Final', version: 1 })
  await call('Visits/' + visit, { ...v, version: 2 }, undefined, 422)
  await call('Amendments', { patient, visit, reason: 'Test', correction: 'Corrected' })
  await call('Documents', { patient, title: 'test', file: 'AAAA' }, undefined, 422)
  const medicine = (
    await call('Medicines', { name: 'Synthetic', unit: 'Grams', status: 'Active', price: 10 })
  ).id
  const batch = { medicine, quantity: 2, cost: 5, batch: '1', expiry: '2099-10-01' }
  await call('Batches', batch)
  await call('Batches', { ...batch, batch: '2', expiry: '2098-01-01' })
  const rx = await call('Prescriptions', {
    patient,
    visit,
    status: 'Final',
    items: [
      {
        name: 'Synthetic',
        medicine,
        quantity: 1,
        unit: 'Grams',
        dosage: 'Example',
        frequency: 'Example',
        duration: 'Example',
        instructions: 'Synthetic only',
      },
    ],
  })
  assert.ok(rx.id)
  const before = (await call('workspace')).data
  assert.equal(before.Medicines.find((x: any) => x.id === medicine).stock, '4')
  const treatment = (await call('Treatments', { name: 'Sample', price: 25, status: 'Active' })).id
  await call('Procedures', {
    patient,
    visit,
    treatment,
    price: 20,
    quantity: 1,
    overrideReason: 'Synthetic',
  })
  const expense = (
    await call('Expenses', {
      category: 'Rent',
      description: 'Synthetic',
      method: 'Cash',
      amount: 25,
      status: 'Final',
    })
  ).id
  await call('Corrections', { expense, reason: 'Example', amount: 20 })
  const move = { patient, visit, medicine, quantity: 3, action: 'Dispense', reason: 'Example' }
  const race = await Promise.allSettled([call('Movements', move), call('Movements', move)])
  assert.equal(race.filter((r) => r.status === 'fulfilled').length, 1)
  const key = randomUUID()
  await call('Movements', { ...move, quantity: 1 }, key)
  await call('Movements', { ...move, quantity: 1 }, key)
  const invoice = (
    await call('Invoices', {
      patient,
      visit,
      status: 'Final',
      items: [{ name: 'Example', category: 'Other', price: 10, unit: 'g', quantity: 4 }],
    })
  ).id
  const payment = { invoice, amount: 15, method: 'Cash' },
    pk = randomUUID()
  await call('Payments', payment, pk)
  await call('Payments', payment, pk)
  await call('Payments', { ...payment, amount: 30 })
  const data = async () => (await call('workspace')).data
  const a = await data()
  const first = a.Movements.find((x: any) => x.medicine === medicine && +x.quantity === 3)
    .allocations[0]
  assert.equal(
    first.batch,
    a.Batches.find((x: any) => x.medicine === medicine && x.batch === '2').number,
  )
  assert.equal(first.quantity, '2')
  assert.equal(a.Payments.find((x: any) => x.invoice === invoice).change, '5.00')
  assert.equal(a.Invoices.find((x: any) => x.id === invoice).state, 'Paid')
  assert.equal(a.Medicines.find((x: any) => x.id === medicine).stock, '0')
  await call('Refunds', { ...payment, reason: 'Example' })
  assert.equal((await data()).Invoices.find((x: any) => x.id === invoice).balance, '15.00')
  await call('Credits', { invoice, amount: 15, reason: 'Test' })
  assert.equal((await data()).Invoices.find((x: any) => x.id === invoice).state, 'Paid')
  const ap = {
    patient,
    visit,
    date: today(),
    time: '05:00',
    duration: 15,
    status: 'Scheduled',
    confirmOverlap: true,
  }
  await call('Appointments', ap)
  await call('Appointments', { ...ap, confirmOverlap: false }, undefined, 422)
  await call('logout', {})
})

test(
  'tenant isolation, MFA enrollment, expiry, password and private files',
  { skip: process.env.RUN_DB !== '1' },
  async () => {
    const { db, hash } = await import('./db')
    const { TOTP } = await import('otpauth')
    const email = randomUUID() + '@example.test',
      password = randomUUID()
    const { id, clinic } = (
      await db.query(
        'with t as (insert into clinics default values returning id) insert into doctors(clinic,email,password) select id,$1,$2 from t returning id,clinic',
        [email, await hash(password)],
      )
    ).rows[0]
    let cookie = 'sid=invalid'
    async function call(path: string, data?: any, status = 200) {
      const r = await fetch('http://127.0.0.1:' + process.env.PORT + '/api/v1/' + path, {
        method: data ? 'POST' : 'GET',
        headers: {
          cookie,
          'Content-Type': 'application/json',
          'X-Clinic': '1',
          'Idempotency-Key': randomUUID(),
        },
        body: JSON.stringify(data),
      })
      assert.equal(r.status, status, path)
      assert.equal(r.headers.get('cache-control'), 'no-store')
      if (r.headers.has('set-cookie')) cookie = r.headers.get('set-cookie')!.split(';')[0]
      return r
    }
    try {
      await call('workspace', undefined, 401)
      await call('login', { email, password })
      assert.equal((await (await call('workspace')).json()).data.Patients.length, 0)
      const patient = (
        await db.query("select id from records where kind='Patients' and clinic<>$1 limit 1", [
          clinic,
        ])
      ).rows[0].id
      await call('Visits', { patient, status: 'Draft', complaint: 'Example' }, 422)
      const own = (await (await call('Patients', { name: 'Synthetic', status: 'Active' })).json())
        .id
      const file = Buffer.from('%PDF-1.4\n%%EOF')
      const document = (
        await (
          await call('Documents', {
            patient: own,
            title: 'Synthetic',
            file: file.toString('base64'),
          })
        ).json()
      ).id
      assert.deepEqual(Buffer.from(await (await call('documents/' + document)).arrayBuffer()), file)
      await call('security', { password, action: 'setup' })
      const secret = (await db.query('select pending from doctors where id=$1', [id])).rows[0]
        .pending
      const code = () => new TOTP({ secret }).generate()
      await call('security', { password, action: 'confirm', code: code() })
      await call('workspace', undefined, 401)
      await call('login', { email, password }, 401)
      await call('login', { email, password, code: code() })
      await db.query("update sessions set seen=now()-interval '30 minutes' where doctor=$1", [id])
      await call('workspace', undefined, 401)
      await call('login', { email, password, code: code() })
      await call('security', {
        action: 'password',
        password,
        newPassword: randomUUID(),
        code: code(),
      })
      await call('workspace', undefined, 401)
    } finally {
      await db.end()
    }
  },
)
test('cash, valuation and operating profit reconcile', async () => {
  const { metrics } = await import('../frontend/common')
  const { fields } = await import('../shared')
  const rows: any = Object.fromEntries(Object.keys(fields).map((k) => [k, []]))
  function put(k: string, data: any) {
    rows[k].push({ ...data, date: today() })
  }
  put('Invoices', { total: '100', balance: '20', state: 'Partially paid' })
  put('Payments', { amount: '90' })
  put('Refunds', { amount: '10' })
  put('Batches', { amount: '50' })
  put('Expenses', { status: 'Final', amount: '10', id: 'rent' })
  put('Corrections', { expense: 'rent', amount: '15' })
  put('Movements', { cost: '20' })
  const { stats } = metrics(rows, today(), today())
  assert.equal(stats.collected, 80)
  assert.equal(stats.cashSurplus, 15)
  assert.equal(stats.estimatedProfit, 65)
  assert.equal(stats.outstanding, 20)
})
