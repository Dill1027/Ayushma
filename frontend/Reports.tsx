import { useState } from 'react'
import { label, money, options, today, Row } from '../shared'
import { useClinic, metrics, day, alerts, show, brand } from './common'
import { Download, Printer } from 'lucide-react'
import { Decimal } from 'decimal.js'
export function Chart({ end = today() }: { end?: string }) {
  const { data } = useClinic()
  const [measure, set] = useState('collected'),
    [period, change] = useState('Daily')
  const points = Array.from({ length: 7 }, (_, i) => {
    const d = day(end, (i - 6) * (period === 'Weekly' ? 7 : 1))
    const date = new Date(period === 'Monthly' ? end : d)
    if (period === 'Monthly') {
      date.setUTCDate(1)
      date.setUTCMonth(new Date(end).getUTCMonth() + i - 6)
    }
    const start = period === 'Weekly' ? day(d, -6) : date.toISOString().slice(0, 10)
    const stop = period === 'Monthly' ? start.slice(0, 7) + '-31' : d
    return {
      name: date.toLocaleDateString('en-GB', {
        timeZone: 'UTC',
        ...(period === 'Monthly'
          ? { month: 'short' as const }
          : period === 'Daily'
            ? { weekday: 'short' as const }
            : { day: 'numeric' as const, month: 'short' as const }),
      }),
      value: (metrics(data, start, stop).stats as any)[measure],
    }
  })
  const max = Math.max(1, ...points.map((p) => Math.abs(p.value)))
  return (
    <section className="panel">
      <div className="bar">
        <h3>Practice trends</h3>
        <select aria-label="Measure" value={measure} onChange={(e) => set(e.target.value)}>
          {[
            'collected',
            'billed',
            'expenses',
            'cashSurplus',
            'visits',
            'firstVisits',
            'returning',
          ].map((k) => (
            <option key={k} value={k}>
              {label(k)}
            </option>
          ))}
        </select>
        <select aria-label="Interval" onChange={(e) => change(e.target.value)}>
          {['Daily', 'Weekly', 'Monthly'].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="chart">
        {points.map((p, i) => (
          <div key={i}>
            <small>{+p.value.toFixed(2)}</small>
            <i
              style={{
                height: Math.max(2, (Math.abs(p.value) * 130) / max),
                background: p.value < 0 ? '#d34b63' : undefined,
              }}
            />
            <small>{p.name}</small>
          </div>
        ))}
      </div>
    </section>
  )
}
export function Reports() {
  const { data, settings } = useClinic(),
    now = today()
  const start = now.slice(0, 7) + '-01',
    prev = day(start, -1)
  const ranges: Record<string, string[]> = {
    Today: [now, now],
    Yesterday: [day(now, -1), day(now, -1)],
    'This week': [day(now, -((new Date(now).getUTCDay() + 6) % 7)), now],
    'This month': [start, now],
    'Last month': [prev.slice(0, 7) + '-01', prev],
    'This year': [now.slice(0, 4) + '-01-01', now],
  }
  const [range, set] = useState([start, now]),
    [patient, pick] = useState(''),
    [method, choose] = useState(''),
    [report, view] = useState('Financial summary'),
    [q, filter] = useState('')
  const [period, setPeriod] = useState('This month')
  const snapshot = ['Inventory', 'Low stock', 'Expiry', 'Follow-up'].includes(report)
  const invalid = !snapshot && (!range[0] || !range[1] || range[0] > range[1])
  const periodText = snapshot ? 'Current snapshot' : range.join(' – ')
  const { rows, stats, invoices } = metrics(data, range[0], range[1], patient, method)
  const a = alerts(data)
  const sources: Record<string, Row[]> = {
    Patients: rows('Patients'),
    Visits: rows('Visits'),
    Appointments: rows('Appointments'),
    Missed: rows('Appointments').filter((x) => x.status === 'Missed'),
    Payments: rows('Payments'),
    Refunds: rows('Refunds'),
    Expenses: rows('Expenses'),
    Outstanding: invoices.filter((x) => +x.balance),
    Inventory: data.Batches,
    'Low stock': a.lowStock,
    Expiry: a.expiry,
    'Follow-up': a.followUp,
  }
  let table: any[][] = [
    ['Metric', 'Value'],
    ...Object.entries(stats).map(([k, v]) => [label(k), +v.toFixed(2)]),
  ]
  if (sources[report]) {
    const cols: Record<string, string[]> = {
      Patients: ['name', 'phone'],
      Visits: ['patient', 'status', 'followUp'],
      Appointments: ['patient', 'provisionalName', 'time', 'status'],
      Missed: ['patient', 'provisionalName', 'time'],
      Payments: ['patient', 'method', 'amount'],
      Refunds: ['patient', 'method', 'amount'],
      Expenses: ['category', 'description', 'status', 'amount'],
      Outstanding: ['patient', 'total', 'balance'],
      Inventory: ['medicine', 'batch', 'remaining', 'cost', 'valuation'],
      'Low stock': ['name', 'category', 'stock', 'reorder'],
      Expiry: ['medicine', 'batch', 'expiry', 'remaining'],
      'Follow-up': ['patient', 'followUp'],
    }
    const keys = ['date', 'number', ...cols[report]]
    table = [
      keys.map(label),
      ...sources[report].map((x) =>
        keys.map((k) =>
          k === 'valuation'
            ? +(x.cost * x.remaining).toFixed(2)
            : ['total', 'balance', 'amount', 'remaining', 'stock', 'cost'].includes(k)
              ? +x[k]
              : show(data, k, x[k]),
        ),
      ),
    ]
  }
  if (['Treatment', 'Medicine'].includes(report)) {
    const grouped = new Map<string, number[]>()
    for (const x of invoices) {
      let before = new Decimal(0)
      for (const i of x.items) {
        const gross = new Decimal(i.quantity).mul(i.price).toDP(2)
        const part = (n: string, b: Decimal) =>
          +x.subtotal ? b.mul(n).div(x.subtotal).toDP(2) : new Decimal(0)
        const allocation = (n: string) => part(n, before.add(gross)).sub(part(n, before)).toNumber()
        if (i.category === report) {
          const values = grouped.get(i.name) || [0, 0]
          values[0] += allocation(x.total)
          values[1] += allocation(x.paid)
          grouped.set(i.name, values)
        }
        before = before.add(gross)
      }
    }
    table = [
      [report, 'Billed', 'Collected'],
      ...Array.from(grouped, ([name, v]) => [name, ...v.map((n) => +n.toFixed(2))]),
    ]
  }
  const body = table.slice(1).filter((r) => r.join(' ').toLowerCase().includes(q.toLowerCase()))
  const total = table[0].map((key, i) =>
    !i
      ? 'Total'
      : ['Amount', 'Total', 'Balance', 'Valuation', 'Billed', 'Collected'].includes(key)
        ? +body.reduce((n, r) => n + r[i], 0).toFixed(2)
        : '',
  )
  const output = [table[0], ...body, ...(total.some((x) => typeof x === 'number') ? [total] : [])]
  async function excel() {
    const write = (await import('write-excel-file/browser')).default
    await write(
      output.map((r, i) =>
        r.map((v) =>
          typeof v === 'number'
            ? { type: Number, value: v, format: '#,##0.00' }
            : { type: String, value: String(v), fontWeight: i ? undefined : 'bold' },
        ),
      ),
      { columns: table[0].map(() => ({ width: 25 })) },
    ).toFile('Ayushma-report.xlsx')
  }
  return (
    <>
      <section className="panel report-panel">
        <div className="report-filters noprint">
          <label>
            Report
            <select
              aria-label="Report"
              onChange={(e) => {
                view(e.target.value)
                choose('')
                pick('')
                filter('')
              }}
            >
              {['Financial summary', 'Treatment', 'Medicine', ...Object.keys(sources)].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          {!snapshot && (
            <>
              <label>
                Period
                <select
                  aria-label="Period"
                  value={period}
                  onChange={(e) => {
                    setPeriod(e.target.value)
                    set(ranges[e.target.value] || range)
                  }}
                >
                  {[...Object.keys(ranges), 'Custom'].map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              {range.map((v, i) => (
                <label key={i}>
                  {i ? 'To' : 'From'}
                  <input
                    type="date"
                    key={i}
                    value={v}
                    aria-label={i ? 'To' : 'From'}
                    onChange={(e) => {
                      setPeriod('Custom')
                      set(range.map((x, j) => (i === j ? e.target.value : x)))
                    }}
                  />
                </label>
              ))}
            </>
          )}
          {!snapshot && report !== 'Expenses' && (
            <label>
              Patient
              <select aria-label="Patient" value={patient} onChange={(e) => pick(e.target.value)}>
                <option value="">All patients</option>
                {data.Patients.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {['Payments', 'Refunds', 'Expenses'].includes(report) && (
            <label>
              Payment method
              <select aria-label="Method" value={method} onChange={(e) => choose(e.target.value)}>
                <option value="">All methods</option>
                {options.method.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            Search
            <input placeholder="Filter rows" value={q} onChange={(e) => filter(e.target.value)} />
          </label>
        </div>
        <div className="bar noprint report-actions">
          <button
            disabled={invalid}
            onClick={async () => {
              const { documentFile, download } = await import('./pdf')
              download(await documentFile(settings, report, periodText + ' · LKR', output, ''))
            }}
          >
            Download PDF
          </button>
          <button disabled={invalid} onClick={() => print()}>
            <Printer /> Print
          </button>
          <button disabled={invalid} onClick={excel}>
            <Download /> Excel
          </button>
        </div>
        <h3>
          <span className="print-only">{settings.clinicName || brand} · </span>
          {report}
        </h3>
        <p>{periodText} · LKR</p>
        {invalid ? (
          <p role="alert">Choose a valid start and end date.</p>
        ) : !body.length ? (
          <p className="empty">No matching records</p>
        ) : (
          <div className="scroll">
            <table className={table[0].length > 2 ? 'report-rows' : ''}>
              <tbody>
                {output.map((r, i) => (
                  <tr key={i}>
                    {r.map((v, j) =>
                      i ? (
                        <td data-label={table[0][j]} key={j}>
                          {typeof v === 'number'
                            ? report === 'Financial summary' &&
                              i >= 1 &&
                              [
                                'Patients',
                                'Visits',
                                'Registrations',
                                'Returning',
                                'First Visits',
                                'Appointments',
                                'Completed',
                              ].includes(r[0])
                              ? v
                              : money(v)
                            : v}
                        </td>
                      ) : (
                        <th key={j}>{v}</th>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="noprint">
        <Chart />
      </div>
    </>
  )
}
