// Each checkout gets a random reference. A click or browser focus is not a sale.
const key='sofra:checkout'
let pending, timer, busy=false
try{pending=JSON.parse(sessionStorage.getItem(key))}catch{}
function clear(){
  clearTimeout(timer)
  pending=null
  try{sessionStorage.removeItem(key)}catch{}
}
async function poll(){
  clearTimeout(timer)
  if(!pending||busy||document.hidden)return
  if(Date.now()-pending.at>3600000)return clear()
  const current=pending
  busy=true
  let wait=5000
  try{
    const result=await fetch('/.netlify/functions/checkout?id='+current.id,{cache:'no-store',signal:AbortSignal.timeout(8000)})
    if(!result.ok)wait=60000
    const status=result.ok?await result.json():{}
    if(status.enabled===false&&current===pending)return clear()
    if((status.paid===true||status.redeemed===true)&&current===pending){
      clear()
      location.assign('/tesekkur/')
    }
  }catch{wait=30000}
  finally{
    busy=false
    if(pending)timer=setTimeout(poll,wait)
  }
}
document.addEventListener('click',event=>{
  const a=event.target.closest('a')
  if(a?.origin!=='https://fatihfidanogl.gumroad.com'||!/^\/l\/(ggxult|bjtnhk|fytkay|izrsyt)$/.test(a.pathname))return
  const id=crypto.randomUUID().replaceAll('-','')
  pending={id,at:Date.now()}
  const url=new URL(a.href)
  url.searchParams.set('sofra_ref',id)
  a.href=url.href
  try{sessionStorage.setItem(key,JSON.stringify(pending))}catch{}
  clearTimeout(timer)
  timer=setTimeout(poll,5000)
},true)
if(location.pathname==='/tesekkur/')clear()
window.addEventListener('focus',poll)
window.addEventListener('pageshow',poll)
document.addEventListener('visibilitychange',poll)
if(pending)poll()
