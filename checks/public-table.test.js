import test from 'node:test'
import assert from 'node:assert/strict'
import {handler,projectTable} from '../functions/public-table.cjs'

const date='2026-12-24'
const source={serverDate:date,privateData:1,daily:{quote:'today',draft:'secret'},
  comments:Array.from({length:12},(_,id)=>({id,text:'hello',uid:'secret',name:'secret',moderatedBy:'secret'})),
  weeklyNote:{text:'yes',user:'secret'},artworks:[{id:'work',assetId:'secret',draft:'secret'}]}
test('home projection omits private fields, drafts and older notes',()=>{
  const data=projectTable(source)
  assert.deepEqual(data.comments.map(x=>x.id),[6,7,8,9,10,11])
  assert.deepEqual(data.daily,{quote:'today'})
  assert.deepEqual(data.artworks,[{id:'work'}])
  assert.deepEqual(data.weeklyNote,{text:'yes'})
  assert.ok(!JSON.stringify(data).includes('secret'))
})
test('rejects writes and selectors, coalesces reads, expires at Istanbul midnight',async()=>{
  let calls=0,now=Date.parse(date+'T23:59:55+03:00')
  const run=handler(async()=>{calls++;return source},()=>{},()=>now)
  async function read(method='GET',query={}){
    const res={set(){return this},status(n){this.code=n;return this},end(){},json(data){this.data=data}}
    await run({method,query},res)
    return res
  }
  assert.equal((await read('POST')).code,405)
  assert.equal((await read('GET',{artId:'private'})).code,400)
  assert.equal(calls,0)
  const rows=await Promise.all(Array.from({length:20},()=>read()))
  assert.ok(rows.every(r=>r.code===200&&r.data.comments.length===6))
  assert.equal(calls,1)
  now+=6000
  await read()
  assert.equal(calls,2)
})
