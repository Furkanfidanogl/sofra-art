import './shop.js'
import { read, write } from './night-clock.js'
import { count, start } from './metrics.js'
import { collection } from './collection.js'
import {
  tr,
  en,
  dayNumber,
  fortune,
  colors,
  paths,
  toy,
  pop,
  route,
  effect,
  buzz,
  occasion,
  showCount,
} from './play.js'
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)]
const root = document.documentElement,
  home = !!$('#app')
if (!home)
  try {
    if (localStorage.getItem('sofra-lang') === 'en') root.lang = 'en'
  } catch {}
const day = dayNumber(),
  now = new Date()
const special = occasion(now)
const previous = read('visits-home', 0)
let visits = previous
if (home) {
  try {
    if (!sessionStorage.getItem('first-home')) {
      write('visits-home', ++visits)
      sessionStorage.setItem('first-home', 1)
    }
  } catch {}
}
const book = collection.books[day % 50]
const videos = ['lH-FrixuBRQ', 'hm9hKXlFZG4']
const channels = [
  {handle:'TheObsoleteHome', name:'The Obsolete Home'},
  {handle:'ShelfFlicks', name:'ShelfFlicks'},
]
function channel(i) {
  const {handle, name} = channels[i]
  return `<a class="film-channel" href="https://www.youtube.com/@${handle}" target="_blank" rel="noopener noreferrer">${name} ${glyph('M5 19 19 5M5 5h14v14')}</a>`
}
document.addEventListener('error', e => {
  if (e.target.matches?.('.episode img')) e.target.hidden = true
  if (e.target.matches?.('.reading-card img,.info-read img')) recoverCover(e.target)
}, true)
function recoverCover(img) {
  if (img.dataset.fallback) return
  img.dataset.fallback = 'true'
  img.removeAttribute('srcset')
  img.src = '/images/night/museum-moonrise.webp'
}
for (const img of all('.reading-card img,.info-read img')) {
  if (img.complete && !img.naturalWidth) recoverCover(img)
}
function film(id, title = '') {
  const name = title ? ' · ' + title : ''
  return `<button class="episode" data-video="${id}" data-film-title="${title}" aria-label="${tr('Bölümü oynat', 'Play episode')}${name}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy"><b aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M6 3 21 12 6 21Z"/></svg></b></button>`
}
const englishBooks = 'The Metamorphosis|The Trial|Pride and Prejudice|Pride and Prejudice|Persuasion|Sense and Sensibility|A Tale of Two Cities|A Christmas Carol|Anna Karenina|The Death of Ivan Ilyich|The Brothers Karamazov|Crime and Punishment|The Idiot|Notes from Underground|The Picture of Dorian Gray|The Picture of Dorian Gray|The Importance of Being Earnest|Frankenstein|Frankenstein|A Dream Within a Dream|The Raven|The Tell-Tale Heart|Dracula|Strange Case of Dr Jekyll and Mr Hyde|Treasure Island|Alice in Wonderland|Alice in Wonderland|Through the Looking-Glass|Hamlet|Hamlet|As You Like It|Romeo and Juliet|A Midsummer Night’s Dream|Twelfth Night|The Tempest|Jane Eyre|Wuthering Heights|Moby-Dick|Twenty Thousand Leagues Under the Seas|The Count of Monte Cristo|The Three Musketeers|Don Quixote|Inferno|The Odyssey|The Sign of Four|A Scandal in Bohemia|The Wonderful Wizard of Oz|The Great Gatsby|Mrs Dalloway|Walden'.split('|')
const englishDay = 'Anne of Green Gables|Anne of Green Gables|The Secret Garden|The Secret Garden|Little Women|Peter and Wendy|Society and Solitude|Alice in Wonderland|Lady Windermere’s Fan|Pride and Prejudice|Northanger Abbey|Sonnet 18|Hamlet|War and Peace|Les Misérables|The Wonderful Wizard of Oz|A Christmas Carol|Anne of Green Gables|Gone with the Wind|The Wizard of Oz|Dead Poets Society|Finding Nemo|Toy Story|Forrest Gump|The Shawshank Redemption|Up|Meet the Robinsons|Star Wars|Lilo & Stitch|The Lion King'.split('|')
function sourceLabel(label,title) {
  if (!en()) return label
  const author = label.includes(', ') ? label.split(', ')[0] + ', ' : ''
  return author + title + (label.match(/ \(\d{4}\)$/)?.[0] || '')
}
function bookCard() {
  return `<blockquote>${en() ? booksEn[day % 50] : book[0]}</blockquote><small>${sourceLabel(book[1],englishBooks[day % 50])}</small>${day % 50 === 0 ? '<a href="https://www.youtube.com/shorts/x6VEIjZvoA8">' + tr('Bu kitabı 60 saniyede izle', 'Watch this book in 60 seconds') + ' ↗</a>' : ''}`
}
const booksEn =
  `Gregor Samsa woke from uneasy dreams one morning to find himself transformed into a gigantic insect.|Someone must have slandered Josef K., for one morning he was arrested without having done anything wrong.|It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.|I declare after all there is no enjoyment like reading!|You pierce my soul. I am half agony, half hope.|I wish, as well as everybody else, to be perfectly happy; but, like everybody else, it must be in my own way.|It was the best of times, it was the worst of times.|I will honour Christmas in my heart, and try to keep it all the year.|All happy families are alike; each unhappy family is unhappy in its own way.|Ivan Ilyich’s life had been most simple and most ordinary and therefore most terrible.|Above all, don’t lie to yourself.|Pain and suffering are always inevitable for a large intelligence and a deep heart.|Beauty will save the world.|I am a sick man… I am a spiteful man.|The only way to get rid of a temptation is to yield to it.|To define is to limit.|I never travel without my diary. One should always have something sensational to read in the train.|Beware; for I am fearless, and therefore powerful.|Nothing is so painful to the human mind as a great and sudden change.|All that we see or seem is but a dream within a dream.|Quoth the Raven, “Nevermore.”|True! Nervous, very, very dreadfully nervous I had been and am; but why will you say that I am mad?|Welcome to my house! Enter freely and of your own will!|Man is not truly one, but truly two.|Fifteen men on the dead man’s chest — Yo-ho-ho, and a bottle of rum!|Curiouser and curiouser!|Begin at the beginning, and go on till you come to the end: then stop.|Sometimes I’ve believed as many as six impossible things before breakfast.|To be, or not to be, that is the question.|There is nothing either good or bad, but thinking makes it so.|All the world’s a stage.|Parting is such sweet sorrow.|The course of true love never did run smooth.|Some are born great, some achieve greatness, and some have greatness thrust upon ’em.|We are such stuff as dreams are made on.|I am no bird; and no net ensnares me.|Whatever our souls are made of, his and mine are the same.|Call me Ishmael.|The sea is everything.|All human wisdom is contained in these two words: wait and hope.|All for one, one for all.|Until death all is life.|Midway through our life’s journey I found myself in a dark wood.|Tell me, Muse, of that resourceful man.|When you have eliminated the impossible, whatever remains, however improbable, must be the truth.|You see, but you do not observe.|You have plenty of courage, I am sure. All you need is confidence in yourself.|So we beat on, boats against the current, borne back ceaselessly into the past.|Mrs Dalloway said she would buy the flowers herself.|I went to the woods because I wished to live deliberately.`.split(
    '|',
  )
