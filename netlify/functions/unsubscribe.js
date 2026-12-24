import {getStore} from '@netlify/blobs'
const page=(body,status=200)=>new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Sofra Art</title><main><h1>Sofra Art</h1>'+body+'</main></html>',{status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'}})
export async function leave(req,store){
  const id=new URL(req.url).searchParams.get('id')
  if(!/^[a-f0-9-]{36}$/.test(id||''))return page('Geçersiz bağlantı.',400)
  if(req.method==='GET')return page('<form method="post"><button>Fincan listesinden ayrıl / Unsubscribe</button></form>')
  if(req.method!=='POST')return page('',405)
  const item=await store.get('leave/'+id,{type:'json'})
  if(item){
    const current=await store.get(item.key,{type:'json'})
    if(current?.joined===item.joined)await store.delete(item.key)
    await store.delete(item.receipt)
    await store.delete('leave/'+id)
  }
  return page('<p>Abonelik sona erdi. / Unsubscribed.</p>')
}
export default req=>leave(req,getStore({name:'cup-list',consistency:'strong'}))
