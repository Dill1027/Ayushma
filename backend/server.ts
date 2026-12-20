import express from 'express'
import cookie from 'cookie-parser'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { randomUUID, randomBytes, createHash } from 'node:crypto'
import { TOTP, Secret } from 'otpauth'
import QRCode from 'qrcode'
import { z } from 'zod'
import { db, hash, verify, transaction } from './db'
import { check, read, save } from './service'
import { fields } from '../shared'
const app = express(),
  api = express.Router(),
  prod = process.env.NODE_ENV === 'production'
const digest = (v: string) => createHash('sha256').update(v).digest('hex')
const totp = (secret: string, email: string) =>
  new TOTP({ issuer: 'Ayushma', label: email, secret: Secret.fromBase32(secret) })
const valid = (s: string, email: string, code: string) =>
  /^\d{6}$/.test(code) && totp(s, email).validate({ token: code, window: 1 }) !== null
const dummy = await hash(randomUUID())
app.use(
  helmet({
    strictTransportSecurity: prod ? undefined : false,
    contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': prod ? [] : null } },
  }),
  cookie(),
)
app.get('/health', async (_, res) => {
  await db.query('select 1')
  res.json({ ok: true })
})
app.use('/api/v1', api)
api.use(
  (req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Request-ID': randomUUID() })
    if (req.method !== 'GET' && (!req.is('application/json') || req.get('X-Clinic') !== '1'))
      return res.sendStatus(403)
    next()
  },
  rateLimit({ limit: 300, windowMs: 60000 }),
  express.json({ limit: '8mb' }),
)
const limit = rateLimit({ limit: 10, windowMs: 600000, skipSuccessfulRequests: true })
api.post('/login', limit, async (req, res) => {
  const { email, password, code } = z
    .object({ email: z.email(), password: z.string().max(128), code: z.string().optional() })
    .parse(req.body)
  const u = (await db.query('select * from doctors where email=$1', [email.toLowerCase()])).rows[0]
  const ok =
    (await verify(password, u?.password || dummy)) &&
    u &&
    (!u.secret || valid(u.secret, email, code || ''))
  if (u)
    await db.query('insert into audit(clinic,doctor,action) values($1,$2,$3)', [
      u.clinic,
      u.id,
      ok ? 'Login' : 'Failed login',
    ])
  if (!ok) return res.sendStatus(401)
  const token = randomBytes(32).toString('hex')
  await db.query('insert into sessions(token,doctor) values($1,$2)', [digest(token), u.id])
  res
    .cookie('sid', token, { httpOnly: true, sameSite: 'strict', secure: prod, maxAge: 28800000 })
    .json({ ok: true })
})
api.use(async (req, res, next) => {
  const token = digest(req.cookies.sid || '')
  const u = (
    await db.query(
      "select d.* from sessions s join doctors d on s.doctor=d.id where token=$1 and started>now()-interval '8 hours' and seen>now()-interval '20 minutes'",
      [token],
    )
  ).rows[0]
  if (!u) return res.sendStatus(401)
  if (!req.get('X-Poll')) await db.query('update sessions set seen=now() where token=$1', [token])
  res.locals = { u, token }
  next()
})
api.post('/logout', async (_, res) => {
  await db.query('delete from sessions where token=$1', [res.locals.token])
  res.clearCookie('sid').json({ ok: true })
})
api.post('/security', limit, async (req, res) => {
  const { u } = res.locals,
    { password, action, code, newPassword } = req.body
  check(await verify(z.string().max(128).parse(password), u.password), 'Invalid credentials')
  if (u.secret) check(valid(u.secret, u.email, code), 'Invalid code')
  if (action === 'setup' && !u.secret) {
    const s = new Secret()
    await db.query('update doctors set pending=$1 where id=$2', [s.base32, u.id])
    return res.json({ qr: await QRCode.toDataURL(totp(s.base32, u.email).toString()) })
  }
  await transaction(async (c) => {
    if (action === 'confirm' && !u.secret && u.pending && valid(u.pending, u.email, code))
      await c.query('update doctors set secret=$1,pending=null where id=$2', [u.pending, u.id])
    else if (action === 'password')
      await c.query('update doctors set password=$1 where id=$2', [
        await hash(z.string().min(14).max(128).parse(newPassword)),
        u.id,
      ])
    else check(action === 'revoke', 'Invalid action or code')
    await c.query('delete from sessions where doctor=$1', [u.id])
    await c.query('insert into audit(clinic,doctor,action) values($1,$2,$3)', [
      u.clinic,
      u.id,
      action,
    ])
  })
  res.json({ ok: true })
})
api.get('/workspace', async (_, res) => {
  const { clinic, secret, email } = res.locals.u
  const data = await transaction((c) => read(c, clinic))
  const audit = (
    await db.query(
      'select at,action,doctor,record from audit where clinic=$1 order by at desc limit 100',
      [clinic],
    )
  ).rows
  res.json({ data, email, mfa: !!secret, audit })
})
api.get('/documents/:id', async (req, res) => {
  const f = (
    await transaction(async (c) => {
      await c.query("select set_config('ayushma.clinic',$1,true)", [res.locals.u.clinic])
      return c.query('select * from files where clinic=$1 and id=$2', [
        res.locals.u.clinic,
        z.uuid().parse(req.params.id),
      ])
    })
  ).rows[0]
  if (!f) return res.sendStatus(404)
  res
    .attachment('attachment.' + f.mime.split('/')[1])
    .type(f.mime)
    .send(f.content)
})
api.get('/:kind', async (req, res) => {
  const k = req.params.kind
  check(Object.hasOwn(fields, k))
  const { page, limit } = z
    .object({
      page: z.coerce.number().int().positive().default(1),
      limit: z.coerce.number().int().min(1).max(100).default(25),
    })
    .parse(req.query)
  const rows = (await transaction((c) => read(c, res.locals.u.clinic)))[k]
  res.json({ rows: rows.slice((page - 1) * limit, page * limit), total: rows.length })
})
api.post('/:kind', write)
api.patch('/:kind/:id', write)
async function write(req: express.Request, res: express.Response) {
  const { clinic, id } = res.locals.u,
    k = String(req.params.kind),
    key = z.uuid().parse(req.get('Idempotency-Key'))
  const result = await transaction(async (c) => {
    await c.query('select id from clinics where id=$1 for update', [clinic])
    const prev = (
      await c.query('select record from audit where clinic=$1 and request=$2', [clinic, key])
    ).rows[0]
    if (prev) return prev.record
    const record = await save(
      c,
      clinic,
      id,
      k,
      req.body,
      req.params.id ? z.uuid().parse(req.params.id) : undefined,
    )
    await c.query('insert into audit(clinic,doctor,action,record,request) values($1,$2,$3,$4,$5)', [
      clinic,
      id,
      req.method + ' ' + k,
      record,
      key,
    ])
    return record
  })
  res.json({ id: result })
}
app.use(express.static('frontend/dist'))
app.use(((e, req, res, next) => {
  const known = e.cause === 422
  const status =
    known || e instanceof z.ZodError
      ? 422
      : e.type === 'entity.too.large'
        ? 413
        : e.type === 'entity.parse.failed'
          ? 400
          : 500
  console.warn(JSON.stringify({ status, request: res.get('X-Request-ID') }))
  res.status(status).json({
    error: known
      ? e.message
      : status === 500
        ? 'Operation failed'
        : 'Check required fields and formats',
  })
}) as express.ErrorRequestHandler)
app.listen(Number(process.env.PORT || 4080), process.env.HOST || (prod ? '0.0.0.0' : '127.0.0.1'))
