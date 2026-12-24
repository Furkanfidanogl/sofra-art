// Fixed, read-only projection of the home page. No queries or user identity.
const select=(item,fields)=>item?Object.fromEntries(fields.filter(k=>Object.hasOwn(item,k)).map(k=>[k,item[k]])):null
function projectTable(value){
  const {serverTime,serverDate,tableKey,catalogCursor}=value
  return {serverTime,serverDate,tableKey,catalogCursor,
    daily:select(value.daily,['quote','question','artwork','songTitle','spotifyUrl','quoteEn','questionEn']),
    weeklyNote:select(value.weeklyNote,['text','reactions']),
    artworks:value.artworks.map(a=>select(a,['id','title','description','alt','mood','tag','credit','source','question','image','ratio'])),
    comments:value.comments.slice(-6).map(c=>select(c,['id','text','tone','createdAt','reactions']))
  }
}
function handler(load,guard,now=Date.now){
  let cache,loading
  return async(req,res)=>{
    res.set('Cache-Control','no-store')
    res.set('X-Content-Type-Options','nosniff')
    if(!['GET','HEAD'].includes(req.method))return res.status(405).set('Allow','GET, HEAD').end()
    if(Object.keys(req.query).length)return res.status(400).end()
    try{guard('publishedTable',req)}catch{return res.status(429).end()}
    try{
      if(!cache||cache.until<=now()){
        loading??=load().then(projectTable).then(data=>{
          const midnight=Date.parse(data.serverDate+'T00:00:00+03:00')+86400000
          cache={data,until:Math.min(now()+10000,midnight)}
        }).finally(()=>{loading=null})
        await loading
      }
      return res.status(200).json({...cache.data,serverTime:now()})
    }catch{return res.status(503).end()}
  }
}
module.exports={handler,projectTable}
