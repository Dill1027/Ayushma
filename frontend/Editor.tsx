import { Fragment } from 'react'
import { useState, useRef } from 'react'
import { fields, options, links, label, statuses, today, money } from '../shared'
import { api, useClinic, find, title, singular, show } from './common'
import { Plus, Trash2 } from 'lucide-react'
const categories = [
  'Treatment supplies',
  'Rent',
  'Electricity',
  'Water',
  'Transport',
  'Equipment',
  'Marketing',
  'Maintenance',
  'Other expenses',
]
export function Editor({ k, row, close }: { k: string; row: any; close: () => void }) {
  const { data, settings, online, refresh, open, notify } = useClinic()
  const charges = (id: string) =>
    [...data.Procedures, ...data.Movements.filter((m) => ['Dispense', 'Sale'].includes(m.action))]
      .filter((r) => r.visit === id)
      .map((r) => ({
        name: r.name,
        quantity: r.quantity,
        unit: r.unit || 'session',
        price: r.price,
        category: r.medicine ? 'Medicine' : 'Treatment',
      }))
  const [d, set] = useState<any>({
    date: today(),
    status: statuses(k)[0],
    quantity: 1,
    method: settings.method || 'Cash',
    format: settings.format || 'Detailed',
    discountType: 'Fixed',
    ...(k === 'Appointments' ? { duration: settings.duration || 30 } : {}),
    items: k === 'Invoices' && row.visit ? charges(row.visit) : [],
    ...row,
  })
  const [error, msg] = useState(''),
    [busy, wait] = useState(false)
  const key = useRef(crypto.randomUUID())
  const change = (a: any) => {
    key.current = crypto.randomUUID()
    set({ ...d, ...a })
  }
  const rx = k === 'Prescriptions'
  function update(name: string, value: any) {
    const patch: any = { [name]: value }
    if (name === 'treatment') patch.price = find(data, name, value)?.price
    if (name === 'medicine') {
      patch.cost = find(data, name, value)?.cost
      patch.batchRef = ''
    }
    if (name === 'patient') {
      patch.visit = ''
      if (k === 'Invoices' && d.visit) patch.items = []
    }
    if (name === 'visit' && value && k === 'Invoices') {
      const imported = charges(value)
      if (!d.items.length || confirm('Replace invoice items with visit charges?'))
        patch.items = imported
    }
    change(patch)
  }
  function input(f: string) {
    const name = f.replace(/\W/g, ''),
      value = d[name] ?? '',
      required = f.includes('*')
    const props = { value, required, onChange: (e: any) => update(name, e.target.value) }
    const choices = name === 'status' ? statuses(k) : options[name]
    const hints =
      name === 'category'
        ? k === 'Expenses'
          ? categories
          : (k === 'Medicines' ? settings.medicineCategories : settings.treatmentCategories)?.split(
              ',',
            )
        : fields.Visits.split(' ').slice(27).includes(name)
          ? settings.assessmentOptions?.split(',')
          : null
    if (name === 'items')
      return (
        <div key={f} className="wide lines">
          {d.items.map((item: any, i: number) => (
            <section key={i} className="grid">
              {rx && (
                <label>
                  Inventory medicine
                  <select
                    value={item.medicine || ''}
                    onChange={(e) => {
                      const m = find(data, 'medicine', e.target.value)
                      change({
                        items: d.items.map((x: any, j: number) =>
                          i !== j
                            ? x
                            : {
                                ...item,
                                medicine: m?.id,
                                name: m?.name || '',
                                unit: m?.unit || '',
                              },
                        ),
                      })
                    }}
                  >
                    <option value="">External</option>
                    {data.Medicines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {(rx
                ? 'name dosage frequency duration quantity unit instructions'
                : 'category name quantity unit price'
              )
                .split(' ')
                .map((a) => {
                  const attr = {
                    required: a !== 'instructions',
                    value: item[a] ?? '',
                    onChange: (e: any) =>
                      change({
                        items: d.items.map((x: any, j: number) =>
                          i === j ? { ...x, [a]: e.target.value } : x,
                        ),
                      }),
                  }
                  return (
                    <label key={a}>
                      {label(a)}
                      {a === 'category' ? (
                        <select {...attr}>
                          {['Treatment', 'Medicine', 'Other'].map((x) => (
                            <option key={x}>{x}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          {...attr}
                          readOnly={a === 'name' && !!item.medicine}
                          type={['price', 'quantity'].includes(a) ? 'number' : 'text'}
                          min={a === 'price' ? 0 : 0.001}
                          step={a === 'price' ? 0.01 : 0.001}
                        />
                      )}
                    </label>
                  )
                })}
              <button
                type="button"
                onClick={() => change({ items: d.items.filter((_: any, j: number) => i !== j) })}
              >
                <Trash2 /> Remove
              </button>
            </section>
          ))}
          <button
            type="button"
            onClick={() =>
              change({
                items: [
                  ...d.items,
                  rx
                    ? { instructions: '', quantity: 1 }
                    : { category: 'Treatment', quantity: 1, unit: 'session' },
                ],
              })
            }
          >
            <Plus /> Add {rx ? 'medicine' : 'item'}
          </button>
          {!rx && (
            <strong>
              {' '}
              Subtotal · LKR{' '}
              {money(d.items.reduce((s: number, x: any) => s + x.quantity * (x.price || 0), 0))}
            </strong>
          )}
        </div>
      )
    const linked = links[name]
    const headings: Record<string, string> =
      k === 'Visits'
        ? {
            complaint: 'Clinical history',
            findings: 'Examination',
            diagnosis: 'Diagnosis and care',
            followUp: 'Follow-up',
          }
        : k === 'Settings'
          ? {
              clinicName: 'Clinic information',
              doctorName: 'Doctor information',
              prefix: 'Billing',
              duration: 'Clinical preferences',
              privacy: 'Privacy and retention',
            }
          : {}

    return (
      <Fragment key={name}>
        {headings[name] && <h3 className="wide section-label">{headings[name]}</h3>}
        <label className={f.includes('~') ? 'wide' : ''}>
          {(
            {
              age: 'Estimated age',
              dob: 'Date of birth',
              batchRef: 'Batch (leave blank for dispensing)',
              cost: 'Unit purchase cost',
              amount: k === 'Corrections' ? 'Replacement amount' : 'Amount',
              assessmentOptions: 'Assessment options (comma separated)',
            } as any
          )[name] || label(name)}
          {required ? ' *' : ''}
          {linked ? (
            <select {...props}>
              <option value="">Select {label(name)}</option>
              {data[linked]
                .filter((x) => {
                  if (name === 'visit')
                    return x.patient === d.patient && (k !== 'Amendments' || x.status === 'Final')
                  if (name === 'batchRef') return x.medicine === d.medicine
                  if (name === 'expense' && k === 'Corrections') return x.status === 'Final'
                  if (name === 'invoice')
                    return (
                      !['Draft', 'Cancelled'].includes(x.state) &&
                      (k === 'Refunds'
                        ? +x.paid > 0
                        : k === 'Cancellations'
                          ? +x.paid === 0
                          : +x.balance > 0)
                    )
                  return true
                })
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.number} ·{' '}
                    {x.name || x.complaint || x.batch || show(data, 'patient', x.patient)}{' '}
                    {x.balance && ' · ' + money(x.balance)}
                  </option>
                ))}
            </select>
          ) : choices ? (
            <select {...props}>
              {!value && <option value="">Choose…</option>}
              {choices.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ) : name === 'file' ? (
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              required
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                if (file.size > 5242880) {
                  msg('Maximum size is 5 MB')
                  e.target.value = ''
                  return
                }
                const reader = new FileReader()
                reader.onload = () =>
                  set((prev: any) => ({ ...prev, file: String(reader.result).split(',')[1] }))
                reader.readAsDataURL(file)
              }}
            />
          ) : f.includes('~') ? (
            <textarea {...props} />
          ) : (
            <>
              <input
                {...props}
                list={hints ? name : undefined}
                type={
                  f.includes('@')
                    ? 'date'
                    : name === 'time'
                      ? 'time'
                      : /[#$]/.test(f)
                        ? 'number'
                        : 'text'
                }
                min={0}
                step={f.includes('$') ? 0.01 : 'any'}
              />
              {hints && (
                <datalist id={name}>
                  {hints.map((x: string) => (
                    <option key={x} value={x.trim()} />
                  ))}
                </datalist>
              )}
            </>
          )}
        </label>
      </Fragment>
    )
  }
  async function save(overlap = false) {
    wait(true)
    msg('')
    try {
      const r = await api(
        k + (row.id ? '/' + row.id : ''),
        { ...d, confirmOverlap: overlap },
        key.current,
      )
      await refresh()
      close()
      if (['Patients', 'Invoices', 'Visits', 'Payments', 'Prescriptions'].includes(k))
        open(k, { id: r.id })
      notify(singular(k) + ' saved')
    } catch (e: any) {
      if (e.message === 'Appointment overlap' && confirm('Appointments overlap. Book anyway?'))
        return void save(true)
      msg(e.message)
    } finally {
      wait(false)
    }
  }
  const parts = fields[k].split(' '),
    split = parts.indexOf('prakriti')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (
          k === 'Invoices' &&
          d.visit &&
          data.Invoices.some(
            (i) => i.id !== d.id && i.visit === d.visit && i.state !== 'Cancelled',
          ) &&
          !confirm('This visit already has an invoice. Create another?')
        )
          return
        if (
          k === 'Patients' &&
          data.Patients.some(
            (p) =>
              p.id !== d.id &&
              (p.name.toLowerCase() === d.name.trim().toLowerCase() ||
                (d.phone && p.phone === d.phone)),
          ) &&
          !confirm('Similar patient found. Continue?')
        )
          return
        if (['Invoices', 'Prescriptions'].includes(k) && !d.items.length) {
          msg(rx ? 'Add a medicine before saving.' : 'Add an invoice item before saving.')
          return
        }
        if (d.status === 'Final' && !confirm('Finalize and lock this record?')) return
        save()
      }}
    >
      {find(data, 'patient', d.patient)?.allergies && (
        <p role="alert">Allergies · {find(data, 'patient', d.patient)?.allergies}</p>
      )}
      <div className="grid">
        {k !== 'Settings' && input('date@*')}
        {(split < 0 ? parts : parts.slice(0, split)).map(input)}
        {split >= 0 && (
          <>
            <h3 className="wide">Ayurveda assessment</h3>
            {parts.slice(split).map(input)}
          </>
        )}
      </div>
      <footer>
        {(!online || error) && (
          <span role="alert">{online ? error : 'Offline · Reconnect to save'}</span>
        )}
        <button type="button" onClick={close}>
          Cancel
        </button>
        <button className="primary" disabled={busy || !online}>
          {busy ? 'Saving…' : 'Save ' + singular(k).toLowerCase()}
        </button>
      </footer>
    </form>
  )
}
