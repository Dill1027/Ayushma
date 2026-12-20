import { createContext, useContext, useState } from 'react'
import { Row, links, label, money, fields, today } from '../shared'
import { Eye, EyeOff, ArrowRight, LockKeyhole } from 'lucide-react'
export type Data = Record<string, Row[]>
export const C = createContext<{
  data: Data
  settings: any
  open: (k: string, r?: any, edit?: boolean) => void
  refresh: () => Promise<void>
  workspace: any
  online: boolean
  notify: (message: string) => void
}>(null!)
export const useClinic = () => useContext(C)
export async function api(path: string, body?: any, key?: string, poll = false) {
  const r = await fetch('/api/v1/' + path, {
    method: body ? (path.includes('/') ? 'PATCH' : 'POST') : 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-Clinic': '1',
      ...(key ? { 'Idempotency-Key': key } : {}),
      ...(poll ? { 'X-Poll': '1' } : {}),
    },
    body: JSON.stringify(body),
  })
  if (r.status === 401) {
    window.dispatchEvent(new Event('locked'))
    throw Error('Check your email, password and authenticator code.')
  }
  if (!r.ok)
    throw Error(
      r.status === 429
        ? 'Too many requests. Try again later.'
        : (await r.json()).error || 'Request failed',
    )
  return r.json()
}
export const title = (x: any) =>
  x?.name || x?.provisionalName || x?.title || x?.description || x?.complaint || x?.number || '—'
export const find = (data: Data, k: string, id: string) =>
  data[links[k] || k]?.find((r) => r.id === id)
export function show(data: Data, key: string, v: any): string {
  if (links[key]) return title(find(data, key, v))
  if (Array.isArray(v))
    return v
      .map((i) =>
        Object.entries(i)
          .filter(([k]) => k !== 'medicine')
          .map(([k, x]) => label(k) + ' ' + x)
          .join(' · '),
      )
      .join('\n')
  return String(v ?? '')
}
export const singular = (k: string) =>
  k === 'Batches' ? 'Batch' : k === 'Settings' ? k : k.replace(/s$/, '')
export const brand = 'Ayushma Ayurveda Medical Center'
export function Logo() {
  return (
    <div className="logo">
      <img width="44" height="44" src="/ayushma-192.png" alt="" />
      <div>
        Ayushma<small>Ayurveda Medical Center</small>
      </div>
    </div>
  )
}
export function Login({ refresh }: { refresh: () => Promise<void> }) {
  const [visible, set] = useState(false),
    [error, msg] = useState(''),
    [busy, wait] = useState(false)
  return (
    <div className="login">
      <section className="art">
        <Logo />
        <div>
          <span className="eyebrow">CLINIC MANAGEMENT</span>
          <h1>
            Care rooted
            <br />
            in tradition.
          </h1>
          <p>
            Your patients, appointments and practice
            <br />
            records in one private workspace.
          </p>
        </div>
        <small>AYUSHMA &nbsp; / &nbsp; SRI LANKA</small>
        <Landscape />
      </section>
      <main>
        <Logo />
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            wait(true)
            try {
              await api('login', Object.fromEntries(new FormData(e.currentTarget)))
              await refresh()
            } catch (e: any) {
              msg(e.message)
            } finally {
              wait(false)
            }
          }}
        >
          <div className="tile">
            <LockKeyhole />
          </div>
          <h1>Welcome back</h1>
          <p>Sign in to your clinic workspace.</p>
          <label>
            Email address
            <input
              type="email"
              autoComplete="username"
              name="email"
              placeholder="Doctor’s email"
              required
            />
          </label>
          <label>
            Password
            <div className="password">
              <input
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                type={visible ? 'text' : 'password'}
                required
              />
              <button type="button" aria-label="Toggle password" onClick={() => set(!visible)}>
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          <label>
            Authenticator code <small>if enabled</small>
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="6-digit code"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="primary">
            {busy ? 'Signing in…' : 'Sign in'} <ArrowRight />
          </button>
          <details>
            <summary>Forgot password?</summary>Contact the clinic administrator for an
            identity-verified password reset.
          </details>
        </form>
      </main>
    </div>
  )
}
function Landscape() {
  return (
    <svg className="landscape" viewBox="0 0 600 570" aria-hidden="true">
      <defs>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffddbb" />
          <stop offset="1" stopColor="#d5a1c3" />
        </linearGradient>
      </defs>
      <circle cx="390" cy="300" r="104" fill="url(#sun)" />
      {[120, 140, 165, 195, 230].map((r) => (
        <circle key={r} cx="390" cy="300" r={r} fill="none" stroke="#fff" opacity=".16" />
      ))}
      {['#ab87c9', '#8963ae', '#664291', '#492b71', '#301950'].map((fill, i) => (
        <path
          key={i}
          fill={fill}
          d={
            'M0 ' +
            (280 + i * 44) +
            ' q140 ' +
            (i % 2 ? 150 : -70) +
            ' 315 25 T600 ' +
            (255 + i * 58) +
            ' V600H0Z'
          }
        />
      ))}
      {[0, 1, 2].map((n) => (
        <g
          key={n}
          transform={
            'translate(' +
            (n === 2 ? 620 : n * 100) +
            ' 580) scale(' +
            (n === 2 ? -1 : 1) +
            ' 1) rotate(' +
            (n * 17 - 7) +
            ')'
          }
          stroke="#dac8ed"
          opacity=".65"
          fill="none"
        >
          <path d="M0 0Q0 -150 160 -340" />
          {Array.from({ length: 9 }, (_, i) => (
            <g
              key={i}
              transform={
                'translate(' + i * i * 2.45 + ' ' + (-35 * i - 12) + ') rotate(' + i * 4 + ')'
              }
            >
              {[-1, 1].map((s) => (
                <g key={s} transform={'scale(' + s + ' 1)'}>
                  <path d="M0 0 Q15 -66 84 -75 Q68 -18 0 0Z" fill="#58337f" />
                  {[15, 30, 45, 60].map((a) => (
                    <path key={a} d={'M0 0 Q' + a + ' -40 84 -75'} />
                  ))}
                </g>
              ))}
            </g>
          ))}
        </g>
      ))}
    </svg>
  )
}
export const day = (date: string, n: number) =>
  new Date(+new Date(date) + n * 86400000).toISOString().slice(0, 10)
