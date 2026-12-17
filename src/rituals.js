import {nightTable} from './backend.js';

let started=false;
export function offerRetry(retry){
  if(started)return;
  const en=document.documentElement.lang==='en';
  const message=document.createElement('p');
  message.dataset.connection='';
  message.role='status';
  message.textContent=en?'Showing the offline selection. ':'Canlı seçkiye ulaşılamadı. Şimdilik sabit seçkiyi görüyorsun. ';
  const button=document.createElement('button');
  button.className='btn btn-ghost';
  button.textContent=en?'Retry':'Yeniden dene';
  button.onclick=()=>{message.remove();retry()};
  message.append(button);
  document.querySelector('[data-connection]')?.remove();
  document.getElementById('bu-gece')?.prepend(message);
}

export function startRituals(visitorId){
  if(started)return;
  started=true;
  installRooms(visitorId);document.addEventListener("sofra-render",()=>installRooms(visitorId));
  const request=operation=>nightTable({operation,visitorId});
  let active=Date.now(),last=0;
  const touch=()=>{active=Date.now()};
  for(const event of ['scroll','keydown','pointerdown'])window.addEventListener(event,touch,{passive:true});
  const refresh=async()=>{
    const now=Date.now();
    const local=new Date(now+10800000);
    const sunday=document.querySelector('[data-ritual="sunday"]');
    if(sunday)sunday.hidden=!(local.getUTCDay()===0 && local.getUTCHours()===22 && local.getUTCMinutes()<10);
    if(document.hidden||now-active>240000||now-last<240000)return;
    last=now;
    try{
      const {awake}=await request('awake');
      const display=document.querySelector('[data-awake]');
      if(display)display.textContent=awake?(document.documentElement.lang==='en'?awake+' awake':awake+' kişi uyanık'):'';
    }catch{/* The table stays available without a headcount. */}
  };
  refresh();setInterval(refresh,30000);
  document.addEventListener('sofra-render',refresh);
  document.addEventListener('click',async event=>{
    const btn=event.target.closest('[data-ritual]');
    if(!btn)return;
    const action=btn.dataset.ritual;
    const en=document.documentElement.lang==='en';
    btn.disabled=true;
    try{
      const {date,number,count}=await request(action);
      if(action==='ticket'){
        btn.textContent=number?(en?'Ticket ':'Bilet ')+number+' / 100':en?'All tickets claimed':'Biletler tükendi';
        if(number)try{
          const tickets=JSON.parse(localStorage.getItem('sofra:tickets')||'{}');
          tickets[date]=number;localStorage.setItem('sofra:tickets',JSON.stringify(tickets));
        }catch{}
      }else{
        const lights=document.createElement('span');
        lights.className='common-lights';lights.setAttribute('aria-hidden','true');
        const save=document.createElement('button');
        save.textContent=en?'Save candle card':'Mum kartını indir';
        btn.after(lights,save);
        const paint=n=>{
          btn.textContent=en?n+' candles lit':n+' mum birlikte yanıyor';
          lights.textContent='✦ '.repeat(Math.min(n,100));
          save.onclick=async()=>{
            const {downloadNightCard}=await import('./quote-card.js');
            downloadNightCard({heading:en?'Sunday at ten':'Pazar · 22.00',quote:btn.textContent,credit:'Sofra Art · '+date});
          };
        };
        paint(count);
        const end=Date.parse(date+'T22:10:00+03:00');
        const timer=setInterval(async()=>{
          if(!btn.isConnected||Date.now()>=end){clearInterval(timer);lights.remove();return}
          if(document.hidden)return;
          try{paint((await request('sunday')).count)}catch{clearInterval(timer)}
        },30000);
      }
    }catch{
      btn.disabled=false;btn.textContent=en?'Try again':'Tekrar dene';
    }
  });
}

// These two rooms share the table's review queue. No HTML from a note is parsed.
function installRooms(visitorId){
  const host=document.querySelector('.rituals');
  if(!host || host.querySelector('details'))return;
  const en=document.documentElement.lang==='en';
  const add=(parent,tag,text='')=>{
    const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;
  };
  for(const [room,title,hint] of [
    ['lost',en?'Lost and found':'Kayıp Eşya Bürosu',en?'What do you miss from a childhood night?':'Çocukluk gecelerinden en çok neyi özledin?'],
    ['candle',en?'A candle for a stranger':'Bir Yabancıya Mum',en?'One sentence for someone tomorrow night.':'Yarın gece burada olacak birine tek bir cümle bırak.']
  ]){
    const panel=add(host,'details');panel.name='night-rooms';
    add(panel,'summary',title);add(panel,'p',hint);
    const feed=add(panel,'div');
    const form=add(panel,'form');
    const label=add(form,'label',en?'After review, anyone may read this. Leave out personal details.':'Onaydan sonra herkes okuyabilir. Kişisel bilgi yazma.');
    const field=add(label,'textarea');field.className='input';field.required=true;field.maxLength=160;
    const trap=add(form,'input');trap.hidden=true;trap.name='website';trap.autocomplete='off';
    const submit=add(form,'button',en?'Send for review':'Onaya gönder');
    const status=add(form,'p');status.role='status';
    let loaded=false,id,last;
    panel.ontoggle=async()=>{
      if(!panel.open||loaded)return;
      loaded=true;feed.textContent=en?'Loading…':'Yükleniyor…';
      try{
        const {notes}=await nightTable({operation:'shelf',room,visitorId});
        feed.replaceChildren();
        if(!notes.length)feed.textContent=en?'No notes yet.':room==='lost'?'Henüz bir hatıra yok.':'Önceki gecelerden henüz bir mum yok.';
        for(const note of notes){
          const item=add(feed,'article');add(item,'p',note.text);
          if(room!=='lost')continue;
          const name=en?'I had one too':'Bende de vardı';
          const vote=add(item,'button',name+' · '+note.reactions);
          vote.onclick=async()=>{
            vote.disabled=true;
            try{
              const result=await nightTable({operation:'react',commentId:note.id,visitorId});
              vote.textContent=name+' · '+result.reactions;
            }catch{vote.disabled=false;vote.textContent=en?'Retry':'Tekrar dene'}
          };
        }
      }catch{loaded=false;feed.textContent=en?'Reopen to retry.':'Tekrar denemek için kapatıp aç.'}
    };
    form.onsubmit=async event=>{
      event.preventDefault();
      const text=field.value.trim();
      if(!text||submit.disabled)return;
      if(last!==text){id=crypto.randomUUID();last=text}
      submit.disabled=true;
      try{
        const tableKey=document.querySelector('[data-form="night-note"]').dataset.tableKey;
        await nightTable({operation:'leave',room,text,requestId:id,tableKey,visitorId,website:trap.value});
        if(field.value.trim()===text)field.value='';
        status.textContent=en?'Awaiting review.':'Notun onay bekliyor.';
        id=last=null;
      }catch{status.textContent=en?'Not sent. Check the note and retry later.':'Gönderilemedi. Notunu kontrol edip biraz sonra tekrar dene.'}
      finally{submit.disabled=false}
    };
  }
}
