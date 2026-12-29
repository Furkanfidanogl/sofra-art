export function phase(hour){
  return hour<4?'midnight':hour<6?'dawn':hour<18?'day':hour<21?'dusk':'candle';
}
export const phases={
  midnight:['Gece Yarısı','Midnight'],dawn:['Şafak Öncesi','Before dawn'],
  day:['Gündüz Sessizliği','Quiet daylight'],dusk:['Alacakaranlık','Dusk'],candle:['Mum Saati','Candlelight']
};
export const start=Date.parse('2026-12-21T18:00:00+03:00');
export const solstice=Date.parse('2026-12-21T23:50:00+03:00');
export function eventAt(now){
  const elapsed=now-start;
  return {active:elapsed>=0 && elapsed<43200000,doors:Math.min(12,Math.max(0,Math.floor(elapsed/3600000)+1)),
    countdown:now>=solstice-600000 && now<solstice?Math.ceil((solstice-now)/1000):0,
    lights:now>=solstice && now<start+43200000};
}
export function nightDay(date){
  return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate()-(date.getHours()<18?1:0))/86400000;
}
export function visit(log,day){
  const gap=day-log.day;
  if(gap<=0)return log;
  const protectedDay=gap===2 && (log.used==null || day-log.used>=7);
  const count=gap===1||protectedDay?log.count+1:1;
  const stamps=new Set(log.stamps||[]);
  if(count%7===0 || [30,100,365].includes(count))stamps.add(count);
  return {day,count,stamps:[...stamps],used:protectedDay?day:log.used,dates:[...(log.dates||[]),day].slice(-366)};
}
export function read(key,initial){
  try{return JSON.parse(localStorage.getItem('sofra:'+key))??initial}catch{return initial}
}
export function write(key,value){
  try{localStorage.setItem('sofra:'+key,JSON.stringify(value));return true}catch{return false}
}
export function remember(key,text){
  if(text)write(key,[text,...read(key,[]).filter(x=>x!==text)].slice(0,60));
}
export function pick(sequence,history){
  const available=sequence.filter(item=>!history.includes(item));
  const pool=available.length?available:sequence;
  return pool[Math.floor(Math.random()*pool.length)];
}
function update(){
  const now=new Date(),theme=phase(now.getHours()),root=document.documentElement;
  root.dataset.phase=theme;
  const en=root.lang==='en';
  const label=document.querySelector('[data-phase-label]');
  const greeting=document.querySelector('.hero-greeting');
  if(greeting && !en)greeting.textContent=now.getHours()>=22||now.getHours()<4?'İyi geceler, gece kuşu.':now.getHours()<7?'Sabahın en sessiz saati.':now.getHours()<17?'Gündüz de bir dakika durabilirsin.':'Akşam iniyor, masa hazır.';
  if(label){
    const lunar=((+now-Date.UTC(2000,0,6,18,14))/86400000/29.53059)%1;
    const percent=Math.round((1-Math.cos(2*Math.PI*lunar))*50);
    label.textContent=' · '+phases[theme][+en]+' · '+(en?'Moon ~':'Ay ~%')+percent+(en?'%':'');
  }
  const banner=document.querySelector('[data-solstice]');
  if(banner){
    const state=eventAt(+now);
    banner.hidden=!state.active;
    if(state.active)banner.textContent=state.countdown?
      (en?'Solstice in '+Math.ceil(state.countdown/60)+' min':'Gündönümüne '+Math.ceil(state.countdown/60)+' dakika')+' ↗':
      (en?'The longest night. Take your time.':'Yılın en uzun gecesi. Kimse acele etmesin.')+' ↗';
  }
  const door=document.querySelector('[data-midnight]');
  if(door)door.hidden=theme!=='midnight';
  if(theme!=='midnight')document.querySelector('#midnight[open]')?.close();
  const log=visit(read('visits',{}),nightDay(now));
  if(log.day!==read('visits',{}).day)write('visits',log);
  for(const el of document.querySelectorAll('[data-streak]')){
    el.textContent=log.count;
    const link=el.closest('a.streak');
    if(link)link.setAttribute('aria-label',en
      ? `Night journal · ${log.count} ${log.count===1?'night':'nights'}`
      : `Gece Defterim · ${log.count} gece`);
  }
}
if(typeof document!=='undefined'){
  if(!document.querySelector('#app')){
    try{if(localStorage.getItem('sofra-lang')==='en')document.documentElement.lang='en'}catch{}
    if(document.documentElement.lang==='en'&&!document.querySelector('[data-reading-room]')){
      import('./page-language.js').then(m=>m.applyEnglish());
    }
  }
  import('./light.js');
  update();
  // Align to the minute even when the page opens immediately before a boundary.
  setTimeout(()=>{update();setInterval(update,60000)},60000-Date.now()%60000);
  document.addEventListener('visibilitychange',update);
  document.addEventListener('sofra-render',update);
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-window]')){
      const routes=Array.from({length:16},(_,i)=>'/gece/'+String(i+1).padStart(3,'0')+'/');
      routes.push('/karakter/','/oku/gece-uc/','/hayat/','/oku/bir-resmi-anlamak-zorunda-miyiz/','/oku/kucuk-seylerin-tarafini-tutmak/','/oku/yavaslamak-da-bir-yere-varmaktir/');
      const recent=read('windows',[]);
      const next=pick(routes,[location.pathname,...recent]);
      write('windows',[next,...recent].slice(0,10));location.assign(next);
    }
    if(e.target.closest('[data-action="copy-quote"]'))remember('quotes',document.querySelector('.daily-quote')?.innerText);
    if(e.target.closest('[data-action="listen"]'))remember('songs',document.querySelector('.daily-music h3')?.innerText);
  });
  if(location.hostname==='sofrart.tr'){
    const script=document.createElement('script');
    script.src='https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon=JSON.stringify({token:'e4afd1ae67e64a95a9fb9c28d660a126'});
    document.head.append(script);
  }
}
const midnightLines = [
  "Bu saatte uyanıksan, dünyanın en sessiz kulübüne üyesin. ",
  "Şu an dünyada bir fırıncı hamur yoğuruyor, bir hemşire nabzı sayar, bir anne beşik sallar. Sen de bu gecenin parçasısın. ",
  "Gece yarısı düşünceleri büyütür. Sabah olunca hepsi normal boyuna döner. ",
  "Kimse görmeden yaptığın iyilikler, gecenin yıldızlarıdır. ",
  "Bu odayı bulan herkes biraz yorgun, biraz meraklı. Hoş geldin. ",
  "Telefonu bırakmadan önce bir şey: bugün de yapabildiğin kadarını yaptın. ",
  "Yarının listesini masaya bırak. Ben bekçilik ederim. ",
  "Saat 02:00’de verilen kararları sabah 09:00’da bir daha oku. ",
  "Ay şu an senin pencerene de bakıyor. Selam söyledi. ",
  "Kapıyı arkandan yavaşça kapat. Yarın gece yine burada."
];
if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{
    if(!e.target.closest('[data-midnight]') || phase(new Date().getHours())!=='midnight')return;
    const room=document.createElement('dialog');
    room.id='midnight';
    const i=nightDay(new Date());
    room.innerHTML='<form method="dialog"><button>Odayı kapat ×</button></form><img alt=""><p></p>';
    const image=room.querySelector('img');
    const works=[['starry','Yıldızlı Gece'],['moonrise','Deniz Üzerinde Ay Doğuşu'],['monk','Deniz Kenarında Keşiş']];
    const [id,title]=works[i%works.length];
    const english=document.documentElement.lang==='en';
    room.setAttribute('aria-label',english?'Midnight room':'Gece yarısı odası');
    if(english)room.querySelector('button').textContent='Close room ×';
    image.src='/images/night/museum-'+id+'.webp';
    image.alt=english?['The Starry Night','Moonrise over the Sea','The Monk by the Sea'][i%3]:title;
    room.querySelector('p').textContent=english?[
      'If you are awake now, you belong to the quietest club in the world.',
      'A baker kneads dough, a nurse counts a pulse, a mother rocks a cradle. You are part of this night too.',
      'Midnight makes thoughts grow. Morning brings them back to size.',
      'The kind things you do unseen are the stars of the night.',
      'Everyone who finds this room is a little tired and a little curious. Welcome.',
      'Before you put the phone down, remember you did what you could today.',
      'Leave tomorrow’s list on the table. I’ll keep watch.',
      'Read your 2 am decisions again at 9 am.',
      'The moon is looking in your window too. It says hello.',
      'Close the door softly on your way out. We’ll be here tomorrow night.'
    ][i%10]:midnightLines[i%midnightLines.length];
    room.addEventListener('close',()=>room.remove(),{once:true});
    document.body.append(room);room.showModal();
  });
}

