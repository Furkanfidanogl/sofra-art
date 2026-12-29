import { sender, replyAddress } from '../mail.js'
import { getStore } from '@netlify/blobs'
import { createHash } from 'node:crypto'
import { totals, report, dayAt, store } from '../summary.js'
export const config = { schedule: '0 6 * * 1' }
// A shared daily mail key alone must not start a second weekly delivery.
const enabled = env => env.WEEKLY_REPORT_DELIVERY === 'resend' && !!env.RESEND_API_KEY
export default async () => {
  if (enabled(process.env)) {
    const days = Array.from({ length: 7 }, (_, i) => dayAt(i + 1))
    const text = Object.entries(report(await totals(days)))
      .map(([name, n]) => name + ' · ' + n)
      .join('\n')
    await sendReports(process.env, days, text)
  }
  const db = store()
  for (const { key } of (await db.list()).blobs)
    if (
      key.startsWith('here/')
        ? Number(key.split('/')[1]) < Date.now() / 60000 - 3
        : key.slice(0, 10) < dayAt(30)
    )
      await db.delete(key)
}

// One request per inbox keeps recipients private and gives retries stable keys.
export async function sendReports(env, days, text, send = fetch, openStore = getStore) {
  const { RESEND_API_KEY } = env
  if (!enabled(env)) return 0
  const settings = openStore({ name: 'sofra-private-settings', consistency: 'strong' })
  const recipients = await settings.get('weekly-recipients')
  const from = env.REPORT_FROM || env.CUP_FROM || sender
  const addresses = (recipients || '').split(',').map(s => s.trim().toLowerCase())
  if (addresses.length !== 2 || new Set(addresses).size !== 2 ||
      addresses.some(s => !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(s))) {
    throw new Error('Haftalık rapor için iki farklı adres gerekli')
  }
  const results = await Promise.allSettled(addresses.map(async address => {
    const inbox = createHash('sha256').update(address).digest('hex')
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: 'Bearer ' + RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'weekly-' + days[0] + '-' + inbox,
      },
      body: JSON.stringify({
        from, reply_to: replyAddress, to: [address], text,
        subject: 'Sofra · ' + days[6] + ' – ' + days[0],
      }),
    })
    return response.ok
  }))
  if (results.some(r => r.status !== 'fulfilled' || !r.value))
    throw new Error('Haftalık özet tüm alıcılara gönderilemedi')
  return results.length
}