const daylight =
  `Isn’t it nice to think that tomorrow is a new day with no mistakes in it yet?|I’m so glad I live in a world where there are Octobers.|If you look the right way, you can see that the whole world is a garden.|Where you tend a rose, a thistle cannot grow.|I’m not afraid of storms, for I’m learning how to sail my ship.|The moment you doubt whether you can fly, you cease forever to be able to do it.|Write it on your heart that every day is the best day in the year.|It’s no use going back to yesterday, because I was a different person then.|We are all in the gutter, but some of us are looking at the stars.|Think only of the past as its remembrance gives you pleasure.|Anyone who has no pleasure in a good novel must be intolerably stupid.|Shall I compare thee to a summer’s day?|To thine own self be true.|The two most powerful warriors are patience and time.|To love or to have loved, that is enough.|There is no place like home.|God bless us, every one!|Kindred spirits are not so scarce as I used to think.|After all, tomorrow is another day!|There’s no place like home.|Carpe diem. Seize the day, boys.|Just keep swimming.|To infinity and beyond!|Life is like a box of chocolates.|Get busy living or get busy dying.|Adventure is out there!|Keep moving forward.|May the Force be with you.|Ohana means family.|Hakuna matata.`.split(
    '|',
  )
let people = 0,
  lit = false,
  lastHour = -1
