import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { OAuth2Client } from 'google-auth-library'

const minute = 60_000
const sessionAge = 30 * 24 * 60 * minute
const maxReferenceBytes = 10 * 1024 * 1024
const token = () => randomBytes(32).toString('base64url')
const digest = value => createHash('sha256').update(value).digest('hex')
const cleanEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : ''
const validEmail = email => email.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
const validToken = value => /^[\w-]{43}$/.test(value || '')
const messageId = value => typeof value === 'string' && /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(value)
const guestKey = value => typeof value === 'string' && /^[\da-f]{64}$/.test(value)
const cookieValue = (request, name) => (request.headers.cookie || '').split(/;\s*/)
  .find(pair => pair.startsWith(`${name}=`))?.slice(name.length + 1)

function referenceType(bytes) {
  if (bytes.length < 16) return null
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'image/png'
  if (bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return 'image/jpeg'
  const signature = bytes.toString('latin1', 0, 12)
  if (signature.startsWith('GIF87a') || signature.startsWith('GIF89a')) return 'image/gif'
  if (signature.startsWith('RIFF') && signature.endsWith('WEBP')) return 'image/webp'
  if (signature.startsWith('BM') && bytes.readUInt32LE(2) === bytes.length) return 'image/bmp'
  if (signature.slice(4) === 'ftypavif' || signature.slice(4) === 'ftypavis') return 'image/avif'
  return null
}

export function createAccountRoutes({ dataDir, port, sendJson, sendRateLimit, allowRequest, env = process.env, fetcher = fetch }) {
  const host = env.RAILWAY_PUBLIC_DOMAIN ? `https://${env.RAILWAY_PUBLIC_DOMAIN}` : `http://localhost:${port}`
  const origin = new URL(env.SITE_ORIGIN || host).origin
  const secure = origin.startsWith('https:')
  const cookieName = name => `${secure ? '__Host-' : ''}shughost_${name}`
  const redirectUri = `${origin}/api/auth/google/callback`
  const google = env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? new OAuth2Client(env.GOOGLE_CLIENT_ID, env.GOOGLE_CLIENT_SECRET, redirectUri) : null
  const emailEnabled = Boolean(env.RESEND_API_KEY && env.AUTH_EMAIL_FROM)
  const adminEmail = cleanEmail(env.SITE_ADMIN_EMAIL)
  const directTelegram = /^\d+:[\w-]+$/.test(env.TELEGRAM_BOT_TOKEN || '') && /^[1-9]\d*$/.test(env.TELEGRAM_CHAT_ID || '')
  const relay = env.TELEGRAM_RELAY_URL && env.TELEGRAM_RELAY_SECRET ? new URL(env.TELEGRAM_RELAY_URL) : null
  const telegramEnabled = directTelegram || relay?.protocol === 'https:'
  const db = new DatabaseSync(join(dataDir, 'site-accounts.sqlite'))
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL, google_sub TEXT UNIQUE);
    CREATE UNIQUE INDEX IF NOT EXISTS email_accounts ON users(email) WHERE google_sub IS NULL;
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS email_links (token TEXT PRIMARY KEY, email TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS email_links_email ON email_links(email);
    CREATE TABLE IF NOT EXISTS google_flows (state TEXT PRIMARY KEY, verifier TEXT NOT NULL, nonce TEXT NOT NULL, expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS contact_threads (
      id TEXT PRIMARY KEY, sender TEXT NOT NULL, request_id TEXT NOT NULL, user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      guest_hash TEXT, email TEXT NOT NULL, type TEXT NOT NULL, message TEXT NOT NULL, created INTEGER NOT NULL,
      UNIQUE(sender, request_id)
    );
    CREATE INDEX IF NOT EXISTS contact_threads_created ON contact_threads(created DESC, id DESC);
    CREATE INDEX IF NOT EXISTS contact_threads_user ON contact_threads(user_id, created DESC, id DESC);
    CREATE TABLE IF NOT EXISTS contact_replies (
      thread_id TEXT NOT NULL REFERENCES contact_threads(id) ON DELETE CASCADE, id TEXT NOT NULL, message TEXT NOT NULL,
      created INTEGER NOT NULL, PRIMARY KEY(thread_id, id)
    );
    CREATE TABLE IF NOT EXISTS contact_references (
      thread_id TEXT PRIMARY KEY REFERENCES contact_threads(id) ON DELETE CASCADE,
      filename TEXT NOT NULL, mime TEXT NOT NULL, bytes BLOB NOT NULL
    );
  `)
  if (!db.prepare("SELECT 1 FROM pragma_table_info('contact_replies') WHERE name = 'seen'").get()) {
    db.exec('ALTER TABLE contact_replies ADD COLUMN seen INTEGER NOT NULL DEFAULT 1')
  }
  const query = Object.fromEntries(Object.entries({
    userByGoogle: 'SELECT id, email FROM users WHERE google_sub = ?',
    userByEmail: 'SELECT id, email FROM users WHERE email = ? AND google_sub IS NULL',
    insertUser: 'INSERT INTO users (id, email, google_sub) VALUES (?, ?, ?)',
    updateEmail: 'UPDATE users SET email = ? WHERE id = ?',
    deleteUser: 'DELETE FROM users WHERE id = ?',
    session: 'SELECT users.id, users.email, users.google_sub FROM users JOIN sessions ON users.id = sessions.user_id WHERE token = ? AND expires > ?',
    addSession: 'INSERT INTO sessions VALUES (?, ?, ?)',
    removeSession: 'DELETE FROM sessions WHERE token = ?',
    recentLink: 'SELECT 1 FROM email_links WHERE email = ? AND expires > ? LIMIT 1',
    addLink: 'INSERT INTO email_links VALUES (?, ?, ?)',
    deleteLink: 'DELETE FROM email_links WHERE token = ?',
    consumeLink: 'DELETE FROM email_links WHERE token = ? AND expires > ? RETURNING email',
    addFlow: 'INSERT INTO google_flows VALUES (?, ?, ?, ?)',
    consumeFlow: 'DELETE FROM google_flows WHERE state = ? AND expires > ? RETURNING verifier, nonce',
    cleanSessions: 'DELETE FROM sessions WHERE expires <= ?',
    cleanLinks: 'DELETE FROM email_links WHERE expires <= ?',
    cleanFlows: 'DELETE FROM google_flows WHERE expires <= ?',
    addThread: 'INSERT INTO contact_threads VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(sender, request_id) DO NOTHING',
    threadByRequest: 'SELECT id, guest_hash FROM contact_threads WHERE sender = ? AND request_id = ?',
    thread: 'SELECT id, user_id, guest_hash, email, type, message, created FROM contact_threads WHERE id = ?',
    addReference: 'INSERT INTO contact_references (thread_id, filename, mime, bytes) VALUES (?, ?, ?, ?)',
    referenceName: 'SELECT filename FROM contact_references WHERE thread_id = ?',
    reference: 'SELECT filename, mime, bytes FROM contact_references WHERE thread_id = ?',
    allThreads: `SELECT id, email, type, substr(message, 1, 90) AS preview, created,
      EXISTS(SELECT 1 FROM contact_replies WHERE thread_id = contact_threads.id) AS answered
      FROM contact_threads ORDER BY answered, created DESC, id DESC LIMIT 31 OFFSET ?`,
    userThreads: `SELECT id, type, substr(message, 1, 90) AS preview, created,
      EXISTS(SELECT 1 FROM contact_replies WHERE thread_id = contact_threads.id) AS answered,
      EXISTS(SELECT 1 FROM contact_replies WHERE thread_id = contact_threads.id AND seen = 0) AS unread
      FROM contact_threads WHERE user_id = ? ORDER BY created DESC, id DESC LIMIT 31 OFFSET ?`,
    replies: 'SELECT id, message, created FROM contact_replies WHERE thread_id = ? ORDER BY rowid',
    addReply: 'INSERT INTO contact_replies (thread_id, id, message, created, seen) VALUES (?, ?, ?, ?, 0) ON CONFLICT(thread_id, id) DO NOTHING',
    unread: `SELECT r.id, r.thread_id AS thread, COUNT(*) OVER () AS count FROM contact_threads t
      JOIN contact_replies r ON r.thread_id = t.id WHERE t.user_id = ? AND r.seen = 0 ORDER BY r.rowid DESC LIMIT 1`,
    latestReply: `SELECT r.id FROM contact_threads t JOIN contact_replies r ON r.thread_id = t.id
      WHERE t.user_id = ? ORDER BY r.rowid DESC LIMIT 1`,
    markRead: `UPDATE contact_replies SET seen = 1 WHERE thread_id = ? AND seen = 0 AND rowid <=
      (SELECT rowid FROM contact_replies WHERE thread_id = ? AND id = ?)`,
  }).map(([name, sql]) => [name, db.prepare(sql)]))
  let lastCleanup = 0

  function setCookie(response, name, value, age) {
    response.setHeader('Set-Cookie', `${cookieName(name)}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(age / 1000)}${secure ? '; Secure' : ''}`)
  }

  function redirect(response, location) {
    response.writeHead(303, { Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
    response.end()
  }

  function startSession(request, response, email, sub = null) {
    let user = sub ? query.userByGoogle.get(sub) : query.userByEmail.get(email)
    if (!user) {
      user = { id: randomUUID(), email }
      query.insertUser.run(user.id, email, sub)
    } else if (user.email !== email) query.updateEmail.run(email, user.id)
    const previous = cookieValue(request, cookieName('session'))
    if (validToken(previous)) query.removeSession.run(digest(previous))
    const session = token()
    query.addSession.run(digest(session), user.id, Date.now() + sessionAge)
    setCookie(response, 'session', session, sessionAge)
  }

  async function readBody(request, maxBytes) {
    if (Number(request.headers['content-length']) > maxBytes) { request.resume(); return null }
    const chunks = []
    let length = 0
    for await (const chunk of request.iterator({ destroyOnReturn: false })) {
      length += chunk.length
      if (length > maxBytes) { request.resume(); return null }
      chunks.push(chunk)
    }
    return Buffer.concat(chunks, length)
  }

  async function readJson(request) {
    const body = await readBody(request, 12_000)
    if (!body) return null
    try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(body)) }
    catch { return null }
  }

  async function sendEmail(email, link, language) {
    const copy = {
      uk: ['Вхід до ShuGhost', 'Відкрий це посилання, щоб увійти. Воно дійсне 15 хвилин.'],
      ru: ['Вход в ShuGhost', 'Открой эту ссылку, чтобы войти. Она действует 15 минут.'],
      en: ['Sign in to ShuGhost', 'Open this link to sign in. It expires in 15 minutes.'],
    }
    const [subject, message] = Object.hasOwn(copy, language) ? copy[language] : copy.en
    const result = await fetcher('https://api.resend.com/emails', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.AUTH_EMAIL_FROM, to: [email], subject, text: `${message}\n\n${link}` }),
    })
    await result.body?.cancel()
    return result.ok
  }

  async function deliverMessage(email, message, type, id, signedIn, hasReference) {
    const text = [`ShuGhost · ${type === 'commission' ? 'Нове замовлення' : 'Повідомлення з сайту'}`, `Email${signedIn ? '' : ' (вказано гостем)'}: ${email}`, `${origin}/#messages?thread=${id}`, ...(hasReference ? ['Референс прикріплено до заявки на сайті.'] : []), '', message].join('\n')
    const endpoint = directTelegram ? `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage` : relay
    const result = await fetcher(endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json', ...(directTelegram ? {} : { Authorization: `Bearer ${env.TELEGRAM_RELAY_SECRET}` }) },
      body: JSON.stringify(directTelegram ? { chat_id: env.TELEGRAM_CHAT_ID, text, link_preview_options: { is_disabled: true } } : { text }),
    })
    return directTelegram ? result.ok && (await result.json()).ok === true : result.status === 204
  }

  const deliveries = new Map()
  const getPaths = new Set(['/api/account', '/api/auth/google', '/api/auth/google/callback', '/api/messages', '/api/messages/thread', '/api/messages/unread', '/api/messages/reference'])
  const postPaths = new Map([
    ['/api/auth/email/start', 6], ['/api/auth/email/verify', 12], ['/api/auth/logout', 12],
    ['/api/account/delete', 4], ['/api/contact', 6], ['/api/messages/reply', 12], ['/api/messages/read', 30],
  ])
  const knownPath = path => getPaths.has(path) || postPaths.has(path)

  async function handle(request, response, url) {
    const path = url.pathname
    const reply = (status, payload) => sendJson(response, status, payload)
    const method = getPaths.has(path) ? 'GET' : 'POST'
    if (request.method !== method) { response.setHeader('Allow', method); return reply(405, { error: 'method' }) }
    if (method === 'POST' && request.headers.origin !== origin) return reply(403, { error: 'origin' })
    const contentType = request.headers['content-type'] || ''
    const format = contentType.split(';')[0].trim().toLowerCase()
    const upload = path === '/api/contact' && format === 'multipart/form-data'
    if (method === 'POST' && !upload && format !== 'application/json') return reply(415, { error: 'format' })
    const limit = allowRequest(request, path, postPaths.get(path) || 40)
    if (!limit.allowed) return sendRateLimit(response, limit.retryAfter)

    const now = Date.now()
    if (now - lastCleanup >= minute) {
      for (const statement of [query.cleanSessions, query.cleanLinks, query.cleanFlows]) statement.run(now)
      lastCleanup = now
    }
    const session = cookieValue(request, cookieName('session'))
    const user = validToken(session) ? query.session.get(digest(session), now) : null
    const admin = Boolean(user?.google_sub && adminEmail.endsWith('@gmail.com') && user.email === adminEmail)
    if (path === '/api/account') return reply(200, { user: user ? { email: user.email, admin } : null, email: emailEnabled, google: Boolean(google), contact: Boolean(telegramEnabled || adminEmail) })
    if (path === '/api/messages/unread') {
      if (!user) return reply(401, { error: 'signin' })
      const unread = query.unread.get(user.id)
      return reply(200, { unread: unread ? { ...unread, latest: unread.id === query.latestReply.get(user.id)?.id } : null })
    }
    if (path === '/api/messages') {
      if (!user) return reply(401, { error: 'signin' })
      const page = Number(url.searchParams.get('page') || 0)
      if (!Number.isSafeInteger(page) || page < 0 || page > 10000) return reply(400, { error: 'invalid' })
      const threads = admin ? query.allThreads.all(page * 30) : query.userThreads.all(user.id, page * 30)
      return reply(200, { threads: threads.slice(0, 30), more: threads.length > 30 })
    }
    if (path === '/api/messages/thread' || path === '/api/messages/reference') {
      const id = url.searchParams.get('id')
      const thread = messageId(id) && query.thread.get(id)
      const key = request.headers['x-shughost-message-key']
      const guestAccess = thread?.guest_hash && guestKey(key) && digest(key) === thread.guest_hash
      const ownThread = Boolean(user && thread?.user_id === user.id)
      if (path === '/api/messages/reference') {
        if (!thread || !(admin || ownThread)) return reply(404, { error: 'missing' })
        const file = query.reference.get(id)
        if (!file) return reply(404, { error: 'missing' })
        const filename = encodeURIComponent(file.filename).replace(/['()*]/g, character => `%${character.charCodeAt(0).toString(16)}`)
        const disposition = url.searchParams.has('download') ? 'attachment' : 'inline'
        response.writeHead(200, {
          'Content-Type': file.mime,
          'Content-Length': file.bytes.length,
          'Content-Disposition': `${disposition}; filename*=UTF-8''${filename}`,
          'Cache-Control': 'private, no-store',
          'Content-Security-Policy': "sandbox; default-src 'none'",
          'Cross-Origin-Resource-Policy': 'same-origin',
          'X-Content-Type-Options': 'nosniff',
        })
        return response.end(file.bytes)
      }
      if (!thread || !(admin || ownThread || guestAccess)) return reply(404, { error: 'missing' })
      const { type, message, created } = thread
      const reference = query.referenceName.get(id)
      return reply(200, { thread: { id, type, message, created, ...(reference ? { reference } : {}), ...(admin ? { email: thread.email } : {}) }, replies: query.replies.all(id), ownThread })
    }
    if (path === '/api/messages/reply' && !admin) return reply(403, { error: 'forbidden' })

    if (path === '/api/auth/google') {
      if (!google) return redirect(response, '/?auth=unavailable#account')
      const state = token(), verifier = token(), nonce = token()
      query.addFlow.run(digest(state), verifier, nonce, now + 10 * minute)
      setCookie(response, 'google', state, 10 * minute)
      const challenge = createHash('sha256').update(verifier).digest('base64url')
      const authorization = new URL(google.generateAuthUrl({ scope: ['openid', 'email'], state, code_challenge: challenge, code_challenge_method: 'S256' }))
      authorization.searchParams.set('nonce', nonce)
      return redirect(response, authorization.toString())
    }
    if (path === '/api/auth/google/callback') {
      const state = url.searchParams.get('state'), code = url.searchParams.get('code')
      const savedState = cookieValue(request, cookieName('google'))
      setCookie(response, 'google', '', 0)
      const flow = google && validToken(state) && state === savedState && query.consumeFlow.get(digest(state), now)
      if (!flow || !code) return redirect(response, '/?auth=failed#account')
      try {
        const { tokens } = await google.getToken({ code, codeVerifier: flow.verifier })
        const profile = (await google.verifyIdToken({ idToken: tokens.id_token, audience: env.GOOGLE_CLIENT_ID })).getPayload()
        const email = cleanEmail(profile?.email)
        if (!profile?.sub || profile.nonce !== flow.nonce || profile.email_verified !== true || !validEmail(email)) throw Error('Invalid profile')
        response.removeHeader('Set-Cookie')
        startSession(request, response, email, profile.sub)
        response.appendHeader('Set-Cookie', `${cookieName('google')}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`)
        return redirect(response, '/#account')
      } catch { return redirect(response, '/?auth=failed#account') }
    }
    if (path === '/api/auth/logout' || path === '/api/account/delete') {
      if (path === '/api/account/delete') {
        if (!user) return reply(401, { error: 'signin' })
        query.deleteUser.run(user.id)
      } else if (user) query.removeSession.run(digest(session))
      setCookie(response, 'session', '', 0)
      return reply(200, { ok: true })
    }

    let data, reference
    if (upload) {
      if (!user) { request.resume(); return reply(401, { error: 'signin' }) }
      const body = await readBody(request, maxReferenceBytes + 16_384)
      if (!body) return reply(413, { error: 'referenceSize' })
      let fields
      try { fields = await new Response(body, { headers: { 'Content-Type': contentType } }).formData() }
      catch { return reply(400, { error: 'invalid' }) }
      const [file, extra] = fields.getAll('reference')
      if (fields.get('type') !== 'commission' || !file || typeof file === 'string' || extra !== undefined) return reply(400, { error: 'referenceType' })
      if (file.size > maxReferenceBytes) return reply(413, { error: 'referenceSize' })
      const bytes = Buffer.from(await file.arrayBuffer())
      const mime = referenceType(bytes)
      if (!mime) return reply(415, { error: 'referenceType' })
      const filename = file.name.replace(/[\x00-\x1f\x7f/\\]/g, '_').slice(0, 180).toWellFormed() || 'reference'
      reference = { filename, mime, bytes }
      data = Object.fromEntries(fields)
    } else data = await readJson(request)
    if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, { error: 'invalid' })
    if (path === '/api/messages/read') {
      if (!user) return reply(401, { error: 'signin' })
      if (!messageId(data.thread) || !messageId(data.reply)) return reply(400, { error: 'invalid' })
      if (query.thread.get(data.thread)?.user_id !== user.id) return reply(404, { error: 'missing' })
      query.markRead.run(data.thread, data.thread, data.reply)
      return reply(200, { ok: true })
    }
    if (path === '/api/messages/reply') {
      const message = typeof data.message === 'string' ? data.message.trim() : ''
      if (!messageId(data.thread) || !messageId(data.id) || !message || message.length > 2000) return reply(400, { error: 'invalid' })
      if (!query.thread.get(data.thread)) return reply(404, { error: 'missing' })
      query.addReply.run(data.thread, data.id, message, now)
      return reply(200, { replies: query.replies.all(data.thread) })
    }
    if (path === '/api/auth/email/start') {
      if (!emailEnabled) return reply(503, { error: 'unavailable' })
      const email = cleanEmail(data.email)
      if (!validEmail(email)) return reply(400, { error: 'invalid' })
      if (query.recentLink.get(email, now + 14 * minute)) return reply(200, { ok: true })
      const linkToken = token(), hash = digest(linkToken)
      query.addLink.run(hash, email, now + 15 * minute)
      try {
        if (await sendEmail(email, `${origin}/#account?verify=${linkToken}`, data.language)) return reply(200, { ok: true })
      } catch { /* Provider details are private. */ }
      query.deleteLink.run(hash)
      return reply(502, { error: 'delivery' })
    }
    if (path === '/api/auth/email/verify') {
      const link = typeof data.token === 'string' && validToken(data.token) && query.consumeLink.get(digest(data.token), now)
      if (!link) return reply(400, { error: 'expired' })
      startSession(request, response, link.email)
      return reply(200, { ok: true })
    }

    if (data.type === 'commission' && !user) return reply(401, { error: 'signin' })
    if (!telegramEnabled && !adminEmail) return reply(503, { error: 'unavailable' })
    if (data.website) return reply(400, { error: 'invalid' })
    const email = user?.email || cleanEmail(data.email)
    const message = typeof data.message === 'string' ? data.message.trim() : ''
    if (!validEmail(email) || message.length < 10 || message.length > 2000 || !['message', 'commission'].includes(data.type)
      || !messageId(data.id) || (data.guestKey !== undefined && !guestKey(data.guestKey))) return reply(400, { error: 'invalid' })
    const sender = user?.id || digest(email)
    const hash = !user && guestKey(data.guestKey) ? digest(data.guestKey) : null
    const existing = query.threadByRequest.get(sender, data.id)
    if (existing) {
      if (existing.guest_hash !== hash) return reply(409, { error: 'invalid' })
      await deliveries.get(existing.id)
      return reply(200, { ok: true, thread: existing.id })
    }
    const senderLimit = allowRequest({ headers: {}, socket: { remoteAddress: sender } }, 'contact-sender', 3)
    const globalLimit = allowRequest({ headers: {}, socket: { remoteAddress: 'all' } }, 'contact-global', 10)
    if (!senderLimit.allowed || !globalLimit.allowed) return sendRateLimit(response, Math.max(senderLimit.retryAfter, globalLimit.retryAfter))
    const id = randomUUID()
    let saved
    db.exec('BEGIN')
    try {
      saved = query.addThread.run(id, sender, data.id, user?.id || null, hash, email, data.type, message, now)
      if (saved.changes && reference) query.addReference.run(id, reference.filename, reference.mime, reference.bytes)
      db.exec('COMMIT')
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
    if (!saved.changes) {
      const thread = query.threadByRequest.get(sender, data.id)
      return thread?.guest_hash === hash ? reply(200, { ok: true, thread: thread.id }) : reply(409, { error: 'invalid' })
    }
    if (telegramEnabled) {
      const result = deliverMessage(email, message, data.type, id, Boolean(user), Boolean(reference)).catch(() => false)
      deliveries.set(id, result)
      if (!await result) console.warn('Website message stored, but Telegram notification failed.')
      deliveries.delete(id)
    }
    return reply(200, { ok: true, thread: id })
  }

  return { knownPath, handle, close: () => db.close() }
}
