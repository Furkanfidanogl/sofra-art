// Run the built site in a fresh browser, with no production traffic or account data.
// Usage: node scripts/check-browser.cjs firefox (see the quality workflow).
const assert = require('node:assert/strict')
const {setTimeout: delay} = require('node:timers/promises')
const fs = require('node:fs')
const path = require('node:path')
const playwright = require('playwright')
const engine = process.argv[2] || 'firefox'
const dist = path.resolve(__dirname, '../dist')
const origin = 'http://127.0.0.1'

async function checkLateStyles(page) {
  // Start both requests after the first measurement. Holding them in flight also
  // blocks font readiness in Firefox and WebKit.
  const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
  await page.route(origin+'/', route => route.fulfill({
    contentType: 'text/html; charset=utf-8',
    body: html.replaceAll('data-full-style href=', 'data-full-style data-test-href=')
  }), {times:1})
  const geometry = () => page.evaluate(async () => {
    await document.fonts.ready
    return ['.hero-buttons', '.light-picker', '.dock', '.spotify-player', '#bu-gece'].map(selector => {
      const el = document.querySelector(selector)
      const {x, y, width, height} = el.getBoundingClientRect()
      return [getComputedStyle(el).position, ...[x, y, width, height].map(Math.round)]
    })
  })
  await page.goto(origin)
  await page.waitForSelector('.hero-quiet-note')
  await page.waitForSelector('.dock')
  const sheets = page.locator('link[data-full-style][data-test-href][media=print]')
  assert.equal(await sheets.count(), 2)
  const before = await geometry()
  assert.equal(before[2][0], 'fixed', 'The bottom menu must start in the viewport')
  assert.equal(before[3][0], 'fixed', 'The player must start in the viewport')
  // The offline build has no public feed. Exercise the populated board too.
  await page.locator('#table-preview').evaluate(board => {
    board.innerHTML = '<article class="night-note"><p>A quiet night.</p><small>00:05</small>' +
      '<button class="reaction">♥ Heart</button></article>'
    board.closest('section').classList.add('layout-ready')
  })
  // Bring the lazy image into the viewport before either full sheet is applied.
  await page.locator('#gallery .art-image-button').first().evaluate(button =>
    button.scrollIntoView({block:'center', behavior:'instant'}))
  const image = page.locator('#gallery .art-card:first-child .art-image-button img')
  const measureCards = () => image.evaluate(async img => {
    await document.fonts.ready
    const box = img.closest('button').getBoundingClientRect()
    const rect = img.getBoundingClientRect()
    const shelf = document.querySelector('#oyuncaklar .shelf')
    const film = document.querySelector('#izleme .episode')
    const note = document.querySelector('#table-preview .night-note')
    return {
      crop: [rect.x-box.x, rect.y-box.y, rect.width-box.width, rect.height-box.height].map(Math.round),
      heights: [img.offsetHeight, img.closest('.art-card').offsetHeight, shelf.offsetHeight, film.offsetHeight, note.offsetHeight]
    }
  })
  const cards = await measureCards()
  assert.ok(cards.crop.every(n => n === 0), 'The first artwork must fill its frame')
  assert.ok(cards.heights.every(n => n > 0), 'Dynamic sections must reserve their height')
  await sheets.evaluateAll(links => links.forEach(link => { link.href = link.dataset.testHref }))
  await page.waitForFunction(() => document.querySelectorAll('link[data-full-style][media=all]').length === 2)
  assert.deepEqual(await measureCards(), cards, 'Late styles must not resize the shelf, artwork, film or notes')
  await page.evaluate(() => window.scrollTo({top:0, behavior:'instant'}))
  assert.deepEqual(await geometry(), before, 'Late styles must not move the mobile controls')
}

