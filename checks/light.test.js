import test from 'node:test'
import assert from 'node:assert/strict'
import { collection } from '../public/collection.js'
import {
  cupIndex,
  dayNumber,
  fortune,
  paths,
  occasion,
} from '../public/play.js'
import { events, report } from '../netlify/summary.js'
import { readFileSync, statSync } from 'node:fs'
import vm from 'node:vm'
import museum from '../src/museum.js'
import sunlit from '../src/sunlit.json' with { type: 'json' }
test('Local time and manual light selection cover every hour', () => {
  const script = readFileSync('public/clock-theme.js', 'utf8')
  for (let h = 0; h < 24; h++)
    for (const choice of ['auto', 'day', 'midnight', 'dusk', 'bad']) {
      const root = { dataset: {}, style: {} }
      vm.runInNewContext(script, {
        document: {
          documentElement: root,
          querySelector: () => null,
          dispatchEvent() {},
          addEventListener() {},
        },
        localStorage: { getItem: () => choice },
        setInterval() {},
        Event,
        Date: class {
          getHours() {
            return h
          }
        },
      })
      assert.equal(root.dataset.greeting,h>=6 && h<12 ? 'morning' : 'welcome')
      assert.equal(
        root.dataset.light,
        ['auto', 'bad'].includes(choice)
          ? h < 6
            ? 'midnight'
            : h < 19
              ? 'day'
              : 'dusk'
          : choice,
      )
    }
})
test('Daily cup uses local 07:00 through leap days and year boundaries', () => {
  for (let y = 2024; y <= 2031; y++) {
    const seen = new Set()
    for (let i = 0; i < 60; i++) {
      const date = new Date(y, 1, i, 7)
      assert.equal(cupIndex(date), cupIndex(new Date(y, 1, i + 1, 6, 59)))
      assert.notEqual(cupIndex(date), cupIndex(new Date(y, 1, i, 6, 59)))
      assert.notEqual(cupIndex(date), cupIndex(date, true))
      assert.equal(cupIndex(date), cupIndex(new Date(y, 1, i + 60, 7)))
      assert.equal(dayNumber(date) - dayNumber(new Date(y, 1, i - 1)), 1)
      seen.add(cupIndex(date))
    }
    assert.equal(seen.size, 60)
  }
})
test('Published collections and available covers', () => {
  assert.deepEqual(
    Object.values(collection).map((x) => x.length),
    [60, 50, 30, 5],
  )
  assert.equal(new Set(collection.cups.map((row) => row[1])).size, 60)
  assert.equal(paths.length, 8)
  assert.ok(sunlit.length >= 23)
  assert.equal(sunlit.filter(a=>a.credit.startsWith('Katsushika Hokusai')).length,3)
  for (const item of sunlit)
    assert.ok(statSync('public' + item.image).size > 1000)
  for (const phase of ['', '-dusk', '-midnight'])
    assert.ok(
      statSync('public/images/night/hero' + phase + '-mobile.webp').size <
        200000,
    )
  globalThis.document = { documentElement: { lang: 'en' } }
  try {
    for (let i = 0; i < 60; i++)
      assert.ok(fortune(new Date(2026, 2, i)).every(Boolean))
    assert.match(occasion(new Date(2026, 11, 31)), /New Year/)
  } finally {
    delete globalThis.document
  }
})
test('Scroll percentages use homepage views and time is per visit', () => {
  const c = Object.fromEntries(events.map((key) => [key, 0]))
  assert.ok(Object.values(report(c)).every(Number.isFinite))
  Object.assign(c, { visit: 2, time: 60, page: 7, home: 4, 75: 3 })
  assert.deepEqual(
    Object.values(report(c)).slice(0, 8),
    [30, 3.5, 0, 2, 0, 0, 75, 0],
  )
})

test('Gallery thumbnails stay small and originals remain available', () => {
  for(const item of museum) {
    const file='public'+item.image
    assert.ok(statSync(file).size > 1000)
    assert.ok(statSync(file.replace('/met/','/thumb/')).size < 110000)
  }
})

test('First-paint clock is permitted by the production script policy',async()=>{
  const {createHash}=await import('node:crypto')
  for (const file of ['public/clock-theme.js', 'src/first-scene.js']) {
    const hash = createHash('sha256').update(readFileSync(file)).digest('base64')
    assert.ok(readFileSync('netlify.toml','utf8').includes("'sha256-"+hash+"'"))
  }
})

test('Preview switches at 06:00 and 19:00 in Marmaris, including midnight',async()=>{
  const {coverAt}=await import('../netlify/edge-functions/cover.js')
  for(let hour=0;hour<24;hour++){
    const date=new Date(Date.UTC(2026,0,1,hour-3))
    const phase=coverAt(date)
    assert.equal(phase,hour<6?'midnight':hour<19?'day':'dusk')
    const bytes=readFileSync('public/images/night/share-'+(phase==='day'?'home':phase)+'.jpg')
    assert.equal(bytes.readUInt16BE(0),0xffd8)
  }
})