export const sum = (rows: Row[], key = 'amount') =>
  Math.round(rows.reduce((s, r) => s + Number(r[key] || 0), 0) * 100) / 100
export function metrics(data: Data, from = '', to = '9999', patient = '', method = '') {
  const rows = (k: string) =>
    data[k].filter(
      (x) =>
        x.date >= from &&
        x.date <= to &&
        (!patient || x.patient === patient || x.id === patient) &&
        (!method || x.method === method),
    )
  const invoices = rows('Invoices').filter((x) => !['Draft', 'Cancelled'].includes(x.state))
  const visits = rows('Visits').filter((x) => x.status === 'Final')
  const unique = new Set(visits.map((x) => x.patient))
  const returning = [...unique].filter((id) =>
    data.Visits.some((x) => x.patient === id && x.date < from && x.status === 'Final'),
  ).length
  const refunds = sum(rows('Refunds')),
    collected = sum(rows('Payments')) - refunds,
    billed = sum(invoices, 'total') - sum(rows('Credits'))
  const operating = sum(
    rows('Expenses')
      .filter((x) => x.status === 'Final')
      .map((x) => ({
        ...x,
        amount:
          data.Corrections.find((r) => r.expense === x.id && r.date <= to)?.amount ?? x.amount,
      })),
  )
  const expenses = operating + sum(rows('Batches')),
    cost = sum(rows('Movements'), 'cost')
  return {
    rows,
    invoices,
    stats: {
      collected,
      billed,
      outstanding: sum(invoices, 'balance'),
      refunds,
      expenses,
      operating,
      cost,
      cashSurplus: collected - expenses,
      estimatedProfit: billed - operating - cost,
      patients: unique.size,
      visits: visits.length,
      registrations: rows('Patients').length,
      returning,
      firstVisits: unique.size - returning,
      appointments: rows('Appointments').length,
      completed: rows('Appointments').filter((x) => x.status === 'Completed').length,
    },
  }
}
export function alerts(d: Data) {
  const now = today()
  return {
    lowStock: d.Medicines.filter((x) => x.status === 'Active' && +x.stock <= +(x.reorder || 0)),
    expiry: d.Batches.filter((x) => +x.remaining && x.expiry <= day(now, 30)),
    followUp: d.Visits.filter(
      (x) =>
        x.status === 'Final' &&
        x.followUp &&
        x.followUp <= now &&
        !d.Visits.some((v) => v.patient === x.patient && v.date > x.date && v.status === 'Final'),
    ),
  }
}
