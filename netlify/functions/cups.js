import { createHash } from 'node:crypto'
import { getStore } from '@netlify/blobs'
import { validCupAddress } from '../mail.js'
import { isAdmin } from '../admin.js'

export const config = {rateLimit:{windowLimit: 15, windowSize: 60, aggregateBy: ['ip']}}
const reply = (body, status = 200) =>
  Response.json(body, {status, headers:{'Cache-Control':'private, no-store'}})
const subscribers = () => getStore({name:'cup-list', consistency:'strong'})

export async function handleCups(req, getList = subscribers, authorized = isAdmin) {
  const url = new URL(req.url)
  if (req.method === 'GET') {
    if (!await authorized(req)) return reply({},403)
    const offset = Number(url.searchParams.get('offset') || 0)
    if (!Number.isSafeInteger(offset) || offset < 0) return reply({},400)
    const list = getList()
    const {blobs} = await list.list({prefix:'members/'})
    const rows = await Promise.all(blobs.slice(offset,offset+25).map(({key})=>list.get(key,{type:'json'})))
    return reply({total:blobs.length, rows:rows.filter(Boolean).map(({email,joined})=>({email,joined}))})
  }
  if (req.method !== 'POST') return reply({},405)
  if (req.headers.get('origin') !== url.origin) return reply({},403)
  if (Number(req.headers.get('content-length')) > 1024) return reply({},413)
  const raw = await req.text()
  if (raw.length > 1024) return reply({},413)
  const body = new URLSearchParams(raw)
  const email = (body.get('email') || '').trim().toLowerCase()
  if (body.get('website') || body.getAll('consent').length !== 1 || body.get('consent') !== 'daily-cup-v1' ||
    body.getAll('email').length !== 1 || !validCupAddress(email))
    return reply({saved:false},400)
  const key = 'members/'+createHash('sha256').update(email).digest('hex')
  const list = getList()
  await list.setJSON(key, {email,lang:body.get('lang')==='en'?'en':'tr',joined:new Date().toISOString(),consent:'daily-cup-v1'}, {onlyIfNew:true})
  const stored = await list.get(key,{type:'json'})
  return stored?.email === email ? reply({saved:true}) : reply({saved:false},503)
}

export default async req => {
  try { return await handleCups(req) }
  catch { return reply({saved:false},503) }
}
