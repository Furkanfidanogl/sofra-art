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
export const dayNumber = (d = new Date(), reset = 0) =>
  Date.UTC(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() - (d.getHours() < reset ? 1 : 0),
  ) / 86400000
export const cupIndex = (date, friend = false) =>
  (dayNumber(date, 7) + (friend ? 31 : 0)) % 60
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
const symbols = ['☕', '🏮', '🥄', '🫧', '☾', '◷', '✧', '♫']
export function toy(i, next = false) {
  return `<a class="toy" style="--paint:${colors[i]}" href="${paths[i][0] === '#' ? '/' : ''}${paths[i]}"><b aria-hidden="true">${symbols[i]}</b><span>${next ? '<small>' + tr('Rafta sıradaki', 'Next on the shelf') + '</small>' : ''}${names()[i]}</span></a>`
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
const signs =
  'Road|Bird|Heart|Fish|Key|Star|Moon|Tree|Door|Bridge|Flower|Cat|Ship|Lantern|Peacock|Horse|Ring|Stairs|Cloud|Sun'.split(
    '|',
  )
const hints =
  `A short and lovely journey lies ahead. There is good news at the other end.|That message is on its way. Your phone deserves a break too.|A little heart rests at the bottom of your cup. Someone owes you a kind word this week.|The fish promises abundance, but asks for patience first. Take your time today.|You have the key to a stubborn door. Remember to try it.|A star shines on the rim. Someone will notice a small thing you did.|The moon is full and so is your heart. Treat yourself this evening.|Your roots are strong and new branches are growing. What you start today will last.|A door stands ajar. Think twice before turning down an invitation.|A bridge is forming between two people. Today looks good for making peace.|A flower has opened in your cup. Your hard work is finally blooming.|A cat says you can afford to be a little fussy. You need not be everywhere at once.|A ship is approaching. An unexpected offer may be on board.|A lantern lights the path. Tonight a puzzle may solve itself.|The peacock has spread its feathers. Let someone see your hidden talent today.|A horse is galloping. You may surprise yourself with how quickly you finish.|A ring marks a bond. One message can bring an old friend closer.|One step at a time. Today’s little step will look bigger tomorrow.|Clouds pass. The grey sky in your head will clear this afternoon.|The sun rises from the bottom of your cup. Open the door to a little energy.|Two roads await, a short one and a scenic one. Choose the view today.|Two birds sit side by side. You and a friend will laugh at the same thought.|Little dots circle a heart. Count today’s small acts of love.|A fish swims upstream. The current is finally in your favour.|A small key opens a memory. You will be glad you remembered.|A shooting star! Make a small wish.|A crescent marks a new beginning. Today’s first try could become a habit.|Someone is resting under a tree. You can offer shade today.|A parcel sits at your door. A surprise is coming, possibly by courier.|Much water has passed under the bridge. An old hurt feels lighter today.|A seedling peeks out of the pot. Your patience is paying off.|A cat is asleep. You owe yourself a nap.|A ship has reached port. You have earned a little rest.|A lantern shines far away. Your words will reach further than you think.|There are colours everywhere. Something you wear will brighten someone’s day.|The horse is resting. Slow down and let the road open up.|A shining circle marks a finish. Crossing one thing off your list will feel wonderful.|You are near the top. Rest when you need to and keep going.|A heart-shaped cloud drifts by. Love might arrive from an unexpected direction.|The sun is overhead. A decision at noon will make you smile.|A fountain stands beside the road. Have some water and take a break.|A bird carries a branch. Peace and good news are close.|Two hearts touch. Tell someone you are glad they are here.|A school of fish gathers. There is room at a lively table for you.|The key fits. The answer may be simpler than you thought.|Stars line up. Today will run more smoothly than expected.|Moonlight falls across the sea. Someone you miss might be thinking of you too.|Fruit hangs from the branches. Your efforts are starting to pay off.|The door is wide open. Try saying yes today.|Two people meet in the middle of a bridge. A compromise could make you both smile.|A tulip has opened. Buy yourself flowers for no particular reason.|A cat looks out the window. Ask what you are curious about.|The sails are full. Let your idea catch the wind.|A small lantern is enough. That worry is smaller than it looks.|The peacock is dancing. Put on a song and spoil yourself.|A foal follows a horse. Your guidance will make someone’s day.|Two rings meet. A promise or a handshake is near.|The last step is in sight. That long task is almost done.|Rain brings a rainbow. Today’s small mishap has a bright ending.|A bright cup and a lovely reading. Smile and let the day do the rest.`.split(
    '|',
  )
const shades =
  'Turkuaz|Kayısı|Pembe|Ege mavisi|Güneş sarısı|Lavanta|Gümüş|Zeytin yeşili|Mercan|Krem|Turuncu|Lacivert|Kahverengi|Altın|Gök mavisi|Kırmızı|Bakır|Gece mavisi|Yeşil|Beyaz'.split(
    '|',
  )
const english =
  'Turquoise|Apricot|Pink|Aegean blue|Sunshine|Lavender|Silver|Olive|Coral|Cream|Orange|Navy|Brown|Gold|Sky blue|Red|Copper|Midnight blue|Green|White'.split(
    '|',
  )
export function fortune(date, friend = false) {
  const i = cupIndex(date, friend),
    [sign, text, color, time] = collection.cups[i]
  return en()
    ? [signs[i % 20], hints[i], english[shades.indexOf(color)], time]
    : [sign, text, color, time]
}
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
    turn.remove()
    box.querySelector('.coffee').classList.add('turned')
    box.querySelector('output').innerHTML =
      `<h3>${sign}</h3><p>${reading}</p><strong>${color} · ${time}</strong><p>${special}</p><small>${tr('Eğlence içindir, kehanet değil.', 'Just for fun, not a prediction.')}</small>
 <button data-download>${tr('Kartı indir', 'Download card')}</button><button data-friend>${tr('Arkadaşına bak', 'A cup for a friend')}</button>
 <form id="subscribe"><label>${tr('Her sabah fincanını e-postana göndereyim mi?', 'Get your cup by email each morning?')}<input type="email" required aria-label="E-mail" name="email" maxlength="254" placeholder="mail@example.com" autocomplete="email"></label><input name="website" hidden><small><a href="/gizlilik/" target="_blank" rel="noopener">${tr('Adresimi nasıl kullanıyorsunuz?', 'How is my address used?')}</a></small><button>${tr('Listeye katıl', 'Join the list')}</button><small role="status"></small></form>`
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
      try {
        if (location.hostname !== 'sofrart.tr') throw Error()
        const r = await fetch('/.netlify/functions/cups', { method: 'POST', body })
        if (!r.ok || (await r.json()).saved !== true) throw Error()
        form.textContent = tr('Listeye katıldın.', 'You joined the list.')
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
