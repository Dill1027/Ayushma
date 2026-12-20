import { createRoot } from 'react-dom/client'
import { useEffect, useState, useRef } from 'react'
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Leaf,
  Pill,
  ReceiptText,
  Package,
  Wallet,
  ChartColumn,
  Settings,
  LogOut,
  PanelLeft,
  Plus,
  ArrowUpRight,
  Stethoscope,
  Menu,
  WifiOff,
  X,
} from 'lucide-react'
import { today, money, label } from '../shared'
import { api, C, Login, Logo, useClinic, singular, alerts, metrics, brand } from './common'
import { Editor } from './Editor'
import { Records, Detail, List } from './Records'
import { Reports, Chart } from './Reports'
import '@fontsource-variable/inter'
import './style.css'
const groups: Record<string, string[]> = {
  Dashboard: [],
  Patients: ['Patients', 'Visits', 'Amendments', 'Documents'],
  Appointments: ['Appointments'],
  Treatments: ['Treatments', 'Procedures'],
  Prescriptions: ['Prescriptions'],
  'Billing & Payments': ['Invoices', 'Payments', 'Refunds', 'Credits', 'Cancellations'],
  'Medicine Inventory': ['Medicines', 'Batches', 'Movements', 'Suppliers'],
  Expenses: ['Expenses', 'Corrections'],
  Reports: [],
  Settings: [],
}
const pages = Object.keys(groups),
  icons = [
    LayoutDashboard,
    Users,
    CalendarDays,
    Leaf,
    Pill,
    ReceiptText,
    Package,
    Wallet,
    ChartColumn,
    Settings,
  ]
