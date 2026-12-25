import { read, write } from './night-clock.js'
const endpoint = '/.netlify/functions/pulse?event='
const live = globalThis.location?.hostname === 'sofrart.tr'
export async function count(name, get = false, seconds = 0) {
  if (!live) {
    const key = 'local-' + name + new Date().toDateString(),
      n = read(key, 0) + Number(!get)
    if (!get) write(key, n)
    return n
  }
  try {
    const r = await fetch(
      endpoint + name + (seconds ? '&seconds=' + seconds : ''),
      { method: get ? 'GET' : 'POST', keepalive: true },
    )
    if (r.ok && r.status !== 204) return await r.json()
  } catch {}
}
export function start() {
  if (!live) return
  const now = Date.now(),
    last = read('lastSeen', 0)
  if (now - last >= 1800000) {
    count('visit')
    if (last && now - last <= 604800000) count('back')
  }
  write('lastSeen', now)
  count('page')
  // Only fixed room names leave the device. Never send search terms or URLs.
  const route = location.pathname.split('/')[1]
  const room = new Map([['oku','reading'],['gokyuzu','sky'],['gece','gallery']]).get(route)
  if (room) count(room)
  if (document.querySelector('#app')) {
    const rooms = new Map([['izleme','cinema'],['gece-masasi','table'],['kutuphane','library'],['oyuncaklar','games'],['okuma','reading']])
    const seen = new Set()
    const views = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting || document.hidden || seen.has(target.id)) continue
        seen.add(target.id)
        views.unobserve(target)
        count(rooms.get(target.id))
      }
    },{rootMargin:'-10% 0px -10% 0px'})
    function observeRooms(){
      views.disconnect()
      for(const id of rooms.keys()){
        const section=document.getElementById(id)
        if(section && !seen.has(id))views.observe(section)
      }
    }
    queueMicrotask(observeRooms)
    document.addEventListener('sofra-render',()=>queueMicrotask(observeRooms))
    document.addEventListener('visibilitychange',observeRooms)
  }
  let from = document.hidden ? 0 : now,
    lastInput = now
  function flush() {
    const now = Date.now()
    if (from) {
      const seconds = Math.round(
        (Math.min(lastInput + 60000, now) - from) / 1000,
      )
      if (seconds > 0) count('time', false, Math.min(seconds, 1800))
      write('lastSeen', now)
    }
    from = document.hidden ? 0 : now
  }
  for (const name of ['pointerdown', 'scroll', 'keydown'])
    addEventListener(
      name,
      () => {
        if (Date.now() - lastInput > 60000) flush()
        lastInput = Date.now()
      },
      { passive: true },
    )
  document.addEventListener('visibilitychange', () => {
    flush()
    lastInput = Date.now()
  })
  setInterval(() => {
    if (!document.hidden && Date.now() - lastInput < 90000) flush()
  }, 60000)
  if (document.querySelector('#app')) {
    count('home')
    let step = 25
    let height = 0
    const observer = new ResizeObserver(() => { height = document.documentElement.scrollHeight })
    observer.observe(document.body)
    addEventListener(
      'scroll',
      () => {
        if (!height || step > 100) return
        const depth =
          (100 * scrollY) /
          Math.max(1, height - innerHeight - 2)
        while (step <= 100 && depth >= step) {
          count(String(step))
          step += 25
          if (step > 100) observer.disconnect()
        }
      },
      { passive: true },
    )
  }
  document.addEventListener(
    'click',
    (e) => {
      const link = e.target.closest('a,button')
      if (!link) return
      if (link.hostname === 'fatihfidanogl.gumroad.com') count('shop')
      if (link.href?.includes('youtube.com/@')) count('channel')
      if (
        link.matches(
          '[data-action="share-quote"],[data-card],[data-download]',
        ) ||
        /kart.*indir/i.test(link.textContent)
      )
        count('card')
    },
    true,
  )
}
