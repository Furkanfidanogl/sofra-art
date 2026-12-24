import {getStore} from '@netlify/blobs'

export const config={rateLimit:{windowLimit:60,windowSize:60,aggregateBy:['ip']}}
const reply=(paid=false,status=200)=>Response.json({paid},{status,headers:{'Cache-Control':'private, no-store'}})
const valid=id=>/^[a-f0-9]{32}$/.test(id||'')
const lifetime=3600000

export async function checkout(request,store,token,send=fetch,now=Date.now()){
  if(!token)return request.method==='GET'?Response.json({paid:false,enabled:false},{headers:{'Cache-Control':'no-store'}}):reply(false,503)
  if(request.method==='GET'){
    const id=new URL(request.url).searchParams.get('id')
    if(!valid(id))return reply(false,400)
    const time=await store.get(id,{type:'json'})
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
  if(!success||sale?.id!==saleId||!valid(id)||!Number.isFinite(time)||time>now+60000||now-time>=lifetime||
    !['ggxult','bjtnhk','fytkay'].includes(sale.product_permalink||sale.permalink)||
    sale.test||sale.refunded||sale.chargebacked||sale.disputed||!(sale.price>0))return reply()
  await store.setJSON(id,Math.min(time,now),{onlyIfNew:true})
  return reply(true)
}

export default async request=>{
  try{return await checkout(request,getStore({name:'shop-returns',consistency:'strong'}),process.env.GUMROAD_ACCESS_TOKEN)}
  catch{return reply(false,503)}
}