async function checkFirstClock(page) {
  // Exercise just the initial HTML, before the application or clock module runs.
  // Sample the door while the parser could still be waiting for the next chunk.
  const sample = `<script>
    const entry = document.querySelector('[data-midnight]')
    document.body.dataset.earlyDoor = String(!!entry && !entry.hidden)
  </script>`
  const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
    .replace(/<script type="module"[^>]*><\/script>/g, '')
    .replace('<section id="bu-gece"', sample + '<section id="bu-gece"')
  await page.route(origin+'/', route => route.fulfill({
    contentType: 'text/html; charset=utf-8', body: shell
  }), {times:2})
  for (const [hour, minute, open] of [[3,59,true],[4,0,false]]) {
    await page.clock.setFixedTime(new Date(2026,11,30,hour,minute))
    await page.goto(origin)
    const door = page.locator('[data-midnight]')
    assert.equal(await page.locator('body').getAttribute('data-early-door'), String(open),
      'Set the midnight room visibility before the daily section arrives')
    assert.equal(await door.isVisible(), open, 'The midnight room must use local time on first paint')
    assert.ok(await door.isDisabled(), 'The shell stays inert until its actions are ready')
  }
  // Recreate the parser boundary after </nav>, with no account controls yet.
  const shift = await page.locator('#primary-nav').evaluate(nav => {
    const controls = nav.nextElementSibling
    const left = nav.getBoundingClientRect().left
    controls.remove()
    const delta = nav.getBoundingClientRect().left - left
    nav.after(controls)
    return Math.abs(delta)
  })
  assert.ok(shift <= 1, 'Late header controls moved navigation by ' + shift + 'px')
}

