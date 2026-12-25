import { sender, replyAddress } from '../mail.js'
import {getStore} from '@netlify/blobs'

export const config={rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip']}}
const reply=(paid=false,status=200)=>Response.json({paid},{status,headers:{'Cache-Control':'private, no-store'}})
const valid=id=>/^[a-f0-9]{32}$/.test(id||'')
const lifetime=3600000
const products=new Map([
  ['ggxult','Life in Weeks'],['bjtnhk','Memento Mori'],
  ['fytkay','Love Story'],['izrsyt','O Gecenin Gökyüzü']
])

async function receipt(store,sale,product,env,send){
  const key='receipt/'+sale.url_params.sofra_ref
  if(!env.RESEND_API_KEY || await store.get(key))return
  if(typeof sale.email!=='string'|| !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(sale.email||''))throw Error('Missing buyer address')
  const response=await send('https://api.resend.com/emails',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'order-'+sale.url_params.sofra_ref},
    body:JSON.stringify({
      from:env.CUP_FROM||sender,reply_to:replyAddress,to:[sale.email],
      subject:'Sofra Art · '+product,
      text:product+' siparişin için teşekkürler. Dosyana Gumroad’un gönderdiği makbuzdaki bağlantıdan ulaşabilirsin. Yardım için bu e-postayı yanıtlayabilirsin.\n\nThank you for your order. Open the link in your Gumroad receipt to access your file. Reply to this email if you need help.'
    })
  })
  if(!response.ok)throw Error('Receipt delivery failed')
  await store.setJSON(key,true,{onlyIfNew:true})
}

export async function checkout(request,store,token,send=fetch,now=Date.now(),env={}){
  if(request.method==='GET'&&!new URL(request.url).searchParams.has('id'))
    return Response.json({paid:false,enabled:Boolean(token)},{headers:{'Cache-Control':'no-store'}})
  if(!token)return request.method==='GET'?Response.json({paid:false,enabled:false},{headers:{'Cache-Control':'no-store'}}):reply(false,503)
  if(request.method==='GET'){
    const id=new URL(request.url).searchParams.get('id')
    if(!valid(id))return reply(false,400)
    const time=await store.get(id,{type:'json'})
    if(time?.discounted && now>=time.at && now-time.at<lifetime)
      return Response.json({paid:false,redeemed:true},{headers:{'Cache-Control':'private, no-store'}})
    return reply(Number.isFinite(time)&&time<=now&&now-time<lifetime)
  }
  if(request.method!=='POST')return reply(false,405)
  const body=await request.text()
  if(body.length>32768)return reply(false,413)
  const form=new URLSearchParams(body)
  const saleId=form.get('sale_id')
  if(!/^[\w=-]{8,90}$/.test(saleId||'')||!body.includes('sofra_ref'))return reply()
  // Trust only the seller API. Never persist buyer data or a callback claim.
  const response=await send('https://api.gumroad.com/v2/sales/'+encodeURIComponent(saleId),{
    headers:{Authorization:'Bearer '+token},redirect:'error',signal:AbortSignal.timeout(8000)
  })
  if(!response.ok)return reply(false,response.status===404?200:503)
  const {success,sale}=await response.json()
  const id=sale?.url_params?.sofra_ref
  const time=Date.parse(sale?.created_at)
  const product=products.get(sale?.short_product_id || sale?.product_permalink || sale?.permalink)
  // A fully discounted order is a redemption, never a paid sale.
  const discounted=sale?.price===0 && typeof sale.offer_code==='string' && !!sale.offer_code.trim()
  if(!success||sale?.id!==saleId||!valid(id)||!Number.isFinite(time)||time>now+60000||now-time>=lifetime||
    !product || sale.partially_refunded ||
    sale.test||sale.refunded||sale.chargebacked||sale.disputed||!(Number.isFinite(sale.price)&&sale.price>0||discounted))return reply()
  const at=Math.min(time,now)
  await store.setJSON(id,discounted?{discounted:true,at}:at,{onlyIfNew:true})
  await receipt(store,sale,product,env,send)
  return reply(!discounted)
}

export default async request=>{
  try{return await checkout(request,getStore({name:'shop-returns',consistency:'strong'}),process.env.GUMROAD_ACCESS_TOKEN,fetch,Date.now(),process.env)}
  catch{return reply(false,503)}
}
