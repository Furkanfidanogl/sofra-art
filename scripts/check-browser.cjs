// Run the built site in a fresh browser, with no production traffic or account data.
// Usage: node scripts/check-browser.cjs firefox (see the quality workflow).
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const playwright = require('playwright')
const engine = process.argv[2] || 'firefox'
const dist = path.resolve(__dirname, '../dist')
const origin = 'http://127.0.0.1'

async function check(browser, width, language) {
  const page = await browser.newPage({
    viewport: {width, height: 810}, locale: language, reducedMotion: 'reduce'
  })
  const errors = []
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
    await page.waitForSelector('.light-picker')
    await page.waitForFunction(() => document.querySelector('.hero picture img')?.naturalWidth > 0)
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
    await activate('[data-action=quiz]')
    for (let i=0; i<3; i++) await activate('#quiz-dialog .quiz-option')
    await page.waitForSelector('#quiz-dialog[open] .quiz-shop-card')
    await fits()
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.activeElement?.dataset.action === 'quiz')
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
  } finally {
    await browser.close()
  }
})().catch(error => { console.error(error); process.exitCode=1 })
