import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createAccountRoutes } from '../accounts.mjs'

test('email registration, account sessions, Google redirect and Telegram delivery', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'shughost-test-'))
  const outgoing = []
  let routes
  const server = createServer((req, res) => routes.handle(req, res, new URL(req.url, origin)))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = `http://127.0.0.1:${server.address().port}`
  routes = createAccountRoutes({
    dataDir: dir,
    env: {
      SITE_ORIGIN: origin, GOOGLE_CLIENT_ID: 'test.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'test',
      RESEND_API_KEY: 'test', AUTH_EMAIL_FROM: 'no-reply@example.test',
      TELEGRAM_RELAY_URL: 'https://relay.example.test/', TELEGRAM_RELAY_SECRET: 'test',
      SITE_ADMIN_EMAIL: 'shughostcom@gmail.com',
    },
    sendJson(res, code, body) { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)) },
    allowRequest: () => ({ allowed: true }),
    async fetcher(url, options) {
      outgoing.push({ url: String(url), body: JSON.parse(options.body) })
      return new Response(null, { status: 204 })
    },
  })
  const request = (path, body, cookie, source = origin, guestKey) => {
    const upload = body instanceof FormData
    return fetch(origin + path, {
      redirect: 'manual', headers: { ...(cookie ? { Cookie: cookie } : {}), ...(body ? { Origin: source } : {}),
        ...(body && !upload ? { 'Content-Type': 'application/json' } : {}), ...(guestKey ? { 'X-ShuGhost-Message-Key': guestKey } : {}) },
      ...(body ? { method: 'POST', body: upload ? body : JSON.stringify(body) } : {}),
    })
  }
  const cookie = result => result.headers.getSetCookie()[0]?.split(';')[0]

  try {
    assert.deepEqual(await (await request('/api/account')).json(), { user: null, google: true, email: true, contact: true })
    const google = await request('/api/auth/google')
    const googleUrl = new URL(google.headers.get('location'))
    assert.equal(googleUrl.hostname, 'accounts.google.com')
    assert.equal(googleUrl.searchParams.get('code_challenge_method'), 'S256')
    assert.ok(googleUrl.searchParams.get('nonce'))
    assert.equal((await request('/api/auth/google/callback?state=' + googleUrl.searchParams.get('state'))).headers.get('location'), '/?auth=failed#account')
    assert.equal((await request('/api/auth/email/start', { email: 'user@example.test' }, null, 'https://wrong.example')).status, 403)
    assert.equal((await request('/api/auth/email/start', { email: 'USER@example.test', language: 'uk' })).status, 200)
    assert.equal(outgoing[0].body.to[0], 'user@example.test')
    const token = outgoing[0].body.text.split('verify=')[1]
    const login = await request('/api/auth/email/verify', { token })
    assert.match(login.headers.getSetCookie()[0], /HttpOnly; SameSite=Lax/)
    const session = cookie(login)
    assert.deepEqual((await (await request('/api/account', null, session)).json()).user, { email: 'user@example.test', admin: false })
    assert.equal((await request('/api/auth/email/verify', { token })).status, 400)

    const guestKey = 'a'.repeat(64)
    const form = { type: 'message', message: 'Hello, here is my character brief.', email: 'guest@example.test', id: '00000000-0000-0000-0000-000000000001', guestKey }
    const commission = { ...form, type: 'commission' }
    assert.equal((await request('/api/contact', commission)).status, 401)
    assert.equal((await request('/api/contact', { ...form, website: 'spam' })).status, 400)
    const deliveries = await Promise.all([request('/api/contact', form), request('/api/contact', form)])
    assert.ok(deliveries.every(response => response.status === 200))
    const [first, duplicate] = await Promise.all(deliveries.map(response => response.json()))
    assert.equal(first.thread, duplicate.thread)
    assert.equal(outgoing.length, 2)
    assert.match(outgoing[1].body.text, /Повідомлення з сайту[\s\S]*guest@example.test/)
    assert.ok(outgoing[1].body.text.includes(`#messages?thread=${first.thread}`))
    assert.ok(!outgoing[1].body.text.includes(guestKey))
    const image = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/nysAAAAASUVORK5CYII=', 'base64')
    const withImage = (bytes, mime = 'image/png') => {
      const fields = new FormData()
      for (const [key, value] of Object.entries(commission)) fields.set(key, value)
      fields.set('reference', new Blob([bytes], { type: mime }), 'референс.png')
      return fields
    }
    assert.equal((await request('/api/contact', withImage(image))).status, 401)
    assert.equal((await request('/api/contact', withImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')), session)).status, 415)
    assert.equal((await request('/api/contact', withImage(Buffer.alloc(10 * 1024 * 1024 + 1)), session)).status, 413)
    const signedIn = await request('/api/contact', withImage(image), session)
    assert.equal(signedIn.status, 200)
    const ownThread = (await signedIn.json()).thread
    assert.match(outgoing[2].body.text, /Нове замовлення[\s\S]*Email: user@example.test/)
    assert.match(outgoing[2].body.text, /Референс прикріплено/)
    assert.deepEqual(await (await request('/api/contact', withImage(image), session)).json(), { ok: true, thread: ownThread })
    assert.equal(outgoing.length, 3)
    const attachment = '/api/messages/reference?id=' + ownThread
    assert.equal((await request(attachment)).status, 404)
    const ownerImage = await request(attachment, null, session)
    assert.equal(ownerImage.headers.get('content-type'), 'image/png')
    assert.equal(ownerImage.headers.get('cache-control'), 'private, no-store')
    assert.deepEqual(Buffer.from(await ownerImage.arrayBuffer()), image)
    const ownerThread = await (await request('/api/messages/thread?id=' + ownThread, null, session)).json()
    assert.deepEqual(ownerThread.thread.reference, { filename: 'референс.png' })
    const reader = '/api/messages/thread?id=' + first.thread
    assert.equal((await request(reader)).status, 404)
    assert.equal((await request(reader, null, session)).status, 404)
    assert.equal((await request(reader, null, null, origin, 'b'.repeat(64))).status, 404)
    assert.equal((await request(reader, null, null, origin, guestKey)).status, 200)
    assert.deepEqual((await (await request('/api/messages', null, session)).json()).threads.map(thread => thread.id), [ownThread])
    const answer = { thread: first.thread, id: '00000000-0000-0000-0000-000000000002', message: 'Thanks for the brief!' }
    assert.equal((await request('/api/messages/reply', answer, session)).status, 403)
    await request('/api/auth/email/start', { email: 'shughostcom@gmail.com' })
    const emailAdmin = cookie(await request('/api/auth/email/verify', { token: outgoing.at(-1).body.text.split('verify=')[1] }))
    assert.equal((await request('/api/messages/reply', answer, emailAdmin)).status, 403)
    assert.equal((await request(attachment, null, emailAdmin)).status, 404)
    const db = new DatabaseSync(join(dir, 'site-accounts.sqlite'))
    const adminToken = 'x'.repeat(43)
    db.prepare('INSERT INTO users VALUES (?, ?, ?)').run('google-owner', 'shughostcom@gmail.com', 'google-subject')
    db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').run(createHash('sha256').update(adminToken).digest('hex'), 'google-owner', Date.now() + 60_000)
    db.close()
    const adminSession = `shughost_session=${adminToken}`
    const adminImage = await request(attachment + '&download=1', null, adminSession)
    assert.match(adminImage.headers.get('content-disposition'), /^attachment; filename\*=UTF-8''%D1%80/)
    assert.deepEqual(Buffer.from(await adminImage.arrayBuffer()), image)
    assert.equal((await (await request('/api/account', null, adminSession)).json()).user.admin, true)
    assert.equal((await (await request('/api/messages', null, adminSession)).json()).threads.length, 2)
    assert.equal((await request('/api/messages/reply', answer, adminSession, 'https://wrong.example')).status, 403)
    assert.equal((await request('/api/messages/reply', answer, adminSession)).status, 200)
    assert.equal((await request('/api/messages/reply', answer, adminSession)).status, 200)
    const conversation = await (await request(reader, null, null, origin, guestKey)).json()
    assert.deepEqual(conversation.replies.map(reply => reply.message), [answer.message])
    assert.equal(conversation.thread.email, undefined)
    const unreadPath = '/api/messages/unread'
    const readPath = '/api/messages/read'
    const getUnread = async account => (await (await request(unreadPath, null, account)).json()).unread
    assert.equal((await request(unreadPath)).status, 401)
    assert.equal(await getUnread(session), null)
    const ownAnswer = { ...answer, thread: ownThread }
    assert.equal((await request('/api/messages/reply', ownAnswer, adminSession)).status, 200)
    assert.equal((await request('/api/messages/reply', ownAnswer, adminSession)).status, 200)
    assert.deepEqual(await getUnread(session), { id: answer.id, thread: ownThread, count: 1, latest: true })
    assert.equal(await getUnread(emailAdmin), null)
    assert.equal((await request(readPath, { thread: ownThread, reply: answer.id }, emailAdmin)).status, 404)
    const nextAnswer = { ...ownAnswer, id: '00000000-0000-0000-0000-000000000003', message: 'One more thing.' }
    assert.equal((await request('/api/messages/reply', nextAnswer, adminSession)).status, 200)
    assert.equal((await request(readPath, { thread: ownThread, reply: answer.id }, session)).status, 200)
    assert.deepEqual(await getUnread(session), { id: nextAnswer.id, thread: ownThread, count: 1, latest: true })
    assert.equal((await (await request('/api/messages', null, session)).json()).threads[0].unread, 1)
    assert.equal((await request(readPath, { thread: ownThread, reply: nextAnswer.id }, session)).status, 200)
    assert.equal(await getUnread(session), null)
    assert.equal((await (await request('/api/messages', null, session)).json()).threads[0].unread, 0)
    assert.equal((await request('/api/account/delete', {}, session)).status, 200)
    assert.equal((await request(attachment, null, adminSession)).status, 404)
    assert.equal((await request('/api/messages/thread?id=' + ownThread, null, adminSession)).status, 404)
    assert.equal((await (await request('/api/account', null, session)).json()).user, null)
  } finally {
    await new Promise(resolve => server.close(resolve))
    routes.close()
    await rm(dir, { recursive: true, force: true })
  }
})