function slowLook(source){
  const modal=document.createElement('dialog');
  modal.id='slow-look';
  const en=document.documentElement.lang==='en';
  modal.setAttribute('aria-label',en?'Look slowly':'Yavaş bakış');
  const image=new Image();
  image.src=source.currentSrc||source.src;image.alt=source.alt;
  const close=document.createElement('button'),zoom=document.createElement('button');
  close.textContent=en?'Close ×':'Kapat ×';close.onclick=()=>modal.close();
  zoom.textContent=en?'Zoom':'Yakınlaştır';
  zoom.onclick=()=>{
    const enlarged=modal.classList.toggle('zoomed');
    zoom.textContent=enlarged?(en?'Fit':'Sığdır'):(en?'Zoom':'Yakınlaştır');
  };
  const view=document.createElement('div');view.append(image);
  const line=document.createElement('p');line.role='status';
  const steps=en?['Follow the light from one edge to another.','Look for the smallest detail.','What do you see now that you missed at first?']:
    image.src.includes('museum-wave')?['Önce sadece dalgaya bak.','Şimdi kayıkları say. Kaç kişi var?','Fuji’yi bul. En büyük şey, en küçük görünen.']:
    ['Işık nereden geliyor? Gölgelere doğru ilerle.','Resmin en sessiz köşesini bul.','İlk bakışta fark etmediğin ne var?'];
  const timers=steps.map((step,i)=>setTimeout(()=>line.textContent=step,10000*(i+1)));
  const before=document.activeElement;
  modal.onclose=()=>{timers.forEach(clearTimeout);modal.remove();before?.focus()};
  modal.append(zoom,close,view,line);document.body.append(modal);modal.showModal();
}
if(typeof document!=='undefined'){
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-slow]')){
      const source=document.querySelector('#detail-dialog .dialog-art-image');
      if(source)slowLook(source);
    }
  });
  const essay=document.querySelector('[data-tea]');
  if(essay){
    const english=document.documentElement.lang==='en';
    const message=essay.querySelector('output'),meter=essay.querySelector('progress');
    const glass=document.createElement('span');
    glass.className='glass';glass.setAttribute('aria-hidden','true');
    message.before(glass);
    const speech=window.speechSynthesis;
    if(speech && window.SpeechSynthesisUtterance){
      const button=document.createElement('button');
      button.textContent=english?'Listen on this device':'Sesli dinle · cihaz sesi';
      let playing=false;
      const reset=()=>{playing=false;button.textContent=english?'Listen on this device':'Sesli dinle · cihaz sesi'};
      button.onclick=()=>{
        if(playing){speech.cancel();reset();return}
        const voice=speech.getVoices().find(v=>v.localService && (english?/^en([-_]|$)/i:/^tr([-_]|$)/i).test(v.lang));
        if(!voice){button.textContent=english?'No English voice on this device':'Cihazda Türkçe ses bulunamadı';return}
        const parts=[...document.querySelectorAll('main h1,main article p,main > p')];
        playing=true;button.textContent=english?'Stop listening':'Dinlemeyi durdur';
        function next(){
          if(!playing)return;
          if(!parts.length){reset();return}
          const utterance=new SpeechSynthesisUtterance(parts.shift().innerText);
          utterance.voice=voice;utterance.lang=english?voice.lang:'tr-TR';utterance.rate=.9;
          utterance.onend=next;utterance.onerror=reset;speech.speak(utterance);
        }
        next();
      };
      window.addEventListener('pagehide',()=>{if(playing){reset();speech.cancel()}});
      essay.append(button);
    }
    let timer,ctx;
    essay.addEventListener('click',event=>{
      const minutes=Number(event.target.closest('[data-minutes]')?.dataset.minutes);
      if(!minutes)return;
      clearInterval(timer);
      try{ctx??=new AudioContext();ctx.resume().catch(()=>{})}catch{}
      const end=Date.now()+minutes*60000;
      meter.max=minutes*60;
      const tick=()=>{
        const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));
        meter.value=meter.max-seconds;
        glass.style.setProperty('--tea',100*meter.value/meter.max+'%');
        message.value=seconds?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):english?'Your tea is ready.':'Çayın hazır.';
        if(seconds)return;
        clearInterval(timer);
        if(ctx){
          const osc=ctx.createOscillator(),gain=ctx.createGain();
          gain.gain.value=.06;gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+1.4);
          osc.frequency.value=660;osc.connect(gain).connect(ctx.destination);
          osc.start();osc.stop(ctx.currentTime+1.5);
        }
      };
      tick();timer=setInterval(tick,1000);
    });
  }
}