function greet() {
  const awake = $('[data-awake]')
  if (awake) awake.textContent = people ? tr('Şu an burada', 'Here now') + ' · ' + people : ''
  if (!home) return
  const date = new Date(),
    hour = date.getHours()
  const part =
    hour < 6
      ? tr('gecesi', 'night')
      : hour < 12
        ? tr('sabahı', 'morning')
        : hour < 19
          ? tr('öğleden sonra', 'afternoon')
          : tr('akşamı', 'evening')
  const salute =
    date.toLocaleDateString(en() ? 'en' : 'tr', { weekday: 'long' }) +
    ' ' +
    part +
    tr(' · Marmaris’ten selam', ' · Hello from Marmaris') +
    (people ? ' · ' + people + tr(' kişi burada', ' here') : '')
  const label = $('.salute')
  if (label.textContent !== salute) label.textContent = salute
  lastHour = hour
  const flies = $('.flies')
  const count = Math.min(40, people || (lit ? 7 : 0))
  if (flies.childElementCount === count) return
  flies.innerHTML = Array.from(
    { length: count },
    (_, i) =>
      `<i style="left:${(i * 43 + 18) % 96}%;top:${(i * 37 + 24) % 90}%;animation-delay:-${i * 0.7}s"></i>`,
  ).join('')
}
function setPainting(pic, key, base) {
  const painting = pic.querySelector('img:not([data-fade])')
  const previous = pic.dataset.imageTheme
  const old = pic.querySelector('img[data-fade]')
  // A second choice may arrive before the first one has decoded.
  const visible = painting.naturalWidth ? painting.currentSrc : old?.src
  const change = previous !== key && (previous || key !== 'day')
  pic.dataset.imageTheme = key
  pic.dataset.ready = 'true'
  old?.remove()
  let fade
  if (change && visible && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fade = new Image()
    fade.dataset.fade = ''
    fade.alt = ''
    fade.src = visible
    // Keep it before <source> so it cannot switch along with the new image.
    pic.prepend(fade)
  }
  painting.onload = async () => {
    if (!fade?.isConnected) return
    try {
      await painting.decode()
      if (fade.isConnected)
        await fade.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380 }).finished
    } catch {
      // A later selection can interrupt decoding or the animation.
    } finally {
      fade.remove()
    }
  }
  painting.onerror = () => {
    // Browsers choose the first supported format even if its request fails.
    const failed = painting.currentSrc
    if (failed.endsWith('.avif')) {
      for (const source of pic.querySelectorAll('source[type="image/avif"]'))
        source.removeAttribute('srcset')
    } else if (failed.endsWith('-mobile.webp')) {
      pic.querySelector('source:not([type])')?.removeAttribute('srcset')
    } else if (failed.endsWith('.webp')) {
      painting.onerror = null
      painting.src = visible || base + '-tiny.webp'
    }
  }
  if (change) {
    for (const source of pic.querySelectorAll('source')) {
      source.srcset = base + (source.media ? '-mobile' : '') + (source.type ? '.avif' : '.webp')
    }
    painting.src = base + '.webp'
    pic.style.backgroundImage = 'url(' + base + '-tiny.webp)'
  } else if (painting.complete && !painting.naturalWidth) painting.onerror()
}
function theme() {
  const key = root.dataset.light || 'day',
    daytime = key === 'day',
    dusk = key === 'dusk'
  syncPicker()
  if (!home) return
  const suffix = daytime ? '' : '-' + key
  const pic = $('.hero picture')
  if (pic.dataset.imageTheme !== key || !pic.dataset.ready) {
    setPainting(pic, key, '/images/night/hero' + suffix)
  }
  const sky = $('[data-sky]')
  delete sky.dataset.question
  sky.textContent = daytime ? '☁' : '✦'
  sky.setAttribute(
    'aria-label',
    daytime
      ? tr('Bulut seyret', 'Watch the cloud')
      : tr('Yıldızı yakala', 'Catch a star'),
  )
  setDailyQuote(daytime)
  greet()
}
function setDailyQuote(daytime) {
  const quote = $('.daily-quote'),
    credit = $('.daily-thought .daily-credit')
  quote.dataset.night ??= quote.textContent
  credit.dataset.night ??= credit.textContent
  quote.textContent = daytime
    ? '“' + (en() ? daylight[day % 30] : collection.day[day % 30][0]) + '”'
    : quote.dataset.night
  credit.textContent = daytime
    ? sourceLabel(collection.day[day % 30][1],englishDay[day % 30])
    : credit.dataset.night
  const pin = $('.daily-thought a')
  const url = new URL(pin.href)
  url.searchParams.set('description', quote.textContent)
  pin.href = url
}
const heroVisibility = new IntersectionObserver(entries => {
  for (const entry of entries)
    entry.target.classList.toggle('offscreen', !entry.isIntersecting)
})

