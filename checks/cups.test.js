import test from 'node:test'
import assert from 'node:assert/strict'
import { handleCups } from '../netlify/functions/cups.js'

const url='https://sofrart.tr/.netlify/functions/cups'
const submit=(email,options={})=>new Request(url,{method:'POST',headers:{origin:'https://sofrart.tr'},body:new URLSearchParams({email,consent:'daily-cup-v1',...options})})
test('cup list confirms a persisted subscription once and protects addresses',async()=>{
  const data=new Map()
  const getList=()=>({
    setJSON:async (key,row,{onlyIfNew})=>{assert.ok(onlyIfNew);if(!data.has(key))data.set(key,row)},
    get:async key=>data.get(key),
    list:async()=>({blobs:[...data.keys()].map(key=>({key}))})
  })
  for(const email of ['Book+tea@example.org',' book+tea@example.org ']){
    const r=await handleCups(submit(email),getList)
    assert.deepEqual(await r.json(),{saved:true})
    assert.match(r.headers.get('cache-control'),/no-store/)
  }
  assert.equal(data.size,1)
  assert.ok(![...data.keys()][0].includes('@'))
  assert.equal((await handleCups(new Request(url),getList)).status,403)
  const result=await handleCups(new Request(url),getList,async()=>true)
  const {rows,total}=await result.json()
  assert.equal(total,1)
  assert.equal(rows[0].email,'book+tea@example.org')
  assert.deepEqual(Object.keys(rows[0]),['email','joined'])
  assert.equal((await handleCups(submit('a@example.org'),()=>({setJSON:async()=>{},get:async()=>null}))).status,503)
})
test('bad input, cross-site and honeypot requests cannot add addresses',async()=>{
  const fail=()=>assert.fail('Unexpected store access')
  for(const input of ['', 'a@', 'a.example.com','a..b@example.org','x@y.','a'.repeat(65)+'@example.org','a@bad-.org','a.@example.org','<script>@example.org','a@b.c\nx']){
    assert.equal((await handleCups(submit(input),fail)).status,400)
  }
  for(const options of [{consent:''},{website:'spam'}])
    assert.equal((await handleCups(submit('a@example.org',options),fail)).status,400)
  const req=submit('a@example.org')
  req.headers.set('Origin','https://example.org')
  assert.equal((await handleCups(req,fail)).status,403)
})

test('all supported address lengths retain one canonical record across case and whitespace',async()=>{
  const data=new Map()
  const list=()=>({
    async setJSON(key,row,{onlyIfNew}){assert.ok(onlyIfNew);if(!data.has(key))data.set(key,row)},
    async get(key){return data.get(key)}
  })
  for(let n=1;n<=64;n++){
    const local='a'.repeat(n),canonical=local+'@example.org'
    for(const value of [canonical,'  '+canonical.toUpperCase()+' ']){
      assert.equal((await handleCups(submit(value),list)).status,200)
    }
    assert.equal(data.size,n)
    for(const marker of [',','\n','@','..',' ']){
      const req=submit(local+marker+canonical)
      assert.equal((await handleCups(req,()=>assert.fail('Unexpected write'))).status,400)
    }
  }
  assert.deepEqual([...data.values()].map(v=>v.email),Array.from({length:64},(_,i)=>'a'.repeat(i+1)+'@example.org'))
})

test('ambiguous consent never creates a subscription',async()=>{
  for(const field of ['consent','email']){
    const form=new URLSearchParams({email:'a@example.org',consent:'daily-cup-v1'})
    form.append(field,'')
    const req=new Request(url,{method:'POST',body:form,headers:{origin:'https://sofrart.tr'}})
    assert.equal((await handleCups(req,()=>assert.fail('Unexpected write'))).status,400)
  }
})
