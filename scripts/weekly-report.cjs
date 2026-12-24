const {execFileSync}=require('node:child_process')
async function main(){
  const {events,report,dayAt}=await import('../netlify/summary.js')
  const weekday=(new Date(dayAt()).getUTCDay()+6)%7
  const end=process.argv.includes('--current')?0:weekday+1
  const start=end?end+6:weekday
  const counts=Object.fromEntries(events.map(key=>[key,0]))
  for(let i=start;i>=end;i--){
    const prefix=dayAt(i)+'/'
    const data=JSON.parse(execFileSync('npx',['--yes','netlify-cli@27.12.0','blobs:list','daily-events','--prefix',prefix,'--json'],{encoding:'utf8',maxBuffer:32*1024*1024,stdio:['ignore','pipe','pipe']}))
    if(data.next_cursor || data.cursor)throw Error()
    for(const row of Array.isArray(data)?data:data.blobs){
      const key=String(row.key||row)
      const [,event,value]=key.split('/')
      if(key.startsWith(prefix)&&events.includes(event)&&/^\d+$/.test(value))counts[event]+=Number(value)
    }
  }
  console.log('Sofra Art · '+dayAt(start)+' – '+dayAt(end))
  for(const [label,n] of Object.entries(report(counts)))console.log(label+' · '+n)
}
main().catch(()=>{console.error('Haftalık ölçüm okunamadı.');process.exitCode=1})
