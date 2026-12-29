import test from 'node:test'
import assert from 'node:assert/strict'
import { sendReports, config } from '../netlify/functions/weekly.js'

const env = { RESEND_API_KEY: 'test', WEEKLY_REPORT_DELIVERY: 'resend' }
const pair = ' a@example.org, B@example.org '
const store = list => options => {
  assert.deepEqual(options,{ name: 'sofra-private-settings', consistency:'strong' })
  return {async get(key){assert.equal(key,'weekly-recipients');return list}}
}
const week = Array.from({length:7},(_,i)=> '2026-12-'+(20-i))
test('Monday 09:00 Istanbul sends two private copies with stable per-week keys', async () => {
  assert.equal(config.schedule,'0 6 * * 1')
  const attempts=[]
  const send=async (url, request) => {
    assert.equal(url, 'https://api.resend.com/emails')
    const body=JSON.parse(request.body)
    assert.equal(body.to.length,1)
    assert.equal(body.text,'Ziyaret · 22')
    assert.equal(body.subject,'Sofra · 2026-12-14 – 2026-12-20')
    assert.ok(!body.cc && !body.bcc)
    attempts.push([body.to[0],request.headers['Idempotency-Key']])
    return {ok:true}
  }
  for (const list of [pair, 'b@example.org,a@example.org']) {
    assert.equal(await sendReports(env,week,'Ziyaret · 22',send,store(list)),2)
  }
  assert.deepEqual(attempts.map(([a])=>a),['a@example.org','b@example.org','b@example.org','a@example.org'])
  assert.deepEqual(attempts.slice(0,2),attempts.slice(2).reverse())
  assert.notEqual(attempts[0][1],attempts[1][1])
})
test('No delivery for absent config, duplicates, malformed or additional recipients', async () => {
  let calls=0
  const send=()=>{calls++}
  for (const settings of [{}, {RESEND_API_KEY:'test'}, {WEEKLY_REPORT_DELIVERY:'resend'},
      {...env,WEEKLY_REPORT_DELIVERY:'gmail'}]) {
    assert.equal(await sendReports(settings,week,'',send,()=>assert.fail('Unexpected store access')),0)
  }
  for(const list of [null,'a@example.org','a@example.org, A@example.org','bad,b@example.org','a@example.org,','a@example.org,b@example.org,c@example.org','a@example.org,b@example.org\nCc:other@example.org']){
    await assert.rejects(sendReports(env,week,'',send,store(list)),/iki farklı/)
  }
  assert.equal(calls,0)
})
test('Both inboxes are attempted even if one fails', async () => {
  for (const failure of [0,1]) {
    let n=0
    await assert.rejects(sendReports(env,week,'',async()=>({ok:n++!==failure}),store(pair)),/gönderilemedi/)
    assert.equal(n,2)
  }
})
