const d=require('./domain.cjs');

// Only daily hashes and expiring counters. No IP, device ID or profile in the records.
async function ritual(db,time,sender,input){
  d.object(input,['operation','visitorId']);
  const visitor=d.resourceId(input.visitorId);
  const date=d.istanbulDay(time-18*3600000);
  const ref=key=>db.doc('requestLimits/'+d.hash('ritual:'+key));
  const expiresAt=new Date(time+2*86400000);
  const action=input.operation;
  const limits=ref(action+':'+sender);
  if(action==='awake'){
    const active=ref('awake:'+date+':'+visitor);
    await db.runTransaction(async tx=>{
      const prior=await tx.get(limits);
      tx.set(limits,d.rate(prior.data(),time,{limit:100,minInterval:3000}));
      tx.set(active,{awakeUntil:time+300000,expiresAt});
    });
    const snapshot=await db.collection('requestLimits').where('awakeUntil','>',time).count().get();
    const count=snapshot.data().count;
    return {awake:count>=3?count:null};
  }
  if(action==='sunday'){
    const start=Date.parse(date+'T22:00:00+03:00');
    if(new Date(start).getUTCDay()!==0 || time<start || time>=start+600000)
      d.fail('failed-precondition','Ortak mum saati sona erdi.');
  }else if(action!=='ticket')d.fail('invalid-argument','Geçersiz etkinlik.');
  const pool=ref(action+':'+date);
  const issued=ref(action+':'+date+':'+visitor);
  return db.runTransaction(async tx=>{
    const [prior,stock,limit]=await tx.getAll(issued,pool,limits);
    const count=stock.data()?.count||0;
    if(prior.exists)return {date,number:prior.data().number,count};
    if(action==='ticket' && count>=100)return {date,number:null,count};
    tx.set(limits,d.rate(limit.data(),time,{limit:6,minInterval:1000}));
    tx.set(pool,{count:count+1,expiresAt});
    tx.create(issued,{number:count+1,expiresAt});
    return {date,number:count+1,count:count+1};
  });
}
module.exports={ritual};
