import { useState } from 'react'
import { Row, label, today, money, fields, keys } from '../shared'
import { useClinic, title, find, show, brand, singular, day, sum } from './common'
import { Plus, Search, ChevronRight, Printer } from 'lucide-react'
export function List({ rows, compact = false }: { rows: Row[]; compact?: boolean }) {
  const { open, data } = useClinic()
  return (
    <div className="list">
      {!rows.length && <p className="empty">No records to display</p>}
      {rows.map((x) => {
        const p = find(data, 'patient', x.patient),
          name = p?.name || find(data, 'medicine', x.medicine)?.name || title(x)
        const state = x.state || x.status || x.action || x.method
        return (
          <button className="entry" key={x.id} onClick={() => open(x.kind, x)}>
            {x.time && x.kind === 'Appointments' ? (
              <strong className="time">{x.time}</strong>
            ) : (
              <span className="avatar">
                {name
                  .split(' ')
                  .slice(0, 2)
                  .map((a: string) => a[0])
                  .join('')}
              </span>
            )}
            <span className="grow" title={name}>
              <strong>{name}</strong>
              <small>
                {x.kind === 'Appointments'
                  ? x.type || x.reason || 'Appointment'
                  : x.kind === 'Patients'
                    ? x.number + ' · ' + (x.phone || 'No phone')
                    : x.kind === 'Visits'
                      ? x.complaint
                      : x.batch
                        ? 'Batch ' + x.batch
                        : x.number}
              </small>
            </span>
            {!compact && <span className="date">{x.date}</span>}
            {state && <span className={'pill ' + state}>{state}</span>}
            {(x.total || x.amount || x.price || x.stock) && (
              <strong className="entry-value">
                {x.stock != null ? x.stock + ' ' + x.unit : money(x.total || x.amount || x.price)}
              </strong>
            )}
            <ChevronRight />
          </button>
        )
      })}
    </div>
  )
}
export function Records({ k }: { k: string }) {
  const { data, open } = useClinic()
  const [q, search] = useState(''),
    [page, go] = useState(0),
    [date, setDate] = useState(today()),
    [period, periodSet] = useState('Upcoming'),
    [reverse, sort] = useState(false)
  const calendar = k === 'Appointments'
  const first =
    period === 'Week'
      ? day(date, -((new Date(date).getUTCDay() + 6) % 7))
      : period === 'Month'
        ? date.slice(0, 7) + '-01'
        : date
  const last =
    period === 'Week'
      ? day(first, 6)
      : period === 'Month'
        ? date.slice(0, 7) + '-31'
        : period === 'Upcoming'
          ? '9999'
          : date
  const rows = data[k]
    .filter(
      (x) =>
        (!calendar ||
          (x.date >= first &&
            x.date <= last &&
            (period !== 'Upcoming' || x.status === 'Scheduled'))) &&
        [
          ...Object.values(x),
          find(data, 'patient', x.patient)?.name,
          find(data, 'medicine', x.medicine)?.name,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort(
      (a, b) =>
        (calendar ? 1 : -1) *
        (reverse ? -1 : 1) *
        (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')),
    )
  const slice = rows.slice(page * 15, page * 15 + 15)
  return (
    <section className="panel records">
      <div className="bar record-tools">
        <div className="search">
          <Search />
          <input
            aria-label="Search"
            placeholder="Search records"
            value={q}
            onChange={(e) => {
              search(e.target.value)
              go(0)
            }}
          />
        </div>
        <button onClick={() => sort(!reverse)}>Date {reverse !== calendar ? '↑' : '↓'}</button>
        <button className="primary" onClick={() => open(k, calendar ? { date } : {}, true)}>
          <Plus /> New {singular(k).toLowerCase()}
        </button>
      </div>
      {calendar && (
        <div className="bar calendar-tools">
          <input
            type="date"
            aria-label="Calendar date"
            value={date}
            onChange={(e) => {
              if (e.target.value) {
                setDate(e.target.value)
                if (period === 'Upcoming') periodSet('Day')
              }
              go(0)
            }}
          />
          {['Day', 'Week', 'Month', 'Upcoming'].map((p) => (
            <button
              key={p}
              className={period === p ? 'active' : ''}
              onClick={() => {
                if (p === 'Upcoming') setDate(today())
                periodSet(p)
                go(0)
              }}
            >
              {p}
            </button>
          ))}
        </div>
      )}
      {calendar && ['Month', 'Week'].includes(period) && (
        <div className="calendar">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => (
            <strong key={x}>{x}</strong>
          ))}
          {Array.from(
            {
              length:
                period === 'Week'
                  ? 7
                  : new Date(Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0)).getUTCDate(),
            },
            (_, i) => {
              const current = day(first, i),
                count = rows.filter((x) => x.date === current).length
              return (
                <button
                  key={current}
                  style={
                    i === 0
                      ? { gridColumnStart: ((new Date(first).getUTCDay() + 6) % 7) + 1 }
                      : undefined
                  }
                  className={current === today() ? 'active' : ''}
                  onClick={() => {
                    setDate(current)
                    periodSet('Day')
                    go(0)
                  }}
                >
                  {+current.slice(-2)}
                  {count > 0 && <small>{count}</small>}
                </button>
              )
            },
          )}
        </div>
      )}
      {calendar && slice.length ? (
        Array.from(new Set(slice.map((x) => x.date))).map((d) => (
          <div key={d}>
            <h3>{d}</h3>
            <List compact rows={slice.filter((x) => x.date === d)} />
          </div>
        ))
      ) : (
        <List rows={slice} />
      )}
      <div className="bar pagination">
        <small>{rows.length} records</small>
        <button disabled={!page} onClick={() => go(page - 1)}>
          Previous
        </button>
        <button disabled={(page + 1) * 15 >= rows.length} onClick={() => go(page + 1)}>
          Next
        </button>
      </div>
    </section>
  )
}
export function Detail({ x }: { x: Row }) {
  const { data, settings: s, open } = useClinic()
  const k = x.kind,
    inv = k === 'Invoices',
    patient = k === 'Patients' ? x : find(data, 'patient', x.patient),
    p = patient?.id
  const [file, ready] = useState<File>()
  async function prepare() {
    const { documentFile, download } = await import('./pdf')
    const table = inv
      ? [
          ['Item', 'Quantity', 'Unit price', 'LKR'],
          ...items.map((i: any) => [
            i.name,
            simple ? '' : i.quantity + ' ' + i.unit,
            simple ? '' : +i.price,
            Math.round(i.quantity * i.price * 100) / 100,
          ]),
          ...['subtotal', 'reduction', 'total', 'credit', 'paid', 'balance'].map((a) => [
            a === 'reduction' ? 'Discount' : label(a),
            '',
            '',
            +x[a],
          ]),
        ]
      : [
          ['Field', 'Details'],
          ...[...keys(k), 'change']
            .filter((a) => x[a] != null)
            .flatMap(
              (a) =>
                show(data, a, x[a])
                  .match(/[\s\S]{1,450}/g)
                  ?.map((v, j) => [j ? '' : label(a), v]) || [],
            ),
        ]
    const result = await documentFile(
      s,
      singular(k) + ' · ' + x.number,
      x.date + (patient ? ' · ' + patient.name + ' · ' + patient.number : ''),
      table,
      k === 'Prescriptions'
        ? 'Doctor signature __________________'
        : inv
          ? s.footer || 'Thank you for visiting Ayushma.'
          : '',
    )
    ready(result)
    download(result)
  }
  const [simple, toggle] = useState(x.format === 'Simple')
  const edit =
    x.status === 'Draft' ||
    ['Patients', 'Appointments', 'Medicines', 'Suppliers', 'Treatments', 'Settings'].includes(k)
  const children = Object.values(data)
    .flat()
    .filter((r) =>
      k === 'Patients'
        ? r.patient === x.id
        : k === 'Visits'
          ? r.visit === x.id
          : inv
            ? r.invoice === x.id
            : k === 'Medicines'
              ? r.medicine === x.id
              : k === 'Expenses'
                ? r.expense === x.id
                : false,
    )
    .sort((a, b) => b.date.localeCompare(a.date))
  const actions: string[] =
    (
      {
        Patients: ['Visits', 'Appointments', 'Invoices', 'Documents'],
        Visits: [
          'Procedures',
          'Prescriptions',
          'Movements',
          'Invoices',
          'Documents',
          ...(x.status === 'Final' ? ['Amendments'] : []),
        ],
        Invoices: ['Paid', 'Unpaid', 'Partially paid'].includes(x.state)
          ? [
              ...(+x.balance > 0 ? ['Payments', 'Credits'] : []),
              ...(+x.paid > 0 ? ['Refunds'] : ['Cancellations']),
            ]
          : [],
        Medicines: ['Batches', 'Movements'],
        Expenses: ['Documents', ...(x.status === 'Final' ? ['Corrections'] : [])],
      } as any
    )[k] || []
  const age = x.dob
    ? +today().slice(0, 4) - x.dob.slice(0, 4) - (today().slice(5) < x.dob.slice(5) ? 1 : 0)
    : x.age
  const items =
    simple && inv
      ? ['Treatment', 'Medicine', 'Other'].map((category) => ({
          name: category,
          price: sum(
            x.items
              .filter((i: any) => i.category === category)
              .map((i: any) => ({ amount: Math.round(i.price * i.quantity * 100) / 100 })),
          ),
          quantity: 1,
        }))
      : x.items
  return (
    <>
      <div className="bar noprint detail-actions">
        {edit && <button onClick={() => open(k, x, true)}>Edit</button>}
        {actions.map((a) => (
          <button
            key={a}
            onClick={() => open(a, { patient: p, ...{ [singular(k).toLowerCase()]: x.id } }, true)}
          >
            + {singular(a)}
          </button>
        ))}
        {inv && (
          <button
            onClick={() => {
              ready(undefined)
              toggle(!simple)
            }}
          >
            {simple ? 'Detailed' : 'Simple'}
          </button>
        )}
        <button
          onClick={() => prepare().catch(() => alert('Unable to export. Use Print / Save PDF.'))}
        >
          Download PDF
        </button>
        {file && navigator.canShare?.({ files: [file] }) && (
          <button onClick={() => navigator.share({ files: [file] }).catch(() => {})}>
            Share PDF
          </button>
        )}
        <button onClick={() => print()}>
          <Printer /> Print / Save PDF
        </button>
        {inv && (
          <button
            onClick={() => {
              document.body.classList.add('thermal')
              print()
              document.body.classList.remove('thermal')
            }}
          >
            80 mm
          </button>
        )}
        {k === 'Documents' && <a href={'/api/v1/documents/' + x.id}>Download privately</a>}
      </div>
      <header className="printhead">
        <img src="/ayushma-192.png" width="44" />
        <div>
          <b>{s.clinicName || brand}</b>
          <br />
          {s.address} {s.phone}
          <br />
          {s.doctorName} {s.qualifications} {s.registration}
        </div>
      </header>
      <h2>
        {singular(k)} · {x.number}
      </h2>
      <p>
        {x.date} {patient && ' · ' + patient.name + ' · ' + patient.number}
      </p>
      {k === 'Patients' && (
        <h3>
          {age != null ? 'Age ' + age + ' · ' : ''}Outstanding LKR{' '}
          {money(
            sum(
              children.filter((r) => r.kind === 'Invoices' && r.status === 'Final'),
              'balance',
            ),
          )}
        </h3>
      )}
      {patient?.allergies && !inv && k !== 'Payments' && (
        <p role="alert">Allergies · {patient.allergies}</p>
      )}
      {inv ? (
        <>
          <table className="invoice-lines">
            <thead>
              <tr>
                <th>Item</th>
                {!simple && (
                  <>
                    <th>Qty</th>
                    <th>Price</th>
                  </>
                )}
                <th>LKR</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i: any, j: number) => (
                <tr key={j}>
                  <td>{i.name}</td>
                  {!simple && (
                    <>
                      <td data-label="Quantity">
                        {i.quantity} {i.unit}
                      </td>
                      <td data-label="Unit price">{money(i.price)}</td>
                    </>
                  )}
                  <td data-label="Total (LKR)">{money(i.price * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="totals">
            {['subtotal', 'reduction', 'total', 'credit', 'paid', 'balance', 'state'].map((a) => (
              <div key={a}>
                <dt>{a === 'reduction' ? 'Discount' : label(a)}</dt>
                <dd>{a === 'state' ? x.state : money(x[a])}</dd>
              </div>
            ))}
          </dl>
          <p>{s.footer || 'Thank you for visiting Ayushma.'}</p>
        </>
      ) : (
        <dl>
          {[...keys(k), 'remaining', 'stock', 'allocations', 'change']
            .filter((a) => x[a] != null)
            .map((a) => (
              <div key={a}>
                <dt>{label(a)}</dt>
                <dd>{show(data, a, x[a])}</dd>
              </div>
            ))}
        </dl>
      )}
      {k === 'Prescriptions' && <p>Doctor signature __________________</p>}
      {!!children.length && (
        <section className="noprint">
          <h3>History</h3>
          {children.map((r) => (
            <button key={r.id} className="entry" onClick={() => open(r.kind, r)}>
              {r.date} · {singular(r.kind)} · {r.number} {r.amount || r.state || r.complaint}
              <ChevronRight />
            </button>
          ))}
        </section>
      )}
    </>
  )
}
