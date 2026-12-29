import { read, write } from './night-clock.js'
import { count } from './metrics.js'
import { collection } from './collection.js'
export const colors = [
  '#3CCFC0',
  '#FFD45C',
  '#B7A6FF',
  '#FF8A65',
  '#FF8FB1',
  '#a8cb71',
  '#ffc48b',
  '#93d8ff',
]
import {dayNumber,cupIndex,readingFor} from './cup.js'
export {dayNumber,cupIndex}
export const en = () => document.documentElement.lang === 'en'
export const tr = (a, b) => (en() ? b : a)
const $ = (s) => document.querySelector(s)
export const paths = [
  '#fincan',
  '#fener',
  '#cay',
  '#baloncuk',
  '/gokyuzu/',
  '/hayat/',
  '/karakter/',
  '/ses/',
]
const names = () =>
  tr(
    [
      'Günün fincanı',
      'Dilek feneri',
      'Çayı karıştır',
      'Baloncuk patlat',
      'Gökyüzü',
      'Hayatın kaç gece',
      'Gece karakterin',
      'Ses Odası',
    ],
    [
      'Daily cup',
      'Wish lantern',
      'Stir your tea',
      'Pop bubbles',
      'Your sky',
      'Nights lived',
      'Night personality',
      'Sound room',
    ],
  )
