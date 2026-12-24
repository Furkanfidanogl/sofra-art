import {getStore} from '@netlify/blobs'
import {randomUUID,createHash} from 'node:crypto'
import {readingFor} from '../../public/cup.js'

// 07:00 in Marmaris. Retries retain each recipient's original delivery key.
export const config={schedule:'0,15,30,45 4 * * *'}
const digest=value=>createHash('sha256').update(value).digest('hex')
export function message(date,en,link){
  const [sign,reading,color,time]=readingFor(new Date(date+'T12:00:00'),false,en)
  return {
    subject:(en?'Your daily cup · ':'Günün fincanı · ')+sign,
    text:[en?'Good morning!':'Günaydın!',reading,color+' · '+time,
      'https://sofrart.tr/#fincan',en?'For fun only.':'Eğlence içindir.',
      (en?'Unsubscribe':'Listeden ayrıl')+'\n'+link].join('\n\n'),
    headers:{'List-Unsubscribe':'<'+link+'>','List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}
  }
}
export async function deliver(store,env,now,send=fetch,pause=ms=>new Promise(r=>setTimeout(r,ms))){
  const date=new Date(now+10800000).toISOString().slice(0,10)
  const {blobs}=await store.list({prefix:'members/'})
  if(!blobs.length)return 0
  const {RESEND_API_KEY:token,CUP_FROM:from}=env
  if(!token||!from)throw Error('Daily cup sender is not configured')
  let sent=0
  for(const {key} of blobs){
    const row=await store.get(key,{type:'json'})
    if(row?.consent!=='daily-cup-v1'||Date.parse(row.joined)>Date.parse(date+'T04:00:00Z'))continue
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
    if(active?.joined!==row.joined)continue
    const response=await send('https://api.resend.com/emails',{
      method:'POST',signal:AbortSignal.timeout(8000),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':date+'-'+state.id},
      body:JSON.stringify({from,to:[row.email],...message(date,row.lang==='en',link)})
    })
    if(!response.ok)throw Error('Daily delivery failed '+response.status)
    await store.setJSON(receipt,{id:state.id,day:date})
    sent++
    await pause(550)
  }
  return sent
}
export default async()=>{await deliver(getStore({name:'cup-list',consistency:'strong'}),process.env,Date.now())}
