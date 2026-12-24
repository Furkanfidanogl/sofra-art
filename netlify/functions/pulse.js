import { createRemoteJWKSet, jwtVerify } from 'jose'
import { store, totals, report, events, dayAt } from '../summary.js'
const keys = createRemoteJWKSet(
  new URL(
    'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com',
  ),
)
export default async (req) => {
  const event = new URL(req.url).searchParams.get('event')
  if (req.method === 'GET' && event === 'report') {
    try {
      const { payload } = await jwtVerify(
        (req.headers.get('Authorization') || '').replace(/^Bearer /, ''),
        keys,
        {
          issuer: 'https://securetoken.google.com/sofra-512816',
          audience: 'sofra-512816',
          algorithms: ['RS256'],
        },
      )
      if (
        payload.admin !== true ||
        !payload.email_verified ||
        payload.firebase?.sign_in_provider !== 'google.com'
      )
        throw Error()
    } catch {
      return new Response(null, { status: 403 })
    }
    return Response.json(report(await totals()), {
      headers: { 'Cache-Control': 'no-store' },
    })
  }
  if (
    event === 'here' &&
    req.method === 'POST' &&
    req.headers.get('origin') === new URL(req.url).origin
  ) {
    const id = await req.text()
    if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 400 })
    const minute = Math.floor(Date.now() / 60000),
      db = store()
    await db.set('here/' + minute + '/' + id, '1')
    const sets = await Promise.all(
      [minute, minute - 1].map((n) => db.list({ prefix: 'here/' + n + '/' })),
    )
    return Response.json(
      new Set(sets.flatMap((s) => s.blobs.map((b) => b.key.split('/')[2])))
        .size,
    )
  }
  if (!events.includes(event)) return new Response(null, { status: 400 })
  const counter = ['toy', 'lantern'].includes(event)
  if (req.method === 'POST') {
    if (req.headers.get('origin') !== new URL(req.url).origin)
      return new Response(null, { status: 403 })
    const n =
      event === 'time'
        ? Number(new URL(req.url).searchParams.get('seconds'))
        : 1
    if (!Number.isInteger(n) || n < 1 || n > 1800)
      return new Response(null, { status: 400 })
    await store().set(
      dayAt() + '/' + event + '/' + n + '/' + crypto.randomUUID(),
      '1',
    )
  } else if (!counter || req.method !== 'GET')
    return new Response(null, { status: 405 })
  return counter
    ? Response.json((await totals(undefined, event))[event], {
        headers: { 'Cache-Control': 'no-store' },
      })
    : new Response(null, { status: 204 })
}
export const config = {
  rateLimit: { windowLimit: 90, windowSize: 60, aggregateBy: ['ip'] },
}
