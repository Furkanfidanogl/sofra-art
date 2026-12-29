import { sender, replyAddress, validCupAddress } from '../mail.js'
import {getStore} from '@netlify/blobs'
import {randomUUID,createHash} from 'node:crypto'
import {readingFor} from '../../public/cup.js'

// 07:00 in Marmaris. Retries retain each recipient's original delivery key.
export const config={schedule:'0,15,30,45 4 * * *'}
const digest=value=>createHash('sha256').update(value).digest('hex')
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function message(date,en,link){
  const morning=new Date(date+'T12:00:00')
  const [sign,reading,color,time]=readingFor(morning,false,en)
  const stamp=new Intl.DateTimeFormat(en?'en-GB':'tr-TR',{day:'numeric',month:'long',weekday:'long'}).format(morning)
  const title=en?'Your daily cup':'Günün fincanı'
  const greeting=en?'Good morning':'Günaydın'
  const open=en?'Open your cup':'Fincanını aç'
  const info=en?'You joined the daily cup list at Sofra Art. These readings are just for fun.':'Bu mektubu Sofra Art’ta günlük fincan listesine katıldığın için alıyorsun. Fincan yorumları eğlence amaçlıdır.'
  const leave=en?'Unsubscribe':'Listeden ayrıl'
  const url='https://sofrart.tr/#fincan'
  const caption=en?'Today’s colour and time':'Günün rengi ve saati'
  return {
    subject:title+' · '+sign,
    reply_to:replyAddress,
    text:[greeting+'! '+stamp,sign,reading,caption+' — '+color+' · '+time,
      open+'\n'+url,info,leave+'\n'+link].join('\n\n'),
    html:`<!doctype html><html lang="${en?'en':'tr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head>
<body style="margin:0;background:#f3eadb;color:#2b2a26;font:16px Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${escape(reading)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3eadb"><tr><td align="center" style="padding:16px 10px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:550px;background:#fff8ed">
<tr><td style="padding:22px 26px;font:26px Georgia,serif">Sofra <i style="color:#246882">Art</i></td></tr>
<tr><td><img width="550" style="display:block;width:100%;height:auto" src="https://sofrart.tr/images/night/hero.webp" alt="${en?'A cup by the window in Marmaris':'Marmaris’te pencere önünde bir fincan'}"></td></tr>
<tr><td style="padding:26px">
<p style="margin:0;color:#495e62;font:14px/1.5 Arial,sans-serif">${greeting} · ${stamp}</p>
<h1 style="font:normal 38px/1.15 Georgia,serif;margin:10px 0 14px;color:#234e5d">${escape(sign)}</h1>
<p style="font:21px/1.5 Georgia,serif;margin:0 0 22px">${escape(reading)}</p>
<p style="margin:0 0 21px;color:#564c41;font:15px/1.6 Arial,sans-serif">${caption}<br><strong>${escape(color)} · ${escape(time)}</strong></p>
<a href="${url}" style="display:inline-block;padding:15px 24px;background:#205f78;border-radius:30px;color:white;text-decoration:none;font:bold 16px Arial,sans-serif">${open} ↗</a>
</td></tr><tr><td style="padding:20px 26px;border-top:1px solid #deceba;color:#645b4d;font:14px/1.55 Arial,sans-serif">${info}<br>
<a style="color:#205f78;display:inline-block;padding:12px 0" href="${escape(link)}">${leave}</a></td></tr>
</table></td></tr></table></body></html>`,
    headers:{'List-Unsubscribe':'<'+link+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}
  }
}
export async function deliver(store,env,now,send=fetch,pause=ms=>new Promise(r=>setTimeout(r,ms))){
  const date=new Date(now+10800000).toISOString().slice(0,10)
  const {blobs}=await store.list({prefix:'members/'})
  if(!blobs.length)return 0
  const {RESEND_API_KEY:token,CUP_FROM:from=sender}=env
  if(!token||!from)throw Error('Daily cup sender is not configured')
  const deadline=Date.parse(date+'T04:00:00Z')
  let sent=0,rejected=0
  for(const {key} of blobs){
    const row=await store.get(key,{type:'json'})
    if(row?.consent!=='daily-cup-v1'||!validCupAddress(row.email)||typeof row.joined!=='string')continue
    const joined=Date.parse(row.joined)
    if(!Number.isFinite(joined)||joined>deadline||new Date(joined).toISOString()!==row.joined)continue
    const receipt='delivery/'+digest(key+row.joined)
    let state=await store.get(receipt,{type:'json'})
    if(state?.day===date)continue
    if(!state){
      await store.setJSON(receipt,{id:randomUUID()},{onlyIfNew:true})
      state=await store.get(receipt,{type:'json'})
    }
    const link='https://sofrart.tr/.netlify/functions/unsubscribe?id='+state.id
    await store.setJSON('leave/'+state.id,{key,joined:row.joined,receipt},{onlyIfNew:true})
    const active=await store.get(key,{type:'json'})
    if(active?.joined!==row.joined||active.email!==row.email||active.consent!==row.consent)continue
    const response=await send('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(8000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':date+'-'+state.id},
      body:JSON.stringify({from,to:[row.email],...message(date,row.lang==='en',link)})
    })
    if(response.ok){
      await store.setJSON(receipt,{id:state.id,day:date})
      sent++
    }else if(response.status===422){
      // A rejected message must not block the rest of the list.
      rejected++
    }else throw Error('Daily delivery failed '+response.status)
    await pause(550)
  }
  if(rejected)throw Error('Daily messages rejected: '+rejected)
  return sent
}
export default async()=>{await deliver(getStore({name:'cup-list',consistency:'strong'}),process.env,Date.now())}