const symbols = [
  'M3 8h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 9h2a3 3 0 0 1 0 6h-2M3 22h15M8 5V2m4 3V2',
  'M8 3h8M8 19h8M12 19v4M9 3C1 8 3 18 9 19M15 3c8 5 6 15 0 16M10 6v10m4-10v10',
  'M14 10C10 6 17 1 21 3c2 4-3 11-7 7ZM14 10 3 21M10 21h11',
  'M9 9a6 6 0 1 0 .1 0M17 2a4 4 0 1 0 .1 0M20 16a2 2 0 1 0 .1 0M6 15q0-2 2-3',
  'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12ZM17 3v6m-3-3h6',
  'M12 2a10 10 0 1 0 .1 0M12 6v6l4 2',
  'M10 4q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 2v6m-3-3h6',
  'M9 17V6l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
]
export function toy(i, next = false) {
  return `<a class="toy" style="--paint:${colors[i]}" href="${paths[i][0] === '#' ? '/' : ''}${paths[i]}"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${symbols[i]}"/></svg><span>${next ? '<small>' + tr('Rafta sıradaki', 'Next on the shelf') + '</small>' : ''}${names()[i]}</span></a>`
}
export function effect(i) {
  if (
    $('#sofra-audio')?.paused === false ||
    $('[data-action=ambience]')?.getAttribute('aria-pressed') === 'true'
  ) {
    const sound = new Audio('/audio/fx' + i + '.m4a')
    sound.volume = 0.38
    sound.play().catch(() => {})
  }
}
export function buzz() {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    navigator.vibrate?.(30)
}
export function pop(title, html, color) {
  $('#toybox')?.remove()
  const box = document.createElement('dialog')
  box.id = 'toybox'
  box.setAttribute('aria-labelledby', 'toy-title')
  box.style.setProperty('--paint', color)
  box.innerHTML = `<form method="dialog"><button aria-label="${tr('Kapat', 'Close')}">×</button></form><h2 id="toy-title">${title}</h2>${html}`
  document.body.append(box)
  const openedAt = location.hash
  box.onclose = () => {
    // A queued close event must not replace the next toy's URL.
    if (!box.isConnected) return
    box.remove()
    if (location.hash !== openedAt) return
    if (
      paths.slice(0, 4).includes(location.hash) ||
      location.hash === '#arkadas'
    )
      history.replaceState(
        null,
        '',
        location.pathname + location.search + '#oyuncaklar',
      )
  }
  box.showModal()
  return box
}
export function occasion(d) {
  const m = d.getMonth() + 1,
    n = d.getDate()
  if ((m === 12 && n === 31) || (m === 1 && n === 1))
    return tr(
      'Yeni yıl · İlk sayfa senin.',
      'New Year · The first page is yours.',
    )
  if (m === 2 && n === 14)
    return tr(
      'Sevgililer Günü · İki fincan, bir masa.',
      'Valentine’s Day · Two cups, one table.',
    )
  if (m === 5 && !d.getDay() && n >= 8 && n < 15)
    return tr(
      'Anneler Günü · O ilk sofraya selam.',
      'Mother’s Day · To our first table.',
    )
  const [month, day] = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
    month: 'numeric',
    day: 'numeric',
  })
    .format(d)
    .split('/')
    .map(Number)
  if (month === 9 || (month === 10 && day <= 3))
    return tr(
      'Ramazan · Sofrada bir yer daha aç.',
      'Ramadan · Make room for one more.',
    )
  if (month === 12 && day >= 10 && day <= 13)
    return tr(
      'Kurban Bayramı · Paylaştıkça çoğalır.',
      'Eid al-Adha · Sharing brings us closer.',
    )
  return !d.getDay()
    ? tr(
        'Pazar kahvaltısı · Simidin susamı da sofraya dahil.',
        'Sunday breakfast · Save a seat for the crumbs.',
      )
    : ''
}
export const fortune=(date,friend=false)=>readingFor(date,friend,en())
function cup(box, friend) {
  const turn = box.querySelector('[data-turn]')
  const open = () => {
    const date = new Date(),
      [sign, text, color, time] = fortune(date, friend)
    const special = occasion(date)
    const seasonal = [
      ['Yeni yıl', 'New Year', 'Fincanın ağzında açık bir defter var. İlk satır için bir dilek tut.', 'An open notebook rests on the rim. Make a wish for its first line.'],
      ['Sevgililer', 'Valentine', 'İki yol aynı masada buluşuyor. Karşı sandalyeyi kime ayırdın?', 'Two paths lead to the same table. Who is the other chair for?'],
      ['Anneler', 'Mother', 'Kulpun yanında tanıdık bir çiçek açmış. Sana ilk kim adını öğretmişti?', 'A familiar flower opens by the handle. Who first taught you its name?'],
      ['Ramazan', 'Ramadan', 'Bir ince hilal, altında yan yana üç tabak. Bu akşam kapını bir dost çalabilir.', 'A crescent above three plates. A friend may knock this evening.'],
      ['Kurban', 'Eid al-Adha', 'Telvede bir köprü belirdi. Bayramda uzaktaki bir ses yakına gelecek.', 'A bridge appears in the grounds. A distant voice will feel close this holiday.'],
    ].find(row => special.startsWith(row[en()?1:0]))
    const reading = seasonal ? tr(seasonal[2], seasonal[3]) + ' ' + text : text
    const moveFocus = document.activeElement === turn
    turn.remove()
    box.querySelector('.coffee').classList.add('turned')
    box.querySelector('output').innerHTML =
      `<h3 tabindex="-1">${sign}</h3><p>${reading}</p><strong>${color} · ${time}</strong><p>${special}</p><small>${tr('Eğlence içindir, kehanet değil.', 'Just for fun, not a prediction.')}</small>
 <button data-download>${tr('Kartı indir', 'Download card')}</button><button data-friend>${tr('Arkadaşına bak', 'A cup for a friend')}</button>
 <form id="subscribe"><label>${tr('Her sabah fincanını e-postana göndereyim mi?', 'Get your cup by email each morning?')}<input type="email" required aria-label="E-mail" name="email" maxlength="254" placeholder="mail@example.com" autocomplete="email"></label><input name="website" hidden><small><a href="/gizlilik/" target="_blank" rel="noopener">${tr('Adresimi nasıl kullanıyorsunuz?', 'How is my address used?')}</a></small><button>${tr('Listeye katıl', 'Join the list')}</button><small role="status"></small></form>`
    if (moveFocus) box.querySelector('output h3').focus({preventScroll:true})
    const product = $('[data-product="memento-mori"]')
    if (product) box.querySelector('output').append(product.cloneNode(true))
    box.querySelector('[data-download]').onclick = async () => {
      const api = await import('/night-card.js')
      await api.downloadNightCard({
        quote: reading,
        heading: '☕ ' + sign,
        credit: color + ' · ' + time,
        color: colors[cupIndex(date) % 8],
        lang: document.documentElement.lang,
      })
    }
    box.querySelector('[data-friend]').onclick = async () => {
      const url = location.origin + '/#arkadas'

      const second = pop(
        tr('İkinci fincan', 'A second cup'),
        `<div class="coffee">☕</div><p>${tr('Bu bağlantıyı arkadaşına gönder.', 'Send this link to your friend.')}</p><input readonly value="${url}"><a href="/#arkadas">${tr('Fincanı aç', 'Open cup')}</a>`,
        colors[4],
      )
      second.querySelector('input').select()
      const send = document.createElement('button')
      send.textContent = tr('Bağlantıyı paylaş', 'Share link')
      send.onclick = async () => {
        try {
          if (navigator.share) await navigator.share({ url })
          else {
            await navigator.clipboard.writeText(url)
            send.textContent = tr('Kopyalandı', 'Copied')
          }
        } catch {
          second.querySelector('input').select()
        }
      }
      second.append(send)
    }
    box.querySelector('#subscribe').onsubmit = async (ev) => {
      ev.preventDefault()
      const form = ev.currentTarget,
        status = form.querySelector('[role=status]'),
        body = new URLSearchParams(new FormData(form))
      const submit = form.querySelector('button')
      if (submit.disabled) return
      submit.disabled = true
      body.set('consent', 'daily-cup-v1')
      body.set('lang',en()?'en':'tr')
      try {
        if (location.hostname !== 'sofrart.tr') throw Error()
        const r = await fetch('/.netlify/functions/cups', { method: 'POST', body })
        if (!r.ok || (await r.json()).saved !== true) throw Error()
        status.textContent = tr('Listeye katıldın.', 'You joined the list.')
        status.tabIndex = -1
        form.replaceChildren(status)
        status.focus()
      } catch {
        submit.disabled = false
        status.textContent = tr('Kayıt tamamlanamadı.', 'Could not sign up.')
      }
    }
  }
  turn.onclick = () => {
    count('cup')
    effect(2)
    buzz()
    write(friend ? 'friend' : 'cup', dayNumber(new Date(), 7))
    open()
  }
  if (read(friend ? 'friend' : 'cup', -1) === dayNumber(new Date(), 7)) open()
}
function play(i, friend) {
  const content = [
    `<div class="coffee">☕</div><button data-turn>${tr('Fincanı çevir', 'Turn your cup')}</button><small>${tr('Yeni fincan her sabah 07.00’de.', 'A fresh cup every day at 7 am.')}</small>`,
    `<form id="wish" autocomplete="off"><label>${tr('Dileğin sende kalır.', 'Your wish stays with you.')}<textarea required maxlength="250" spellcheck="false"></textarea></label><button>${tr('Bırak', 'Release')}</button></form>`,
    `<button class="stir" aria-label="${names()[2]}"><i></i><b>🥄</b><span>◻</span></button>`,
    '<div class="bubbles"></div>',
  ][i]
  const box = pop(
    names()[i],
    content + '<output aria-live="polite"></output>' + toy(i + 1, true),
    colors[i],
  )
  const out = box.querySelector('output')
  if (!i) cup(box, friend)
  if (i === 1)
    $('#wish').onsubmit = async (e) => {
      e.preventDefault()
      if (!box.querySelector('textarea').value.trim()) return
      e.currentTarget.reset()
      out.innerHTML = '<span class="rise">🏮</span>'
      const n = await count('lantern')
      out.append(
        n
          ? tr('Bugün ' + n + ' fener bırakıldı', n + ' lanterns today')
          : tr('Dileğin gökyüzünde.', 'Your wish is in the sky.'),
      )
    }
  let taps = 0
  if (i === 2)
    box.querySelector('.stir').onclick = (e) => {
      const btn = e.currentTarget
      taps++
      btn.style.setProperty('--turn', taps)
      out.value =
        taps === 10 ? tr('Afiyet olsun', 'Enjoy your tea') : taps + ' / 10'
      btn.disabled = taps === 10
    }
  if (i === 3) {
    const layer = () => {
      for (let j = 0; j < 50; j++) {
        const btn = document.createElement('button')
        btn.setAttribute('aria-label', tr('Baloncuk ', 'Bubble ') + (j + 1))
        btn.style.setProperty('--bubble', colors[(j + taps) % 8])
        btn.onclick = () => {
          btn.disabled = true
          taps++
          effect(1)
          out.value =
            taps % 50
              ? (taps % 50) + ' / 50'
              : tr('Rahatladın mı?', 'Feeling lighter?')
          if (!(taps % 50)) {
            box.querySelector('.bubbles').replaceChildren()
            layer()
          }
        }
        box.querySelector('.bubbles').append(btn)
      }
    }
    layer()
  }
}
export function route() {
  let i = paths.indexOf(location.hash)
  if (location.hash === '#arkadas') i = 0
  if (i >= 0 && i < 4) {
    play(i, location.hash === '#arkadas')
    count('toy').then(showCount)
  } else $('#toybox')?.remove()
}
export function showCount(n) {
  if (n != null && $('#played'))
    $('#played').textContent = tr(
      'Bugün ' + n + ' oyuncak oynandı',
      n + ' toys played today',
    )
}
