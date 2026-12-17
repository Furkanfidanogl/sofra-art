import {read,write} from './night-clock.js';
const root=document.querySelector('#mixer');
const names=['Yağmur','Şömine','Dalga','Cırcır böcekleri','Sayfa çevirme','Uzak şehir','Akşam Aralığı'];
const presets={'Yağmurlu kütüphane':[45,0,0,0,22,0,18],'Kış evi':[0,46,0,0,0,22,14],'Marmaris gecesi':[0,0,44,20,0,0,0],'Sadece sen':[0,0,0,0,0,0,45]};
let ctx,playing=false;
const channels=[],sliders=[];
const track=new Audio();
track.preload='none';track.src='/audio/evening.m4a';track.loop=true;
function button(name,action){
  const el=document.createElement('button');el.textContent=name;el.onclick=action;root.append(el);return el;
}
function adjust(){
  const levels=sliders.map(input=>Number(input.value));
  write('mix',levels);
  channels.forEach((node,i)=>node.gain.setTargetAtTime(levels[i]/100,ctx.currentTime,.06));
  track.volume=levels[6]/100;
  if(!playing||!track.volume)track.pause();
  else if(track.paused)track.play().catch(()=>{status.textContent='Müzik açılamadı. Ortam seslerini ayrı kullanabilirsin.'});
}
for(const [label,levels] of Object.entries(presets))button(label,()=>{
  sliders.forEach((s,i)=>s.value=levels[i]);adjust();
});
names.forEach((name,i)=>{
  const label=document.createElement('label');label.textContent=name;
  const range=document.createElement('input');range.type='range';range.value=read('mix',Object.values(presets)[0])[i];
  range.oninput=adjust;sliders.push(range);label.append(range);root.append(label);
});
// Generate periodic layers locally, without fetching or recording any audio.
function layer(k){
  const rate=22050,buffer=ctx.createBuffer(1,rate*12,rate),data=buffer.getChannelData(0);
  let low=0,spark=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,n=Math.random()*2-1;
    low=.98*low+.02*n;
    spark=Math.random()<.00045?1:spark*.991;
    const fade=Math.min(1,t*10,(12-t)*10);
    data[i]=fade*[
      n*.23,low*.65+spark*n*.47,low*(1+Math.sin(Math.PI*t/3)),
      .075*Math.sin(2*Math.PI*3820*t)*Math.max(0,Math.sin(38*t))**4*Math.max(0,Math.sin(2*t)),
      n*.23*Math.exp(-12*Math.abs(t-6)),low*.63+.025*Math.sin(2*Math.PI*98*t)
    ][k];
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;source.loop=true;gain.gain.value=0;
  source.connect(gain).connect(ctx.destination);source.start();channels.push(gain);
}
const toggle=button('Sesleri başlat',async()=>{
  toggle.disabled=true;
  try{
    if(!ctx){ctx=new AudioContext();for(let i=0;i<6;i++)layer(i)}
    if(playing)await ctx.suspend();else await ctx.resume();
    playing=!playing;adjust();toggle.textContent=playing?'Duraklat':'Sesleri başlat';
  }catch{status.textContent='Sesler bu tarayıcıda başlatılamadı.'}
  finally{toggle.disabled=false}
});
const status=document.createElement('p');status.role='status';root.append(status);
window.addEventListener('pagehide',()=>{track.pause();ctx?.suspend();playing=false;toggle.textContent='Sesleri başlat'});