function Dashboard({ go }: { go: (i: number) => void }) {
  const { data, open } = useClinic(),
    now = today()
  const { stats: t, rows } = metrics(data, now, now),
    m = metrics(data, now.slice(0, 7) + '-01', now).stats
  const appointments = rows('Appointments').sort((a, b) => a.time.localeCompare(b.time))
  const upcoming = data.Appointments.filter((a) => a.status === 'Scheduled' && a.date >= now).sort(
    (a, b) => (a.date + a.time).localeCompare(b.date + b.time),
  )
  const a = alerts(data)
  return (
    <>
      <div className="metrics">
        {['Patients today', 'Appointments', 'Collected today', 'Total outstanding'].map(
          (name, i) => {
            const Icon = [Users, CalendarDays, Wallet, ReceiptText][i]
            return (
              <button key={name} className="panel metric" onClick={() => go([1, 2, 5, 5][i])}>
                <div className="bar">
                  <span className="tile">
                    <Icon />
                  </span>
                  {name}
                </div>
                <b>
                  {i > 1 && <small>LKR </small>}
                  {
                    [
                      t.patients,
                      t.appointments,
                      money(t.collected),
                      money(metrics(data).stats.outstanding),
                    ][i]
                  }
                </b>
                <small>
                  {
                    [
                      t.visits + ' visits · ' + t.registrations + ' registered',
                      t.completed + ' completed',
                      money(t.billed) + ' billed today',
                      money(t.outstanding) + ' from today',
                    ][i]
                  }
                </small>
              </button>
            )
          },
        )}
      </div>
      <section className="panel quick">
        <h3>Quick actions</h3>
        {[
          'Patients',
          'Visits',
          'Appointments',
          'Invoices',
          'Payments',
          'Expenses',
          'Medicines',
        ].map((k, i) => (
          <button key={k} onClick={() => open(k, {}, true)}>
            <Plus />
            {['Patient', 'Visit', 'Appointment', 'Invoice', 'Payment', 'Expense', 'Medicine'][i]}
          </button>
        ))}
      </section>
      <div className="columns">
        <Chart />
        <section className="panel">
          <div className="bar">
            <h3>Today’s schedule</h3>
            <button onClick={() => go(2)}>
              View all <ArrowUpRight />
            </button>
          </div>
          <List compact rows={appointments.slice(0, 4)} />
        </section>
      </div>
      <div className="columns">
        <section className="panel">
          <div className="bar">
            <h3>Recent visits</h3>
            <button onClick={() => go(1)}>
              Patients <ArrowUpRight />
            </button>
          </div>
          <List compact rows={data.Visits.slice(0, 5)} />
        </section>
        <section className="panel">
          <h3>Needs attention</h3>
          {Object.entries(a).map(([key, list]) => (
            <details key={key}>
              <summary>
                {label(key)} · {list.length}
              </summary>
              <List compact rows={list} />
            </details>
          ))}
          <details>
            <summary>Upcoming appointments · {upcoming.length}</summary>
            <List rows={upcoming} />
          </details>
        </section>
      </div>
      <div className="columns">
        <section className="panel">
          <h3>This month · LKR</h3>
          <dl>
            {['collected', 'billed', 'expenses', 'cashSurplus'].map((k) => (
              <div key={k}>
                <dt>{label(k)}</dt>
                <dd>{money((m as any)[k])}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel">
          <h3>Recent payments</h3>
          <List compact rows={data.Payments.slice(0, 4)} />
        </section>
      </div>
    </>
  )
}
function Preferences() {
  const { workspace: w, settings: s, open } = useClinic(),
    [qr, set] = useState(''),
    [error, msg] = useState('')
  return (
    <>
      <section className="panel">
        <h3>{s.clinicName || brand}</h3>
        <p>
          {s.doctorName && s.doctorName + ' · '}
          {w.email}
        </p>
        <button onClick={() => open('Settings', { clinicName: brand, ...s }, true)}>
          Edit clinic preferences
        </button>
      </section>
      <form
        className="panel security"
        onSubmit={async (e) => {
          e.preventDefault()
          const d = Object.fromEntries(new FormData(e.currentTarget))
          try {
            const r = await api('security', {
              ...d,
              action: (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value'),
            })
            if (r.qr) set(r.qr)
            else location.reload()
          } catch (e: any) {
            msg(e.message)
          }
        }}
      >
        <h3>Security · MFA {w.mfa ? 'enabled' : 'disabled'}</h3>
        {qr && <img src={qr} alt="Scan in your authenticator" />}
        <div className="grid">
          <label>
            Current password
            <input name="password" autoComplete="current-password" required type="password" />
          </label>
          <label>
            New password
            <input
              name="newPassword"
              autoComplete="new-password"
              placeholder="At least 14 characters"
              type="password"
              minLength={14}
            />
          </label>
          <label>
            Authenticator code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" />
          </label>
        </div>
        <div className="bar">
          <button value="password">Change password</button>
          {!w.mfa && (
            <button value={qr ? 'confirm' : 'setup'}>{qr ? 'Confirm code' : 'Set up MFA'}</button>
          )}
          <button value="revoke">Sign out everywhere</button>
        </div>
        {error && <p role="alert">{error}</p>}
      </form>
      <section className="panel">
        <h3>Recent activity</h3>
        {w.audit.map((a: any, i: number) => (
          <p key={i}>
            {new Date(a.at).toLocaleString('en-GB', { timeZone: 'Asia/Colombo' })} · {a.action}
          </p>
        ))}
      </section>
    </>
  )
}
function App() {
  const [w, set] = useState<any>(),
    [index, page] = useState(0),
    [tab, choose] = useState(''),
    [modal, show] = useState<any>(),
    [collapsed, toggle] = useState(false),
    [more, menu] = useState(false),
    [online, connect] = useState(navigator.onLine),
    [error, msg] = useState('')
  const dialog = useRef<HTMLDialogElement>(null),
    last = useRef(Date.now())
  const sequence = useRef(0)
  const [notice, notify] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => notify(''), 2800)
    return () => clearTimeout(timer)
  }, [notice])
  function lock() {
    sequence.current++
    notify('')
    set(null)
    show(null)
    page(0)
    menu(false)
  }
  async function refresh(poll = false) {
    const revision = ++sequence.current
    try {
      const data = await api('workspace', undefined, undefined, poll)
      if (sequence.current !== revision) return
      set(data)
      msg('')
    } catch (e: any) {
      if (!e.message.startsWith('Check your')) msg('Connection unavailable. Please retry.')
    }
  }
  useEffect(() => {
    const changed = () => connect(navigator.onLine),
      activity = () => {
        last.current = Date.now()
      }
    window.addEventListener('locked', lock)
    for (const event of ['click', 'keydown']) window.addEventListener(event, activity)
    for (const event of ['online', 'offline']) window.addEventListener(event, changed)
    refresh()
    if ('serviceWorker' in navigator)
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        reg.onupdatefound = () => {
          if (navigator.serviceWorker.controller)
            msg('Update available. Close all clinic tabs and reopen.')
        }
      })
  }, [])
  useEffect(() => {
    if (!w) return
    const timer = setInterval(() => {
      if (Date.now() - last.current >= 1200000) {
        lock()
        api('logout', {}).catch(() => {})
      } else if (navigator.onLine && !document.hidden) refresh(Date.now() - last.current > 30000)
    }, 30000)
    return () => clearInterval(timer)
  }, [!!w])
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal()
      dialog.current?.scrollTo(0, 0)
      dialog.current?.querySelector<HTMLElement>('#dialog-heading')?.focus({ preventScroll: true })
    } else dialog.current?.close()
  }, [modal])
  useEffect(() => {
    if (!more) return
    const closeWide = () => {
      if (window.innerWidth > 900) menu(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') menu(false)
    }
    window.addEventListener('resize', closeWide)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('resize', closeWide)
      window.removeEventListener('keydown', escape)
    }
  }, [more])
  const go = (i: number) => {
    page(i)
    choose(groups[pages[i]][0])
    menu(false)
    window.scrollTo(0, 0)
  }
  const open = (k: string, row: any = {}, edit = false) => {
    notify('')
    show({ k, row, edit })
  }
  if (!w)
    return w === null ? (
      <Login refresh={refresh} />
    ) : (
      <div className="empty">
        {error || 'Opening your clinic…'}
        {error && <button onClick={() => refresh()}>Retry</button>}
      </div>
    )
  const name = pages[index],
    settings = w.data.Settings[0] || {},
    date = new Date().toLocaleDateString('en-GB', {
      timeZone: 'Asia/Colombo',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  const x = modal && w.data[modal.k].find((r: any) => r.id === modal.row.id)
  return (
    <C.Provider value={{ data: w.data, settings, open, refresh, workspace: w, online, notify }}>
      <div className={'app ' + (collapsed ? 'collapsed ' : '') + (more ? 'more' : '')}>
        <aside>
          <Logo />
          <nav aria-label="Clinic navigation">
            {pages.map((p, i) => {
              const Icon = icons[i]
              return (
                <button
                  title={p}
                  aria-current={index === i ? 'page' : undefined}
                  className={index === i ? 'active' : ''}
                  key={p}
                  onClick={() => go(i)}
                >
                  <Icon />
                  <span>{p}</span>
                </button>
              )
            })}
          </nav>
          <button
            onClick={async () => {
              lock()
              try {
                await api('logout', {})
              } catch {
                alert('Offline. Close this browser and revoke sessions when online.')
              }
            }}
          >
            <LogOut />
            <span>Sign out</span>
          </button>
        </aside>
        <main inert={more}>
          <header className="top">
            <button
              aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
              aria-expanded={!collapsed}
              onClick={() => toggle(!collapsed)}
            >
              <PanelLeft />
            </button>
            <Logo />
            <small>{date}</small>
            <span className="grow" />
            <button onClick={() => go(9)}>
              <span className="tile">
                <Stethoscope />
              </span>
              {settings.doctorName || 'Doctor'}
            </button>
          </header>
          <article>
            {!online && (
              <p role="alert">
                <WifiOff /> Offline · Saving disabled
              </p>
            )}
            {error && (
              <p role="alert">
                {error}
                <button onClick={() => refresh()}>Retry</button>
              </p>
            )}
            <div className="heading">
              <div>
                <h1>{name}</h1>
                <small>
                  {index === 0
                    ? 'Here’s your clinic overview for today.'
                    : settings.clinicName || brand}
                </small>
              </div>
              {index === 0 && (
                <button className="primary" onClick={() => open('Patients', {}, true)}>
                  <Plus /> Register patient
                </button>
              )}
            </div>
            {groups[name].length > 1 && (
              <div className="tabs">
                {groups[name].map((k) => (
                  <button key={k} onClick={() => choose(k)} className={tab === k ? 'active' : ''}>
                    {k}
                  </button>
                ))}
              </div>
            )}
            {index === 0 ? (
              <Dashboard go={go} />
            ) : index === 8 ? (
              <Reports />
            ) : index === 9 ? (
              <Preferences />
            ) : (
              <Records key={tab} k={tab} />
            )}
          </article>
        </main>
        <nav className="mobile" aria-label="Mobile navigation">
          {[0, 1, 2, 5, 10].map((i, j) => {
            const Icon = icons[i] || Menu
            return (
              <button
                key={i}
                aria-expanded={i === 10 ? more : undefined}
                className={
                  (i === 10 ? more || ![0, 1, 2, 5].includes(index) : !more && index === i)
                    ? 'active'
                    : ''
                }
                onClick={() => (i === 10 ? menu(!more) : go(i))}
              >
                <Icon />
                {['Home', 'Patients', 'Bookings', 'Billing', 'More'][j]}
              </button>
            )
          })}
        </nav>
      </div>
      {notice && !modal && (
        <div className="notice noprint" role="status">
          {notice}
        </div>
      )}
      <dialog aria-labelledby="dialog-heading" ref={dialog} onCancel={() => show(null)}>
        {modal && (
          <div key={modal.k + modal.row.id + modal.edit}>
            <div className="bar noprint dialog-title">
              <h2 tabIndex={-1} id="dialog-heading">
                {modal.edit
                  ? modal.k === 'Settings'
                    ? 'Clinic preferences'
                    : (x ? 'Edit ' : 'New ') + singular(modal.k)
                  : 'Record details'}
              </h2>
              <button aria-label="Close" onClick={() => show(null)}>
                <X />
              </button>
            </div>
            {notice && !modal.edit && (
              <div className="saved noprint" role="status">
                {notice}
              </div>
            )}
            {modal.edit ? (
              <Editor k={modal.k} row={modal.row} close={() => show(null)} />
            ) : (
              x && <Detail x={x} />
            )}
          </div>
        )}
      </dialog>
    </C.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
