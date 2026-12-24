import {read,write} from './night-clock.js';
const root=document.querySelector('#mixer');
let english=false
try{english=localStorage.getItem('sofra-lang')==='en'}catch{}
if(english){
 document.querySelector('h1').textContent='Sound room'
 document.querySelector('main p').textContent='Open a window and adjust the rain. Sounds start only when you press play.'
}
const names=english?['Rain','Fireplace','Waves','Crickets','Turning pages','Distant city','Evening interval']:['Yağmur','Şömine','Dalga','Cırcır böcekleri','Sayfa çevirme','Uzak şehir','Akşam Aralığı'];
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
  else if(track.paused)track.play().catch(()=>{status.textContent=english?'Music unavailable. You can still use the ambient sounds.':'Müzik açılamadı. Ortam seslerini ayrı kullanabilirsin.'});
}
for(const [label,levels] of Object.entries(presets))button(english?['Rainy library','Winter home','Marmaris at night','Just you'][Object.keys(presets).indexOf(label)]:label,()=>{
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
const toggle=button((english?'Start sound':'Sesleri başlat'),async()=>{
  toggle.disabled=true;
  try{
    if(!ctx){ctx=new AudioContext();for(let i=0;i<6;i++)layer(i)}
    if(playing)await ctx.suspend();else await ctx.resume();
    playing=!playing;adjust();toggle.textContent=playing?(english?'Pause':'Duraklat'):(english?'Start sound':'Sesleri başlat');
  }catch{status.textContent=english?'Could not start sound on this device.':'Sesler bu tarayıcıda başlatılamadı.'}
  finally{toggle.disabled=false}
});
const status=document.createElement('p');status.role='status';root.append(status);
window.addEventListener('pagehide',()=>{track.pause();ctx?.suspend();playing=false;toggle.textContent=(english?'Start sound':'Sesleri başlat')});

const scenes=document.createElement('div')
scenes.className='cinemas'
for(const [title,audio,picture] of [['Marmaris koyu','bay','night/hero'],['Orman sabahı','birds','optimized/forest-62ca0b1379-q80-640']]){
 const card=document.createElement('article'),image=document.createElement('img'),player=document.createElement('audio')
 image.src='/images/'+picture+'.webp';image.alt=title;image.loading='lazy'
 player.preload='none';player.loop=true;player.controls=true;player.volume=.2;player.src='/audio/'+audio+'.m4a'
 player.onplay=()=>scenes.querySelectorAll('audio').forEach(node=>{if(node!==player)node.pause()})
 card.append(image,english?(audio==='bay'?'Marmaris Bay':'Forest morning'):title,player);scenes.append(card)
}
root.before(scenes)
