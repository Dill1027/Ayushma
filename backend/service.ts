import { Decimal as D } from 'decimal.js'
import { z } from 'zod'
import type { PoolClient } from 'pg'
import { fields, links, options, statuses, today, Row } from '../shared'
export function check(ok: unknown, message = 'Invalid input'): asserts ok {
  if (!ok) throw new Error(message, { cause: 422 })
}
const price = z.coerce.string().regex(/^\d{1,9}(\.\d{1,2})?$/)
const quantity = z.coerce
  .string()
  .regex(/^\d{1,7}(\.\d{1,3})?$/)
  .refine((x) => +x > 0)
const text = z.string().trim().min(1).max(4000)
const item = z.strictObject({
  name: text,
  quantity,
  unit: text,
  price,
  category: z.enum(['Treatment', 'Medicine', 'Other']),
})
const rx = z.strictObject({
  name: text,
  medicine: z.uuid().optional(),
  quantity,
  unit: text,
  dosage: text,
  frequency: text,
  duration: text,
  instructions: z.string().max(2000),
})
export function bill(d: any) {
  const items = z.array(item).min(1).max(100).parse(d.items)
  const subtotal = items.reduce(
    (s, i) => s.plus(new D(i.price).times(i.quantity).toDP(2)),
    new D(0),
  )
  const discount = new D(price.parse(d.discount || 0))
  const reduction =
    d.discountType === 'Percent' ? subtotal.times(discount).div(100).toDP(2) : discount
  check(
    reduction.lte(subtotal) && (d.discountType !== 'Percent' || discount.lte(100)),
    'Discount exceeds subtotal',
  )
  return {
    items,
    subtotal: subtotal.toFixed(2),
    reduction: reduction.toFixed(2),
    total: subtotal.minus(reduction).toFixed(2),
  }
}
export async function read(c: PoolClient, clinic: string) {
  await c.query("select set_config('ayushma.clinic',$1,true)", [clinic])
  const rows = (
    await c.query(
      'select id,kind,number,version,data,created,updated from records where clinic=$1 order by created desc,number desc',
      [clinic],
    )
  ).rows
  const all: Record<string, Row[]> = Object.fromEntries(Object.keys(fields).map((k) => [k, []]))
  for (const { data, ...r } of rows) all[r.kind].push({ ...data, ...r })
  for (const i of all.Invoices) {
    const sum = (k: string) =>
      all[k].filter((x) => x.invoice === i.id).reduce((s, x) => s.plus(x.amount), new D(0))
    const paid = sum('Payments').minus(sum('Refunds')),
      credit = sum('Credits')
    const cancelled = all.Cancellations.some((x) => x.invoice === i.id)
    i.paid = paid.toFixed(2)
    i.credit = credit.toFixed(2)
    i.balance = cancelled ? '0.00' : new D(i.total).minus(paid).minus(credit).toFixed(2)
    i.state =
      i.status === 'Draft'
        ? 'Draft'
        : cancelled
          ? 'Cancelled'
          : +i.balance === 0
            ? 'Paid'
            : paid.gt(0)
              ? 'Partially paid'
              : 'Unpaid'
  }
  for (const m of all.Medicines)
    m.stock = all.Batches.filter((b) => b.medicine === m.id && b.expiry >= today())
      .reduce((s, b) => s.plus(b.remaining), new D(0))
      .toString()
  return all
}
export async function save(
  c: PoolClient,
  clinic: string,
  doctor: string,
  k: string,
  input: any,
  id?: string,
) {
  check(Object.hasOwn(fields, k))
  const { counters } = (
    await c.query('select counters from clinics where id=$1 for update', [clinic])
  ).rows[0]
  const all = await read(c, clinic)
  const find = (kind: string, v: string) => {
    const row = all[kind].find((x) => x.id === v)
    check(row, 'Record unavailable')
    return row
  }
  const old = id ? find(k, id) : null
  if (old) {
    check(input.version === old.version, 'Record changed. Reload before editing.')
    check(
      ['Patients', 'Treatments', 'Medicines', 'Settings', 'Suppliers', 'Appointments'].includes(
        k,
      ) || old.status === 'Draft',
      'Locked record',
    )
    await c.query(
      'insert into revisions select clinic,id,version,data from records where clinic=$1 and id=$2',
      [clinic, id],
    )
  }
  const d: any = { date: z.iso.date().parse(input.date || today()) }
  const refs: Record<string, Row> = {}
  let file
  for (const f of fields[k].split(' ')) {
    const key = f.replace(/\W/g, ''),
      v = input[key]
    if (key === 'status') {
      d.status = z.enum(statuses(k)).parse(v)
      continue
    }
    if (v == null || v === '') {
      check(!f.includes('*'), 'Required field ' + key)
      continue
    }
    if (key === 'items') continue
    if (key === 'file') {
      const b = Buffer.from(z.string().max(7000000).parse(v), 'base64')
      const mime =
        b.subarray(0, 5).toString() === '%PDF-'
          ? 'application/pdf'
          : b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
            ? 'image/png'
            : b.subarray(0, 3).toString('hex') === 'ffd8ff'
              ? 'image/jpeg'
              : ''
      check(mime && b.length <= 5242880, 'Expected PDF, PNG or JPEG under 5 MB')
      file = { b, mime }
      continue
    }
    if (links[key]) refs[key] = find(links[key], z.uuid().parse(v))
    const choices = options[key]
    d[key] = (
      choices
        ? z.enum(choices)
        : key === 'time'
          ? z.iso.time()
          : f.includes('@')
            ? z.iso.date()
            : f.includes('$')
              ? price
              : key === 'quantity'
                ? quantity
                : f.includes('#')
                  ? z.coerce.number().nonnegative().max(1e8)
                  : text
    ).parse(v)
  }
  if (d.name) check(d.name.length <= 160, 'Name exceeds 160 characters')
  if (d.age != null) check(Number.isInteger(d.age) && d.age <= 130, 'Check age')
  if (d.prefix)
    check(/^[A-Z0-9-]{1,12}$/.test(d.prefix), 'Use up to 12 uppercase letters, numbers or hyphens')
  if (k === 'Treatments')
    check(
      +(d.minimum || 0) <= +(d.maximum ?? d.price) &&
        +d.price >= +(d.minimum || 0) &&
        +d.price <= +(d.maximum ?? d.price),
      'Check price range',
    )
  if (refs.visit) check(refs.visit.patient === d.patient, 'Visit belongs to another patient')
  if (old && old.patient) check(old.patient === d.patient)
  if (k === 'Patients') check(!d.dob || d.dob <= today(), 'Future birth date')
  if (k === 'Documents')
    check(
      (d.patient && !d.expense) || (!d.patient && d.expense),
      'Choose either a patient or an expense',
    )
  if (k === 'Amendments') check(refs.visit.status === 'Final')
  if (k === 'Appointments') {
    check((d.patient || d.provisionalName) && d.duration > 0 && d.duration <= 1440)
    const start = (x: any) => Date.parse(x.date + 'T' + x.time + '+05:30') / 60000
    if (d.status === 'Scheduled' && !input.confirmOverlap)
      check(
        !all.Appointments.some(
          (a) =>
            a.id !== id &&
            a.status === 'Scheduled' &&
            start(a) < start(d) + d.duration &&
            start(d) < start(a) + a.duration,
        ),
        'Appointment overlap',
      )
  }
  if (k === 'Prescriptions') {
    d.items = z.array(rx).min(1).max(100).parse(input.items)
    for (const i of d.items) if (i.medicine) check(find('Medicines', i.medicine).name === i.name)
  }
  if (k === 'Procedures') {
    d.name = refs.treatment.name
    d.catalogPrice = refs.treatment.price
  }
  if (k === 'Invoices') Object.assign(d, bill({ ...d, items: input.items }))
  if (refs.invoice) {
    const i = refs.invoice
    check(!['Draft', 'Cancelled'].includes(i.state), 'Invoice unavailable')
    d.patient = i.patient
    if (k === 'Cancellations') check(+i.paid === 0, 'Refund payments first')
    else {
      const amount = new D(d.amount)
      check(amount.gt(0))
      if (k === 'Refunds') check(amount.lte(i.paid), 'Refund exceeds payments')
      else if (amount.gt(i.balance)) {
        check(
          k === 'Payments' && d.method === 'Cash' && +i.balance > 0,
          'Exceeds outstanding balance',
        )
        d.change = amount.minus(i.balance).toFixed(2)
        d.amount = i.balance
      }
    }
  }
  if (k === 'Expenses') check(+d.amount > 0)
  if (k === 'Corrections') check(refs.expense.status === 'Final')
  if (k === 'Batches') {
    check(refs.medicine.status === 'Active', 'Medicine archived')
    check(
      !all.Batches.some((b) => b.medicine === d.medicine && b.batch === d.batch),
      'Duplicate batch',
    )
    check(!d.manufactured || d.manufactured <= d.expiry)
    d.remaining = d.quantity
    d.amount = new D(d.cost).times(d.quantity).toFixed(2)
  }
  if (k === 'Movements') {
    check(
      refs.medicine.status === 'Active' || ['Damage', 'Expired', 'Remove'].includes(d.action),
      'Medicine archived',
    )
    let left = new D(d.quantity)
    const returning = d.action === 'Return'
    if (['Dispense', 'Sale', 'Consume'].includes(d.action))
      check(!d.batchRef, 'Leave batch empty for automatic allocation')
    if (returning) check(d.batchRef)
    d.allocations = []
    d.price = refs.medicine.price
    d.unit = refs.medicine.unit
    d.name = refs.medicine.name
    let cost = new D(0)
    for (const b of all.Batches.sort((a, b) => a.expiry.localeCompare(b.expiry))) {
      if (!left.gt(0) || b.medicine !== d.medicine || (d.batchRef && d.batchRef !== b.id)) continue
      if (b.expiry < today() && !['Damage', 'Expired', 'Remove'].includes(d.action)) continue
      if (d.action === 'Expired' && b.expiry >= today()) continue
      const take = D.min(left, returning ? new D(b.quantity).minus(b.remaining) : b.remaining)
      if (take.lte(0)) continue
      const delta = returning ? take.neg() : take
      await c.query(
        "update records set data=data||jsonb_build_object('remaining',$1::text),version=version+1,updated=now() where clinic=$2 and id=$3",
        [new D(b.remaining).minus(delta).toString(), clinic, b.id],
      )
      d.allocations.push({ batch: b.number, quantity: delta.toString() })
      left = left.minus(take)
      cost = cost.plus(delta.times(b.cost))
    }
    check(left.eq(0), 'Insufficient eligible stock or return capacity')
    d.cost = cost.toFixed(2)
  }
  if (old) {
    await c.query(
      'update records set data=$1,version=version+1,updated=now() where id=$2 and clinic=$3',
      [d, id, clinic],
    )
    return id!
  }
  const n = (counters[k] = (counters[k] || 0) + 1)
  await c.query('update clinics set counters=$1 where id=$2', [counters, clinic])
  const prefix =
    k === 'Patients'
      ? 'AYU'
      : k === 'Invoices'
        ? all.Settings[0]?.prefix || 'INV'
        : k.slice(0, 3).toUpperCase()
  const record = (
    await c.query('insert into records(clinic,kind,number,data) values($1,$2,$3,$4) returning id', [
      clinic,
      k,
      prefix + '-' + String(n).padStart(6, '0'),
      d,
    ])
  ).rows[0].id
  if (file)
    await c.query('insert into files values($1,$2,$3,$4)', [clinic, record, file.b, file.mime])
  return record
}