const lightIcons = {
  auto: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18v18M12 6a6 6 0 0 1 0 12Z',
  day: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  dusk: 'M3 17h18M6 21h12M6 17a6 6 0 0 1 12 0M12 5v3M4 9l2 2m14-2-2 2',
  midnight: 'M20.8 14a9 9 0 0 1-10.9-11 9.2 9.2 0 1 0 10.9 11Z',
}
function glyph(path) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
}
function syncPicker() {
  const trigger = $('.light-picker')
  if (!trigger) return
  let choice
  try { choice = localStorage.getItem('sofra-light') } catch {}
  trigger.innerHTML = glyph(lightIcons[root.dataset.light] || lightIcons.auto)
  for (const option of all('[data-theme-option]')) {
    option.setAttribute('aria-checked', String(option.dataset.themeOption === (choice || 'auto')))
  }
}
function mountPicker(header) {
  $('.light-slot')?.remove()
  $('.light-picker')?.remove()
  $('#light-menu')?.remove()
  const label = tr('Tema seç', 'Theme')
  const labels = tr(['Otomatik', 'Gündüz', 'Alacakaranlık', 'Gece yarısı'], ['Automatic', 'Day', 'Dusk', 'Midnight'])
  header.insertAdjacentHTML(header.matches('header') ? 'beforeend' : 'afterbegin',
    `<button type="button" class="light-picker" popovertarget="light-menu" aria-haspopup="menu" aria-label="${label}" title="${label}"></button>`)
  document.body.insertAdjacentHTML('beforeend',
    `<div id="light-menu" role="menu" aria-label="${label}" popover>
      ${Object.entries(lightIcons).map(([key,path],i)=>`<button type="button" role="menuitemradio" tabindex="-1" data-theme-option="${key}">${glyph(path)}${labels[i]}${glyph('M5 12l4 4L19 6')}</button>`).join('')}
    </div>`)
  const trigger = $('.light-picker'), menu = $('#light-menu')
  const options = [...menu.children]
  menu.onbeforetoggle = e => {
    if (e.newState !== 'open') return
    const rect = trigger.getBoundingClientRect()
    menu.style.left = Math.max(10, Math.min(innerWidth - 220, rect.left + rect.width / 2 - 105)) + 'px'
    menu.style.top = Math.max(10, Math.min(innerHeight - 204, rect.bottom + 6)) + 'px'
  }
  menu.ontoggle = e => {
    if (e.newState === 'open') {
      menu.querySelector('[aria-checked=true]')?.focus({preventScroll:true})
      window.addEventListener('resize', close)
    } else window.removeEventListener('resize', close)
  }
  function close() { if (menu.matches(':popover-open')) menu.hidePopover() }
  trigger.onkeydown = e => {
    if (['ArrowDown','ArrowUp'].includes(e.key)) {
      e.preventDefault()
      menu.showPopover()
    }
  }
  menu.onkeydown = e => {
    if (e.key === 'Tab') return close()
    const i = options.indexOf(e.target)
    const index = {ArrowUp:i+3, ArrowDown:i+1, Home:0, End:3}[e.key]
    if (index !== undefined) {
      e.preventDefault()
      options[index % 4].focus()
    }
  }
  for (const option of options) option.onclick = () => {
    try { localStorage.setItem('sofra-light', option.dataset.themeOption) } catch {}
    document.dispatchEvent(new Event('lightchoice'))
    syncPicker()
    close()
    trigger.focus({preventScroll:true})
  }
}
const dockIcons = [
  lightIcons.day,
  'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 9h2a3 3 0 1 1 0 6h-2M3 22h15M9 5V2m4 3V2',
  'M10 4q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9ZM19 2v6m-3-3h6',
  'M5 3h14v18H5zM9 3v18m3-13h4m-4 4h3',
]
function shell() {
  $('.dock')?.remove()
  document.body.insertAdjacentHTML(
    'beforeend',
    `<nav class="dock" aria-label="${tr('Hızlı erişim', 'Quick links')}">${['/#bu-gece', '/#fincan', '/#oyuncaklar', '/defter/'].map((path, i) => `<a href="${path}">${glyph(dockIcons[i])}${tr(['Bugün', 'Fincan', 'Oyuncaklar', 'Defter'], ['Today', 'Cup', 'Toys', 'Journal'])[i]}</a>`).join('')}</nav>`,
  )
  const header =
    $('.header-actions') || $('.rr-header-actions') || $('header') || $('main')
  if (!header) return
  mountPicker(header)
  const nav = $('.info-nav')
  if (nav && !$('.info-toggle')) {
    nav.id ||= 'info-nav'
    nav.insertAdjacentHTML('beforebegin', `<button class="info-toggle" aria-controls="${nav.id}" aria-expanded="false">${tr('Menü','Menu')}</button>`)
    const toggle = $('.info-toggle')
    toggle.onclick = () => toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
    header.addEventListener('keydown', e => {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded','false')
        toggle.focus()
      }
    })
  }
  if (!home) {
    theme()
    return
  }
  const hero = $('.hero')
  heroVisibility.disconnect()
  heroVisibility.observe(hero)
  hero.querySelectorAll('button').forEach((button) => (button.disabled = false))
  hero.classList.toggle('lit', lit)
  $('[data-light-candle]').setAttribute('aria-pressed', lit)
  if (lit)
    $('[data-light-candle]').textContent = tr(
      'Oda ısındı.',
      'The room is warm.',
    )
  if (!$('#oyuncaklar')) {
    all('.hero .season,.hero .thanks').forEach(el=>el.remove())
    $('#bu-gece').insertAdjacentHTML(
      'afterend',
      `<section class="night-block" id="oyuncaklar"><h2>${tr('Oyuncak Rafı', 'Toy shelf')}</h2><p id="played"></p><div class="shelf">${paths.map((_, i) => toy(i)).join('')}</div></section>`,
    )
    $('.daily-thought').insertAdjacentHTML(
      'afterend',
      `<article class="daily-item book"><span class="eyebrow">${tr('Günün kitap alıntısı', 'Book of the day')}</span>${bookCard()}</article>`,
    )
    $('#dukkan').insertAdjacentHTML(
      'beforebegin',
      `<section class="night-block" id="izleme"><h2>${tr('İzleme Odası', 'Screening room')}</h2><div class="cinemas">${videos.map((id, i) => `<article style="--paint:${colors[3 - i]}">${film(id, channels[i].name)}${channel(i)}</article>`).join('')}</div></section>`,
    )
    $('.footer-links').insertAdjacentHTML('beforeend', channel(0) + channel(1))
    const tomorrow = fortune(
      new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12),
    )
    $('#dukkan').insertAdjacentHTML(
      'afterend',
      `<div class="sunrise"><small>${tr('Yarın fincanında bir işaret var', 'A sign in tomorrow’s cup')} · ${tomorrow[0]}</small><h2>${tr('Yarın yeni bir fincan seni bekliyor.', 'A fresh cup awaits you tomorrow.')}</h2></div>`,
    )
    const cards = all('.reading-card,.shop-card,.daily-item,.shelf .toy')
    const cat = document.createElement('button')
    cat.className = 'hidden-cat'
    cat.style.visibility = 'hidden'
    cat.textContent = '🐈'
    cat.setAttribute('aria-label', tr('Gizli kedi', 'Hidden cat'))
    const original = cards[day % cards.length]
    const holder = original.parentElement
    const slot = [...holder.children].indexOf(original)
    holder.style.position = 'relative'
    let pending = false
    const positionCat = () => {
      pending = false
      if (!holder.isConnected) return resize.disconnect()
      // Daily cards can be replaced after the public feed arrives.
      const place = holder.children[slot]
      if (!place || place === cat) return
      const top = place.offsetTop + 8, left = place.offsetLeft + place.offsetWidth - 45
      cat.style.top = top + 'px'
      cat.style.left = left + 'px'
      cat.style.visibility = 'visible'
    }
    // Coalesce feed and size changes, and keep layout work out of resize delivery.
    cat.reposition = () => {
      if (pending) return
      pending = true
      requestAnimationFrame(positionCat)
    }
    const resize = new ResizeObserver(cat.reposition)
    resize.observe(holder)
    cat.style.right = 'auto'
    holder.append(cat)
    cat.onclick = () => {
      write('cat', day)
      pop(
        tr('Bugünün kedisini buldun', 'You found today’s cat'),
        '<a href="/defter/">🐈 ' + tr('Defter', 'Journal') + '</a>',
        colors[1],
      )
    }
    const dates = [...new Set([...read('calendar-visits',[]),day])].slice(-14),
      monday = day - ((now.getDay() + 6) % 7)
    write('calendar-visits',dates)
    $('.streak').insertAdjacentHTML(
      'beforeend',
      `<span class="week">${Array.from({ length: 7 }, (_, i) => `<i class="${dates.includes(monday + i) || monday + i === day ? 'on' : ''}"></i>`).join('')}</span>`,
    )
    $('.night-question').style.setProperty('--paint', colors[day % 8])
    all('.reading-card').forEach(badge)
    if (!now.getDay()) {
      const music = new Audio('/audio/breakfast.m4a')
      music.preload = 'none'
      music.volume = 0.25
      const listen = document.createElement('button')
      listen.dataset.breakfast = ''
      listen.className = 'btn btn-ghost'
      listen.textContent = tr('Kahvaltı müziğini aç', 'Breakfast music')
      listen.onclick = () => {
        if (music.paused) {
          music.play().catch(() => {})
          listen.textContent = tr('Durdur', 'Pause')
        } else {
          music.pause()
          listen.textContent = tr('Kahvaltı müziğini aç', 'Breakfast music')
        }
      }
      music.onended = () =>
        (listen.textContent = tr('Kahvaltı müziğini aç', 'Breakfast music'))
      $('.daily-music').append(listen)
    }
    if (special) {
      hero.classList.add('holiday')
      $('.hero-buttons').insertAdjacentHTML(
        'afterend',
        '<p class="season">' + special + '</p>',
      )
    }
    if (location.hash === '#tesekkur' || location.pathname === '/tesekkur/')
      $('.hero-buttons').insertAdjacentHTML(
        'afterend',
        `<p class="thanks">🕯 ${tr('Sofra’yı ayakta tuttuğun için teşekkürler', 'Thank you for keeping Sofra alive')}</p>`,
      )
  }
  if (visits > 1) {
    let line = $('.hero-quiet-note')
    if (!line) {
      $('.hero-buttons').insertAdjacentHTML(
        'afterend',
        '<p class="hero-quiet-note"></p>',
      )
      line = $('.hero-quiet-note')
    }
    const candles = read('candles', {})
    line.textContent =
      tr('Tekrar hoş geldin.', 'Welcome back.') +
      (candles.day === day - 1
        ? tr(
            ' Dün ' + candles.n + ' mum yakmıştın.',
            ' Yesterday you lit ' + candles.n + ' candles.',
          )
        : '')
  }
  if (
    visits === 3 &&
    !read('dismissed', false) &&
    matchMedia('(max-width:760px)').matches
  ) {
    $('#oyuncaklar').insertAdjacentHTML(
      'beforeend',
      `<aside id="install">${tr('Sofra’yı ana ekranına ekle, her sabah bir fincan.', 'Add Sofra to your home screen for a daily cup.')} <small>${tr('Tarayıcı menüsü → Ana ekrana ekle', 'Browser menu → Add to Home Screen')}</small><button aria-label="${tr('Kapat', 'Close')}">×</button></aside>`,
    )
    $('#install button').onclick = () => {
      write('dismissed', true)
      $('#install').remove()
    }
  }
  theme()
  count('toy', true).then(showCount)
  tintArtwork()

}
document.addEventListener('daily-updated', () => {
  $('.daily-strip .hidden-cat')?.reposition?.()
  setDailyQuote(root.dataset.light === 'day')
  tintArtwork()
})
function tintArtwork() {
  const art = $('.daily-artwork')
  const tint = () => {
    try {
      const canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d')
      canvas.width = canvas.height = 32
      ctx.drawImage(art, 0, 0, 32, 32)
      const pixels = ctx.getImageData(0, 0, 32, 32).data
      const bins = new Map()
      let dominant
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] < 128) continue
        const rgb = pixels.subarray(i, i + 3)
        const key = rgb.reduce((k, c) => k * 8 + (c >> 5), 0)
        const bin = bins.get(key) || { n: 0, sum: [0, 0, 0] }
        bin.n++
        rgb.forEach((c, j) => bin.sum[j] += c)
        bins.set(key, bin)
        if (!dominant || bin.n > dominant.n) dominant = bin
      }
      if (!dominant) return
      art.parentElement.style.boxShadow =
        '0 0 48px 4px rgba(' +
        dominant.sum.map(c => Math.round(c / dominant.n)).join(',') +
        ',.42)'
    } catch {}
  }
  const scheduleTint = () => {
    if (!art.naturalWidth) return
    const update = () => { if (art.isConnected) tint() }
    if ('requestIdleCallback' in window) requestIdleCallback(update, {timeout:900})
    else requestAnimationFrame(update)
  }
  if (art.complete) scheduleTint()
  else art.addEventListener('load', scheduleTint, {once:true})
}
function badge(node) {
  const text = node.textContent.match(/(\d+)\s*(?:dk|min)/)
  const two = Number(text?.[1] || 2) > 2
  const label = two ? tr('2 çay', '2 cups of tea') : tr('1 çay', '1 cup of tea')
  node.insertAdjacentHTML('afterbegin', `<span class="tea-label">${label}</span>`)
}
function pages() {
  if (location.pathname === '/defter/' && read('cat', 0) === day)
    $('main').insertAdjacentHTML(
      'afterbegin',
      '<p>🐈 ' +
        tr('Bugünün kedisini buldun', 'You found today’s cat') +
        '</p>',
    )
  const i = paths.indexOf(location.pathname)
  if (i >= 4) {
    count('toy')
    $('main').insertAdjacentHTML('beforeend', toy((i + 1) % 8, true))
  }
  if (location.pathname === '/oku/') {
    const excerpts = en() ? [
      ['A Christmas Carol · Charles Dickens (1843)', 'I have always thought of Christmas as a good time. A kind, forgiving, generous, pleasant time. The one time in the long year when people open their closed hearts freely. Even if it never put a single gold coin in my pocket, I believe it has done me good and will do me good.', 'Open one heart a little today. Your own will do.'],
      ['Walden · Henry David Thoreau (1854)', 'I went to the woods because I wished to live deliberately, to face only the essential facts of life, and see if I could not learn what it had to teach. I did not wish to discover, when I came to die, that I had never lived.', 'No woods nearby? Try five minutes by a window.'],
      ['The Secret Garden · Frances Hodgson Burnett (1911)', 'At first people refuse to believe that a strange new thing can be done. Then they begin to hope it can be done. Then they see it can be done. Then it is done and all the world wonders why it was not done centuries ago.', 'That odd little idea might be the first seed in your garden.'],
      ['White Nights · Fyodor Dostoevsky (1848)', 'May your sky always be clear and your sweet smile always bright and free of care. A thousand thanks for that one minute of happiness you gave a lonely, grateful heart. My God, a whole minute of happiness! Is that too little for an entire life?', 'Find your one minute today. That will do.'],
      ['The Wind in the Willows · Kenneth Grahame (1908)', 'Believe me, my young friend, there is nothing, absolutely nothing, half so much worth doing as simply messing about in boats. Just messing about. In them or out of them, it makes no difference. Nothing seems really to matter, and that is the beauty of it.', 'Make time to potter today, with no particular end in mind.'],
    ] : collection.long
    if (en()) {
      $('.info-kicker').textContent='Reading room'
      $('main h1').textContent='Stories to read while the tea brews'
      $('.lede').textContent='Choose a short story or essay.'
      const filters=['All','Slow down','Art','Small things']
      all('[data-topic-filter]').forEach((el,i)=>el.textContent=filters[i])
      $('.info-filters').setAttribute('aria-label','Filter by topic')
      const texts=[
        ['Night Train · The Last Compartment','Half a scarf to knit before morning.'],
        ['For anyone awake at 3 am','Waking up does not mean something is wrong.'],
        ['Taking the side of small things','Coffee while it is still warm and an unexpected smile.'],
        ['Do we have to understand a painting?','Sometimes simply looking is enough.'],
        ['Slowing down is a way of arriving','A few minutes without filling every gap.']
      ]
      all('.info-read').forEach((el,i)=>{
        el.querySelector('h2').textContent=texts[i][0]
        el.querySelector('p').textContent=texts[i][1]
        el.querySelector('span').textContent=(el.textContent.match(/\d+/)?.[0] || 2)+' min'
        const link=el.querySelector('.info-read-link')
        if(link)link.textContent='Read →'
      })
    }
    all('.info-read').forEach(badge)
    $('main').insertAdjacentHTML(
      'beforeend',
      `<section class="sips"><h2>${tr('Bir çaylık alıntılar','Tea break reads')}</h2>${excerpts.map(([title, quote, note]) => `<article><span class="tea-label">${tr('1 çay','1 tea')}</span><h3>${title}</h3><blockquote>${quote}</blockquote><p>${tr('Sofra notu','Sofra note')} · ${note}</p></article>`).join('')}</section>`,
    )
    $('main').insertAdjacentHTML('beforeend', `<section class="sips"><h2>ShelfFlicks</h2><div class="cinemas">
      <article><h3>${tr('Dönüşüm','The Metamorphosis')} · Franz Kafka</h3><p>${tr('Gregor bir böcek olarak uyandığında neden önce treni düşünüyor?', 'Why does Gregor worry about the train when he wakes up as an insect?')}</p>${film('x6VEIjZvoA8',tr('Dönüşüm','The Metamorphosis'))}</article>
      <article><h3>${tr('Küçük Prenses','A Little Princess')} · Frances Hodgson Burnett</h3><p>${tr('Sara altı çörek aldı. Peki neden yalnızca birini yedi?', 'Sara bought six buns. Why did she eat only one?')}</p>${film('hm9hKXlFZG4',tr('Küçük Prenses','A Little Princess'))}</article>
    </div></section>`)
  }
  const slugs = [
    'gece-treni',
    'kucuk-seylerin-tarafini-tutmak',
    'bir-resmi-anlamak-zorunda-miyiz',
    'yavaslamak-da-bir-yere-varmaktir',
    'gece-uc',
  ]
  const pos = slugs.indexOf(location.pathname.split('/')[2])
  if (pos >= 0) {
    badge($('main'))
    $('main').insertAdjacentHTML(
      'beforeend',
      `<div class="after-read"><a href="/#eser-nga-61379">${tr('Şemsiyeli Kadın','Woman with a Parasol')} ↗</a><a href="/oku/${slugs[(pos + 1) % slugs.length]}/">${tr('Sıradaki yazı','Next essay')} →</a>${toy(pos % 4)}</div>`,
    )
    const text = $('main').textContent
    for(const [pattern,id] of [[/Dönüşüm|The Metamorphosis/i,'x6VEIjZvoA8'],[/Küçük Prenses|A Little Princess/i,'hm9hKXlFZG4']])
      if(pattern.test(text))$('main').insertAdjacentHTML('beforeend',film(id))
  }
}
let balloon = read('balloon', Math.floor(Math.random() * 6))
function surprise(fixed) {
  const i = fixed ?? balloon
  if (fixed == null) {
    balloon = (balloon + 1) % 6
    write('balloon', balloon)
    effect(1)
    count('balloon')
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)]
  const id = pick([
    'hm9hKXlFZG4',
    'x6VEIjZvoA8',
    'lH-FrixuBRQ',
    'M_GjJf34VZQ',
    'Y_BTlRtbXZ0',
    '61Gkb-b2IkI',
  ])
  const art = pick(all('.art-image-button'))
  const content = [
    `<a href="/#eser-${art?.dataset.id || 'moon'}"><img src="${art?.querySelector('img')?.src || '/images/night/museum-wave.webp'}" alt="">${tr('Yakından bak', 'Look closer')} →</a>`,
    bookCard(),
    toy(7),
    `<a href="/gece/${String(1 + Math.floor(Math.random() * 16)).padStart(3, '0')}/">${tr('Arşivden bir gece', 'Open the archive')} →</a>`,
    toy(Math.floor(Math.random() * 7)),
    film(id),
  ][i]
  pop(
    tr(
      [
        'Bir eser',
        'Kitap alıntısı',
        'Bir ses',
        'Eski bir gece',
        'Bir oyuncak',
        'Kısa film',
      ],
      ['Art', 'Book', 'Sound', 'Archive', 'Toy', 'Short film'],
    )[i],
    content,
    colors[i],
  )
}
start()
shell()
if (!home) pages()
else {
  route()
  if (['#izleme','#oyuncaklar'].includes(location.hash)) $(location.hash)?.scrollIntoView()
  addEventListener('hashchange', route)
  document.addEventListener('sofra-render', shell)
  if (visits === 1 && !previous && !read('candles', null))
    setTimeout(() => {
      if (!read('candles', null))
        $('[data-light-candle]')?.setAttribute(
          'data-hint',
          tr('Mum ışığını dene', 'Try candlelight'),
        )
    }, 3000)
  if (!location.hash && read('visits', {}).count === 7 && !read('seventh', false)) {
    buzz()
    write('seventh', true)
    pop(
      tr('7 gece oldu!', 'Seven nights!'),
      '<div class="rise">' + '🕯 '.repeat(7) + '</div>',
      colors[1],
    )
  }
  setInterval(() => {
    if (new Date().getHours() !== lastHour) {
      if (
        new Date().getHours() === 7 &&
        ['#fincan', '#arkadas'].includes(location.hash)
      )
        route()
      greet()
    }
  }, 10000)
  document.addEventListener('noted', () => {
    $('.night-question').style.setProperty('--paint', colors[(day + 1) % 8])
    const plane = document.createElement('span')
    plane.className = 'plane'
    plane.textContent = '✈'
    $('.night-question').append(plane)
    setTimeout(() => plane.remove(), 1600)
  })
  if (location.hostname === 'sofrart.tr') {
    const episodes = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      episodes.disconnect()
      document.removeEventListener('sofra-render', observeFilms)
      fetch('/.netlify/functions/episodes')
        .then(r => r.json())
        .then(ids => ids.forEach((id, i) => {
          if (!/^[\w-]{11}$/.test(id) || videos[i] === id) return
          videos[i] = id
          const button = all('#izleme article')[i]?.querySelector('button.episode')
          // Never replace a playing iframe or move keyboard focus.
          if (!button) return
          button.dataset.video = id
          const poster = button.querySelector('img')
          if (poster) {
            poster.hidden = false
            poster.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'
          }
        }))
        .catch(() => {})
    }, {rootMargin:'1400px 0px'})
    function observeFilms() {
      episodes.disconnect()
      const room = $('#izleme')
      if (room) episodes.observe(room)
    }
    observeFilms()
    document.addEventListener('sofra-render', observeFilms)
  }
}
if (location.hostname === 'sofrart.tr') {
    const visitor = read('presence', {})
    if (visitor.day !== day) {
      visitor.id = crypto.randomUUID()
      visitor.day = day
      write('presence', visitor)
    }
    async function pulse() {
      if (document.hidden) return
      try {
        const r = await fetch('/.netlify/functions/pulse?event=here', {
          method: 'POST',
          body: visitor.id,
        })
        const n = r.ok && await r.json()
        people = Number.isSafeInteger(n) && n > 0 ? n : 0
      } catch {
        people = 0
      }
      greet()
    }
    pulse()
    setInterval(pulse, 60000)
    addEventListener('offline', () => {
      people = 0
      greet()
    })
}
document.addEventListener('lightchange', theme)
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button) return
  if (button.matches('[data-light-candle]')) {
    lit = !lit
    delete button.dataset.hint
    $('.hero').classList.toggle('lit', lit)
    button.setAttribute('aria-pressed', lit)
    button.textContent = lit
      ? tr('Oda ısındı.', 'The room is warm.')
      : tr('Mumu yak', 'Light the candle')
    if (lit) {
      effect(0)
      count('candle')
      const old = read('candles', {})
      write('candles', { day, n: old.day === day ? old.n + 1 : 1 })
    }
    greet()
  }
  if (button.matches('[data-balloon]')) surprise()
  if (button.matches('[data-sky]')) {
    if (root.dataset.light === 'day') {
      button.textContent = ['🐈', '🐟', '☕'][Math.floor(Math.random() * 3)]
      button.dataset.question = tr('Sen ne görüyorsun?', 'What do you see?')
    } else surprise(1)
  }
  if (button.dataset.video) {
    const moveFocus = document.activeElement === button
    const iframe = document.createElement('iframe')
    iframe.title = tr('Kısa film', 'Short film')
    if (button.dataset.filmTitle) iframe.title += ' · ' + button.dataset.filmTitle
    iframe.allow = 'autoplay; fullscreen'
    iframe.src =
      'https://www.youtube-nocookie.com/embed/' +
      button.dataset.video +
      '?autoplay=1'
    button.replaceWith(iframe)
    if (moveFocus) iframe.focus({preventScroll:true})
  }
})
if (
  matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)')
    .matches
) {
  const glow = document.createElement('i')
  glow.className = 'pointer-glow'
  glow.setAttribute('aria-hidden', 'true')
  let frame = 0, x, y
  addEventListener('pointermove', e => {
    if (root.dataset.light === 'day') return
    x = e.clientX
    y = e.clientY
    if (!frame) frame = requestAnimationFrame(() => {
      glow.style.transform = 'translate(' + x + 'px,' + y + 'px)'
      if (!glow.isConnected) document.body.append(glow)
      frame = 0
    })
  }, {passive: true})
}

