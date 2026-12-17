const { randomBytes, createHmac } = require('node:crypto');
const d = require('./domain.cjs');

// Bound bursts before Firestore. Per-instance only, in addition to durable write quotas.
function createGuard(capacity=4096) {
  const salt=randomBytes(32), buckets=new Map();
  return (name,request,now=Date.now())=>{
    const address=d.cloudAddress(request?.headers?.['x-forwarded-for'],request?.socket?.remoteAddress);
    if(!address)d.fail('unavailable','Bağlantını yenileyip tekrar dene.');
    const key=createHmac('sha256',salt).update(name+':'+address).digest('hex');
    const next=d.rate(buckets.get(key),now,{windowMs:60000,limit:name==='nightTable'?40:120,minInterval:0});
    if(!buckets.has(key) && buckets.size>=capacity)buckets.delete(buckets.keys().next().value);
    buckets.set(key,next);
    return address;
  };
}
module.exports={createGuard};
