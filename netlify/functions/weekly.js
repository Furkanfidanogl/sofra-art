import { totals, report, dayAt, store } from '../summary.js'
export const config = { schedule: '0 6 * * 1' }
export default async () => {
  const days = Array.from({ length: 7 }, (_, i) => dayAt(i + 1))
  const text = Object.entries(report(await totals(days)))
    .map(([name, n]) => name + ' · ' + n)
    .join('\n')
  const { RESEND_API_KEY, REPORT_FROM, REPORT_TO } = process.env
  if (RESEND_API_KEY && REPORT_FROM && REPORT_TO) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'sofra-' + dayAt(),
      },
      body: JSON.stringify({
        from: REPORT_FROM,
        to: [REPORT_TO],
        subject: 'Sofra · ' + days[6] + ' – ' + days[0],
        text,
      }),
    })
    if (!response.ok) throw Error('Haftalık özet gönderilemedi')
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