// Checkout is hosted by Gumroad. A visit alone never confirms a purchase.
let checkoutStarted = 0
const checkoutKey = 'sofra:shop-visit'
try { checkoutStarted = Number(sessionStorage.getItem(checkoutKey)) || 0 } catch {}
function rememberShopLink(event) {
  const link = event.target.closest('a')
  if (link?.origin !== 'https://fatihfidanogl.gumroad.com' || !/^\/l\/(ggxult|bjtnhk|fytkay|izrsyt)$/.test(link.pathname)) return
  checkoutStarted = Date.now()
  try { sessionStorage.setItem(checkoutKey, String(checkoutStarted)) } catch {}
}
function clearShopLink() {
  checkoutStarted = 0
  try { sessionStorage.removeItem(checkoutKey) } catch {}
  $('#shop-return')?.remove()
}
function onShopReturn() {
  if (!checkoutStarted || document.hidden || !document.hasFocus()) return
  if (Date.now()-checkoutStarted > 3600000 || $('.thanks')) return clearShopLink()
  if ($('#shop-return')) return
  const panel = document.createElement('aside')
  panel.id = 'shop-return'
  panel.setAttribute('aria-label',tr('Dükkândan dönüş','Back from the shop'))
  panel.innerHTML = `<p>${tr('Gumroad’da satın almayı tamamladın mı?', 'Did you complete your purchase on Gumroad?')}</p>
    <a class="btn btn-primary" href="/tesekkur/">${tr('Evet, mumumu yak', 'Yes, light my candle')}</a>
    <button type="button" class="btn btn-ghost">${tr('Kapat', 'Close')}</button>`
  panel.querySelector('button').onclick = clearShopLink
  panel.querySelector('a').onclick = () => {
    checkoutStarted = 0
    try { sessionStorage.removeItem(checkoutKey) } catch {}
  }
  const host = $('dialog[open]') || document.body
  host.append(panel)
  if (host !== document.body) host.addEventListener('close',()=>panel.remove(),{once:true})
}
document.addEventListener('click',rememberShopLink,true)
window.addEventListener('focus',onShopReturn)
window.addEventListener('pageshow',onShopReturn)
document.addEventListener('visibilitychange',onShopReturn)
onShopReturn()
