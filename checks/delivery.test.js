import test from 'node:test'
import assert from 'node:assert/strict'
import {deliver,message} from '../netlify/functions/daily.js'
import {leave} from '../netlify/functions/unsubscribe.js'
import {checkout} from '../netlify/functions/checkout.js'
import {collection} from '../public/collection.js'

function memory(){
  const data=new Map()
  return {
    list:async({prefix})=>({blobs:[...data.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}),
    setJSON:async(key,value,opts)=>{if(!opts?.onlyIfNew||!data.has(key))data.set(key,value)},
    get:async key=>data.get(key)??null,
    delete:async key=>data.delete(key)
  }
}
const now=Date.parse('2026-12-24T04:00:00Z')
test('each of 60 mornings delivers the corresponding cup in both languages',()=>{
  const seen=new Set()
  for(let i=0;i<60;i++){
    const time=now+86400000*i,day=new Date(time).toISOString().slice(0,10)
    const cup=collection.cups[Math.floor(time/86400000)%60]
    const tr=message(day,false,'link'),en=message(day,true,'link')
    assert.ok(tr.text.includes(cup[1]))
    assert.ok(!en.text.includes('undefined')&&en.text.includes('Unsubscribe'))
    for(const m of [tr,en]){
      assert.match(m.html,/href="https:\/\/sofrart\.tr\/#fincan"/)
      assert.ok(m.html.includes('href="link"')&&!m.html.includes('undefined'))
      assert.equal(m.headers['List-Unsubscribe'],'<link>')
    }
    seen.add(tr.text)
  }
  assert.equal(seen.size,60)
})
test('retry without duplicate deliveries, unsubscribe with POST only',async()=>{
  const store=memory(), sent=[]
  const run=()=>deliver(store,{RESEND_API_KEY:'fixture',CUP_FROM:'test@example.invalid'},now,async(_,init)=>{
    sent.push(JSON.parse(init.body))
    return {ok:true}
  },async()=>{})
  const row={consent:'daily-cup-v1',email:'reader@example.invalid',joined:new Date(now-1).toISOString()}
  await store.setJSON('members/test',row)
  await store.setJSON('members/other',{...row,consent:''})
  assert.equal(await run(),1)
  assert.equal(await run(),0)
  const link=sent[0].headers['List-Unsubscribe'].slice(1,-1)
  assert.ok(!link.includes('reader'))
  await leave(new Request(link),store)
  assert.ok(await store.get('members/test'))
  await leave(new Request(link,{method:'POST'}),store)
  assert.equal(await store.get('members/test'),null)
  assert.equal(await run(),0)
})
test('only an independently verified, current sale can activate its own return',async()=>{
  const store=memory(),id='a'.repeat(32),url='https://sofrart.tr/.netlify/functions/checkout'
  const sale={id:'mock-sale-id',price:1000,product_permalink:'ggxult',created_at:new Date(now).toISOString(),url_params:{sofra_ref:id}}
  const post=async extra=>checkout(new Request(url,{method:'POST',body:new URLSearchParams({sale_id:sale.id,'url_params[sofra_ref]':id})}),store,'fixture',async()=>Response.json({success:true,sale:{...sale,...extra}}),now)
  const read=async t=>(await (await checkout(new Request(url+'?id='+id),store,'fixture',null,t)).json()).paid
  for(const extra of [{refunded:true},{price:0},{id:'other'},{test:true},{product_permalink:'other'},{url_params:null}]){
    await post(extra)
    assert.equal(await read(now),false)
  }
  await post({})
  assert.equal(await read(now),true)
  assert.equal(await read(now+3600000),false)
})

test('sky orders use the verified buyer once and separate discounts from payments', async()=>{
  for(const price of [0,1900]){
    const id='a'.repeat(32),store=memory(),calls=[]
    const endpoint='https://sofrart.tr/.netlify/functions/checkout'
    const sale={id:'order-test',price,short_product_id:'izrsyt',offer_code:'coupon',email:'buyer@example.org',created_at:new Date(now).toISOString(),url_params:{sofra_ref:id}}
    const send=async(url,init)=>{
      if(url==='https://api.gumroad.com/v2/sales/order-test')return Response.json({success:true,sale})
      assert.equal(url,'https://api.resend.com/emails')
      calls.push(JSON.parse(init.body))
      return Response.json({ok:true})
    }
    const post=()=>checkout(new Request(endpoint,{method:'POST',body:new URLSearchParams({sale_id:sale.id,'url_params[sofra_ref]':id,email:'wrong@example.org'})}),store,'fixture',send,now,{RESEND_API_KEY:'fixture'})
    await post()
    await post()
    assert.equal(calls.length,1)
    assert.deepEqual(calls[0].to,[sale.email])
    assert.match(calls[0].from,/mektup@sofrart\.tr/)
    assert.match(calls[0].reply_to,/@gmail\.com$/)
    assert.match(calls[0].subject,/O Gecenin Gökyüzü/)
    const read=async t=>(await checkout(new Request(endpoint+'?id='+id),store,'fixture',send,t)).json()
    assert.deepEqual(await read(now),price?{paid:true}:{paid:false,redeemed:true})
    assert.deepEqual(await read(now+3600000),{paid:false})
  }
})