async function check(browser, width, language, javaScriptEnabled = true) {
  const page = await browser.newPage({
    viewport: {width, height: 810}, locale: language, reducedMotion: 'reduce', javaScriptEnabled
  })
  const errors = []
  const distantImages = []
  page.on('request', request => {
    const path = new URL(request.url()).pathname
    if (/\/images\/night\/(compass|read-(?:look|small|slow))\.webp$/.test(path)) distantImages.push(path)
  })
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(lang => {
    if (!localStorage.getItem('sofra-light')) localStorage.setItem('sofra-light','day')
    localStorage.setItem('sofra-lang',lang)
  }, language)
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === 'https://www.youtube-nocookie.com' && url.pathname.startsWith('/embed/'))
      return route.fulfill({contentType:'text/html', body:'<button>Player controls</button>'})
    if (url.origin !== origin) return route.abort()
    const file = path.resolve(dist, '.' + url.pathname, ...(url.pathname.endsWith('/') ? ['index.html'] : []))
    if (!file.startsWith(dist + path.sep) || !fs.statSync(file,{throwIfNoEntry:false})?.isFile())
      return route.abort()
    // Check that a failed first-choice image falls back to the same scene.
    if (/hero-midnight(-mobile)?\.avif$/.test(file)) return route.abort()
    return route.fulfill({path:file, contentType:file.endsWith('.html')?'text/html; charset=utf-8':undefined})
  })
  const activate = selector => page.locator(selector).first().press('Enter')
  const fits = async () => {
    const overflow = await page.evaluate(() => [document.documentElement, ...document.querySelectorAll('dialog[open]')]
      .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.id || el.tagName))
    assert.deepEqual(overflow, [], 'Horizontal overflow at ' + width)
  }
  try {
    await page.goto(origin)
    if (!javaScriptEnabled) {
      await fits()
      const reading = page.locator('#primary-nav a[href="#okuma"]')
      assert.ok(await reading.isVisible(), 'Section links must work without the menu script')
      await reading.press('Enter')
      await page.waitForURL(origin + '/#okuma')
      // Fragment navigation can commit the URL before the viewport moves. Poll from
      // Node so the no-script check doesn't need animation callbacks in the page.
      const header = page.locator('.site-header')
      const heading = page.locator('#okuma h2')
      const deadline = Date.now() + 5000
      for (;;) {
        const [bar, title] = await Promise.all([header.boundingBox(), heading.boundingBox()])
        if (bar && title && bar.y + bar.height <= 0 && title.y >= 0 &&
            title.y + title.height <= page.viewportSize().height) break
        assert.ok(Date.now() < deadline, 'Reading room navigation: ' + JSON.stringify({width, bar, title}))
        await delay(50)
      }
      assert.equal(await page.locator('#okuma .reading-card img').count(), 3)
      return
    }
    await page.waitForSelector('.light-picker')
    assert.equal(await page.evaluate(() => performance.getEntriesByType('resource')
      .some(entry => entry.name.endsWith('/no-script.css'))), false, 'Only load the fallback CSS without scripts')
    await page.waitForFunction(() => document.querySelector('.hero picture img')?.naturalWidth > 0)
    assert.deepEqual(distantImages, [], 'Offscreen covers must leave the first connection to the hero')
    assert.equal(await page.locator('.quiz-night-image img, .reading-card img').count(), 0)
    await fits()
    await activate('.mobile-menu')
    await page.waitForFunction(() => document.querySelector('#primary-nav').contains(document.activeElement))
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.body.classList.contains('mobile-nav-open'))
    await activate('.light-picker')
    await page.locator('[data-theme-option=midnight]').first().click()
    await page.waitForFunction(() => {
      const img = document.querySelector('.hero picture img:not([data-fade])')
      return img?.naturalWidth > 0 && /hero-midnight(-mobile)?\.webp$/.test(img.currentSrc)
    })
    await page.locator('.quiz-night-image').scrollIntoViewIfNeeded()
    await page.waitForFunction(() => document.querySelector('.quiz-night-image img')?.naturalWidth > 0)
    await activate('[data-action=quiz]')
    for (let i=0; i<3; i++) await activate('#quiz-dialog .quiz-option')
    await page.waitForSelector('#quiz-dialog[open] .quiz-shop-card')
    await fits()
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.activeElement?.dataset.action === 'quiz')
    const covers = await page.locator('#okuma .reading-card').all()
    assert.equal(covers.length, 3)
    for (const [index, card] of covers.entries()) {
      await card.scrollIntoViewIfNeeded()
      // WebKit can reject decode() while a newly inserted lazy image selects its source.
      await page.waitForFunction(i => {
        const image = document.querySelectorAll('#okuma .reading-card')[i]?.querySelector('img')
        return image?.complete && image.naturalWidth > 0
      }, index)
      const cover = card.locator('img')
      assert.equal(await cover.getAttribute('data-fallback'), null, 'The original reading cover must load')
      await cover.evaluate(img => img.decode())
    }
    assert.equal(new Set(distantImages).size, 4, 'Show the quiz and all three reading covers on approach')
    await page.evaluate(() => {location.hash='fincan'})
    await activate('#toybox [data-turn]')
    await page.waitForFunction(() => document.activeElement?.matches('#toybox output h3'))
    await fits()
    await page.keyboard.press('Escape')
    await page.locator('#izleme h2').scrollIntoViewIfNeeded()
    if (width === 320) {
      const contained = await page.locator('.streak').evaluate(link => {
        const box = link.getBoundingClientRect()
        const bar = link.closest('header').getBoundingClientRect()
        return box.width >= 44 && box.height >= 44 && box.top >= bar.top && box.bottom <= bar.bottom
      })
      assert.ok(contained, 'Journal link must stay inside the header while scrolling')
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => !CSS.supports('content-visibility','auto') ||
        document.querySelector('#dukkan.layout-ready'))
      const room = page.locator('#izleme')
      await room.evaluate(el => window.scrollBy({top: el.getBoundingClientRect().top - 82, behavior:'instant'}))
      for (const next of ['tr', 'en']) {
        await activate('.lang-toggle')
        await page.waitForFunction(lang => document.documentElement.lang === lang &&
          document.querySelector('#gallery')?.firstElementChild, next)
        assert.ok(await page.locator('.lang-toggle').evaluate(el => el === document.activeElement))
        assert.ok(Math.abs(await room.evaluate(el => el.getBoundingClientRect().top) - 82) <= 8,
          'Changing language must keep the current section in place')
      }
    }
    const names = await page.locator('#izleme .episode').evaluateAll(buttons =>
      buttons.map(button => button.getAttribute('aria-label')))
    assert.equal(names.length, 2)
    assert.ok(names.every(Boolean) && names[0] !== names[1], 'Film buttons need distinct names')
    await activate('#izleme .episode')
    await page.waitForFunction(() => document.activeElement?.matches('#izleme iframe'))
    await fits()
    await page.goto(origin+'/oku/yavaslamak-da-bir-yere-varmaktir/')
    await page.waitForFunction(lang => document.querySelector('h1').textContent
      .includes(lang === 'en' ? 'Slowing down' : 'Yavaşlamak'), language)
    await page.waitForSelector('.light-picker')
    assert.equal(await page.locator('html').getAttribute('data-light'),'midnight')
    const smaller = page.locator('[data-action=type-size][data-delta="-1"]')
    assert.ok((await smaller.getAttribute('aria-label')).includes('A−'))
    await fits()
    if (width === 320) await checkLateStyles(page)
    if (width === 1280) await checkFirstClock(page)
    assert.deepEqual(errors, [])
    console.log(engine, width, language, 'passed')
  } finally {
    await page.close()
  }
}

;(async () => {
  const options = engine === 'chromium' ? {channel:'chrome'} : {}
  const browser = await playwright[engine].launch(options)
  try {
    await check(browser,320,'en')
    await check(browser,1280,'tr')
    await check(browser,320,'tr',false)
    await check(browser,1280,'tr',false)
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode=1 })