// Convert a civil minute into an instant, including half-hour transitions.
// Reject a skipped time instead of silently drawing the wrong sky.
export function cityInstant(local,zone){
  const format=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const target=Date.parse(local+'Z');
  const wall=t=>Date.parse(format.format(t).replace(' ','T')+'Z');
  const guesses=[-1,0,1].map(day=>{
    const t=target+day*86400000;
    return target-(wall(t)-t);
  });
  return guesses.filter(t=>wall(t)===target).sort((a,b)=>a-b)[0];
}
export function skyPoint(ra,dec,lat,sidereal){
  const r=Math.PI/180,h=(sidereal-ra)*r,d=dec*r,p=lat*r;
  const up=Math.sin(p)*Math.sin(d)+Math.cos(p)*Math.cos(d)*Math.cos(h);
  if(up<0)return null;
  const north=Math.cos(p)*Math.sin(d)-Math.sin(p)*Math.cos(d)*Math.cos(h);
  const west=Math.cos(d)*Math.sin(h);
  const scale=1/Math.sqrt(1+up);
  return [west*scale,-north*scale];
}

const hotels=new Map([
  ['sofra',{name:'Sofra Art · Otel Gecesi önizlemesi',logo:'/favicon.svg',accent:'#ddb36a'}]
]);
if(typeof location!=='undefined' && location.pathname.startsWith('/otel/')){
  const hotel=hotels.get(location.pathname.split('/')[2]);
  if(hotel){
    function welcome(){
      const section=document.querySelector('#bu-gece');
      if(!section || section.querySelector('[data-welcome]'))return;
      const heading=document.createElement('p'),logo=document.createElement('img');
      heading.dataset.welcome='';logo.width=32;logo.height=32;logo.alt='';logo.src=hotel.logo;
      heading.append(logo,' '+hotel.name);
      section.style.setProperty('--night-gold',hotel.accent);
      section.prepend(heading);
    }
    welcome();document.addEventListener('sofra-render',welcome);
    window.addEventListener('load',()=>document.querySelector('#bu-gece')?.scrollIntoView(),{once:true});
  }
}
