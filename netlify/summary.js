import { getStore } from '@netlify/blobs'
export const dayAt = (days = 0) =>
  new Date(Date.now() + 10800000 - days * 86400000).toISOString().slice(0, 10)
export const events = [
  'page',
  'home',
  'visit',
  'back',
  'time',
  '25',
  '50',
  '75',
  '100',
  'candle',
  'balloon',
  'cup',
  'channel',
  'card',
  'shop',
  'toy',
  'lantern',
  'reading','sky','gallery','cinema','table','library','games',
]
export const store = () =>
  getStore({ name: 'daily-events', consistency: 'strong' })
export async function totals(days = [dayAt()], event = '') {
  const counts = Object.fromEntries(events.map((name) => [name, 0]))
  for (const day of days) {
    const { blobs } = await store().list({
      prefix: day + '/' + (event ? event + '/' : ''),
    })
    for (const { key } of blobs) {
      const [, name, value] = key.split('/')
      if (events.includes(name)) counts[name] += Number(value)
    }
  }
  return counts
}
export function report(c) {
  const ratio = (n, d) => (d ? +(n / d).toFixed(2) : 0)
  return {
    'Etkileşim (sn/ziyaret)': ratio(c.time, c.visit),
    'Sayfa/ziyaret': ratio(c.page, c.visit),
    '7 gün içinde tekrar ziyaret': c.back,
    Ziyaret: c.visit,
    ...Object.fromEntries(
      ['25', '50', '75', '100'].map((n) => [
        'Kaydırma ' + n + ' (%)',
        ratio(100 * c[n], c.home),
      ]),
    ),
    ...Object.fromEntries(
      [
        'Mum',
        'Balon',
        'Fincan',
        'Kanal',
        'Kart',
        'Dükkân',
        'Oyuncak',
        'Fener',
      ].map((n, i) => [n, c[events[9 + i]]]),
    ),
    'Okuma Odası': c.reading,
    'Gökyüzü': c.sky,
    'Gece odaları': c.gallery,
    'İzleme Odası': c.cinema,
    'Gece Masası': c.table,
    'Kütüphane': c.library,
    'Oyuncaklar': c.games,
  }
}
