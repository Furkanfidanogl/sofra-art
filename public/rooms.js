import {eventAt,read,write,nightDay} from './night-clock.js';
const names = [
  "Mum Bekçisi",
  "Pencere Kenarı",
  "Mektup Yazarı",
  "Yıldız Haritacısı",
  "Çay Demleyen",
  "Deniz Feneri",
  "Kitap Kurdu",
  "Şafak Bekleyen"
];
const profiles = [
  "Herkes uyurken ışığı açık tutan sensin. Başkalarının yükünü fark etmeden taşırsın. Bu gece senin sıran: biri de senin mumunu yaksın.",
  "Dünyayı biraz uzaktan, çok dikkatle izlersin. Kimsenin görmediği ayrıntı sende kalır. Bir gün o ayrıntıları yazacaksın.",
  "Söyleyemediklerini kâğıda emanet edersin. Kalbin cebinde taşıdığın bir zarf gibi. Bu gece bir tanesini gönder.",
  "Gece senin için bir bulmaca değil, bir harita. Büyük resmi görürsün, küçük noktaları birleştirirsin. Hayatın da bir gökyüzü.",
  "Senin yanında herkes biraz yavaşlar. Evin sıcaklığı sensin. Bu gece kendine de bir bardak koy.",
  "Kendi fırtınanda bile başkalarına yol gösterirsin. Güçlü görünürsün; ama fenerin de bekçisi olmalı.",
  "Uyumadan önce bir sayfa daha, her zaman. Başka hayatlarda dolaşıp kendine dönmeyi bilirsin.",
  "En karanlık saatte bile sabahı düşünürsün. Umudun sessiz ama inatçı. Yarın senin için erken gelecek."
];
const questions = [
  [
    "Saat 02:00. Uyuyamıyorsun.",
    [
      [
        "Pencereyi açarım",
        1
      ],
      [
        "Bir şey yazarım",
        2
      ],
      [
        "Kitabı alırım",
        6
      ],
      [
        "Çay koyarım",
        4
      ]
    ]
  ],
  [
    "Gece en çok neyi duyarsın?",
    [
      [
        "Uzaktaki bir köpeği",
        1
      ],
      [
        "Kendi düşüncelerimi",
        3
      ],
      [
        "Evdekilerin nefesini",
        0
      ],
      [
        "Denizi",
        5
      ]
    ]
  ],
  [
    "Bir mektubu kime yazardın?",
    [
      [
        "Geçmişteki bana",
        2
      ],
      [
        "Gelecekteki bana",
        7
      ],
      [
        "Gönderemediğim birine",
        2
      ],
      [
        "Bir yabancıya",
        5
      ]
    ]
  ],
  [
    "Arkadaşın gece 01:00’de aradı.",
    [
      [
        "Hemen açarım",
        0
      ],
      [
        "Mesajla sorarım",
        1
      ],
      [
        "Kalkıp yanına giderim",
        5
      ],
      [
        "Çay koyup sesini dinlerim",
        4
      ]
    ]
  ],
  [
    "Bir yıldız kayıyor.",
    [
      [
        "Dilek tutarım",
        7
      ],
      [
        "Hangi takımyıldızdan geldiğini merak ederim",
        3
      ],
      [
        "Yanımdakine gösteririm",
        0
      ],
      [
        "Bir cümle yazarım",
        2
      ]
    ]
  ],
  [
    "Odanda gece hangi ışık yanar?",
    [
      [
        "Tek mum",
        0
      ],
      [
        "Okuma lambası",
        6
      ],
      [
        "Hiç, ay ışığı yeter",
        1
      ],
      [
        "Ocaktaki çaydanlığın alevi",
        4
      ]
    ]
  ],
  [
    "Sabah ilk ne düşünürsün?",
    [
      [
        "Bugün ne olacak",
        7
      ],
      [
        "Akşamın kitabı",
        6
      ],
      [
        "Herkes iyi mi",
        0
      ],
      [
        "Günün planı",
        3
      ]
    ]
  ],
  [
    "Seni en iyi anlatan cümle?",
    [
      [
        "“Ben buradayım”",
        5
      ],
      [
        "“Bir dakika, bak şuna”",
        1
      ],
      [
        "“Sonra anlatırım”",
        2
      ],
      [
        "“Yarın daha güzel olacak”",
        7
      ]
    ]
  ]
];
const $=selector=>document.querySelector(selector);
function add(root,tag,text,click){
  const el=document.createElement(tag);
  el.textContent=text;
  if(click)el.addEventListener('click',click);
  root.append(el);
  return el;
}
async function card(title,text){
  const {downloadNightCard}=await import('/night-card.js');
  await document.fonts.ready;
  await downloadNightCard({quote:text,heading:title,credit:'Sofra Art · sofrart.tr'});
}
$('[data-card]')?.addEventListener('click',()=>card($('h1').textContent,$('blockquote').textContent));
const book=$('#book');
if(book){
  const log=read('visits',{count:0});
  add(book,'h2',log.count+' gecelik mum serisi');
  add(book,'p','● '.repeat(log.count?log.count%7||7:0)+'○ '.repeat(log.count?(7-log.count%7)%7:7));
  if(log.used===log.day)add(book,'p','Fitil bu hafta seni korudu.');
  for(const stamp of log.stamps||[])add(book,'button',stamp+' gece · Mührü indir',()=>card('Mum serisi',stamp+' gecelik mühür'));
  const month=new Date().toISOString().slice(0,7);
  const count=log.dates?.filter(day=>new Date(day*86400000).toISOString().startsWith(month)).length||0;
  add(book,'p','Bu ay '+count+' gece uğradın.');
  add(book,'button','Ayın kartını indir',()=>card('Gecelerimin özeti','Bu ay '+count+' gece sofraya oturdum.'));
  for(const [date,number] of Object.entries(read('tickets',{})))add(book,'p',date+' · Bilet '+number+' / 100');
  const profile=names[read('character',-1)];
  if(profile)add(book,'h2',profile);
  for(const [key,title] of [['quotes','Sözler'],['songs','Şarkılar']]){
    add(book,'h2',title);
    const items=read(key,[]);
    if(!items.length)add(book,'p',key==='quotes'?'Kopyaladığın sözler burada birikir.':'Dinle düğmesiyle seçtiğin şarkılar burada birikir.');
    for(const item of items)add(book,'p',item);
  }
  add(book,'h2','Eserler');
  let saved=[];
  try{saved=JSON.parse(localStorage.getItem('sofra-art-demo-v1'))?.saved||[]}catch{}
  if(!saved.length)add(book,'p','Kütüphanedeki ayraçla ilk eserini sakla.');
  for(const id of saved) add(book,'a',read('art:'+id,'Eseri aç')+' ↗ ').href='/#eser-'+encodeURIComponent(id);
}
const quiz=$('#character');
if(quiz){
  const answers=[];
  function step(){
    quiz.replaceChildren();
    if(answers.length===8){
      const scores=names.map(()=>0);
      for(const value of answers){scores[value]+=2;scores[(value+1)%8]++}
      const winner=answers.slice().reverse().find(v=>scores[v]===Math.max(...scores))??scores.indexOf(Math.max(...scores));
      write('character',winner);
      document.documentElement.style.setProperty('--night-gold',['#d8a657','#7fa6e0','#e08a9a','#a99be0','#e0855a','#7fc1b2','#b5c27a','#f3c2b0'][winner]);
      add(quiz,'h2',names[winner]);add(quiz,'p',profiles[winner]);
      add(quiz,'button','Kartını indir',()=>card(names[winner],profiles[winner]));
      const product=winner===2?'Love Story':winner===0?'Memento Mori':'Life in Weeks';
      const path=winner===2?'fytkay':winner===0?'bjtnhk':'ggxult';
      add(quiz,'a',product+' · Dükkânda incele ↗').href='https://fatihfidanogl.gumroad.com/l/'+path+'?utm_source=sofra&utm_medium=character';
      add(quiz,'button','Yeniden başla',()=>{answers.length=0;step()});
    }else{
      const [title,options]=questions[answers.length];
      add(quiz,'small',(answers.length+1)+' / 8');
      add(quiz,'h2',title);
      for(const [label,value] of options)add(quiz,'button',label,()=>{answers.push(value);step()});
      if(answers.length)add(quiz,'button','Önceki soru',()=>{answers.pop();step()});
    }
    const heading=quiz.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});
  }
  step();
}
if($('#life')){
  const input=$('#life input'),today=new Date();
  const day=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
  input.max=new Date(day).toISOString().slice(0,10);
  $('#life').onsubmit=e=>{
    e.preventDefault();
    const result=$('#result'),nights=1+(day-input.valueAsNumber)/86400000;
    result.replaceChildren();
    const line='Bu gece senin '+nights.toLocaleString('tr-TR')+'. gecen.';
    add(result,'h2',line);
    add(result,'p','Bu süre yaklaşık '+Math.round(nights/29.53)+' ay döngüsüne denk geliyor.');
    add(result,'button','Kartımı indir',()=>card('Hayatın kaç gece?',line));
    add(result,'a','Life in Weeks · $10 ↗').href='https://fatihfidanogl.gumroad.com/l/ggxult?utm_source=sofra&utm_medium=life';
  };
}
if($('#doors')){
  const gifts=[
    ['quote','Kimi şeyler bize bağlıdır, kimileri değildir. · Epiktetos'],
    ['art','Deniz Üzerinde Ay Doğuşu','moonrise'],
    ['song','saman · Ólafur Arnalds','3rqi6oiU9eOcEKuLlM1Rz8'],
    ['quote','Zor ile kolay birbirini tamamlar. · Laozi'],
    ['art','Deniz Kenarında Keşiş','monk'],
    ['song','Gymnopédie No. 1 · Erik Satie','4nd6FMCfNFWkbi2dnsf5I3'],
    ['quote','Bu saatte uyanıksan, dünyanın en sessiz kulübüne üyesin.'],
    ['art','Yıldızlı Gece','starry'],
    ['song','Spiegel im Spiegel · Arvo Pärt','2gimTiA0Mw7KNo1FiAFHBL'],
    ['quote','Yarının listesini masaya bırak. Ben bekçilik ederim.'],
    ['art','Tarla Kuşunun Şarkısı','lark'],
    ['song','We Move Lightly · Dustin O’Halloran','2GwajrNsZaDvlWiN7uQlr0']
  ];
  const buttons=gifts.map(([kind,title,asset],i)=>{
    const button=add($('#doors'),'button',String((18+i)%24).padStart(2,'0')+'.00',()=>{
      if(eventAt(Date.now()).doors<=i)return;
      const body=$('#gift div');body.replaceChildren();
      if(kind==='art'){const img=add(body,'img','');img.alt=title;img.src='/images/night/museum-'+asset+'.webp'}
      if(kind==='song')add(body,'a',title+' · Spotify ↗').href='https://open.spotify.com/track/'+asset;
      else add(body,'blockquote',title);
      $('#gift').showModal();
    });
    add(button,'small','');return button;
  });
  let previous=-1;
  function tick(){
    const state=eventAt(Date.now());
    const moment=$('#moment');
    if(state.countdown)moment.textContent='Gündönümüne '+Math.floor(state.countdown/60)+':'+String(state.countdown%60).padStart(2,'0');
    else if(state.lights && !moment.classList.contains('lit')){
      moment.classList.add('lit');moment.textContent='Gündönümü · Bundan sonra geceler kısalıyor. ';
      const light=add(moment,'button','Bir mum yak',()=>{write('solstice',true);lit()});
      function lit(){light.disabled=true;light.textContent='Mumun yanıyor. Dileğin sende kalsın.'}
      if(read('solstice',false))lit();
      add(moment,'button','Kartı indir',()=>card('21 Aralık · 23.50','Yılın en uzun gecesinde ben de uyanıktım.'));
    }else if(state.active && !state.lights){
      moment.classList.remove('lit');
      if(previous!==state.doors)moment.textContent='Şu anda '+state.doors+' kapı açık.';
    }else if(!state.active){moment.classList.remove('lit');if(previous!==state.doors||!moment.textContent.startsWith('Gece sona')&&state.doors>0)moment.textContent=state.doors?'Gece sona erdi. Kapılar hatıra olarak açık.':'İlk kapı 21 Aralık’ta açılıyor.'}
    if(state.doors===previous)return;
    previous=state.doors;
    buttons.forEach((button,i)=>{button.disabled=i>=state.doors;button.querySelector('small').textContent=button.disabled?'Kilitli':'Aç ↗'});
  }
  tick();setInterval(tick,1000);
}
if($('#mixer'))import('./mixer.js');

function saveFile(name,blob){
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.download=name;link.href=url;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
for(const button of document.querySelectorAll('[data-print]')){
  button.onclick=async()=>{
    button.disabled=true;
    try{
      const img=button.parentElement.querySelector('img');
      img.loading='eager';await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=1080;canvas.height=1920;
      const w=img.naturalWidth,h=img.naturalHeight,scale=Math.max(1080/w,1920/h);
      const ctx=canvas.getContext('2d');
      ctx.drawImage(img,(1080-w*scale)/2,(1920-h*scale)/2,w*scale,h*scale);
      const png=await new Promise(resolve=>canvas.toBlob(resolve));
      if(!png)throw Error();
      saveFile('sofra-'+img.src.split('/').pop().split('.')[0]+'.png',png);
      button.textContent='Tekrar indir';
    }catch{button.textContent='Görsel yüklenemedi · Yeniden dene'}
    finally{button.disabled=false}
  };
}
const localDate=date=>new Date(+date-date.getTimezoneOffset()*60000).toISOString().slice(0,10);
function calendar(day,daily=false){
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sofra Art//Gece//TR','BEGIN:VEVENT',
    'UID:'+(daily?'sofra-night':'letter-'+day)+'@sofrart.tr','DTSTAMP:'+stamp,
    'DTSTART:'+day.replaceAll('-','')+'T220000','DURATION:PT5M',
    ...(daily?['RRULE:FREQ=DAILY','URL:https://sofrart.tr/']:[]),
    'SUMMARY:'+(daily?'Bu gecenin sofrası kuruldu.':'Kendine yazdığın mektubu aç.'),
    'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Sofra Art','END:VALARM',
    'END:VEVENT','END:VCALENDAR',''];
  saveFile('sofra.ics',new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
}
$('#remind')?.addEventListener('click',()=>{
  const date=new Date();
  if(date.getHours()>=22)date.setDate(date.getDate()+1);
  calendar(localDate(date),true);
});
if($('#letter')){
  const date=$('#letter input'),letter=$('#letter textarea');
  const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);
  date.min=localDate(tomorrow);
  $('#letter').onsubmit=e=>{
    e.preventDefault();
    saveFile('mektup-'+date.value+'.txt',new Blob([date.value+'\nSevgili ben,\n'+letter.value],{type:'text/plain;charset=utf-8'}));
  };
  $('#date-note').onclick=()=>{if(date.reportValidity())calendar(date.value)};
}
if(book){
  const log=read('visits',{}),dates=log.dates||[],year=new Date().getFullYear();
  const month=localDate(new Date()).slice(0,7);
  const pages=[
    dates.filter(d=>new Date(d*86400000).toISOString().startsWith(month)).length+' gece bu ay masadaydın.',
    'Bu yıl '+dates.filter(d=>new Date(d*86400000).getUTCFullYear()===year).length+' ayrı gecede bir mum yaktın.',
    read('quotes',[])[0]||'Defterine kopyaladığın ilk söz burada yerini alacak.',
    names[read('character',-1)]||'Gece karakterini henüz keşfetmedin.',
    (log.count||0)+' gecelik bir seri, '+(log.stamps||[]).length+' mühür.'
  ];
  const box=document.createElement('section');book.prepend(box);
  let i=0;
  const slide=add(box,'button','Gecelerime bak →',()=>{
    if(i===5){i=0;slide.className='';slide.textContent='Tekrar bak →';return}
    slide.className='memory';
    slide.dataset.phase=['dusk','candle','midnight','dawn','day'][i];
    slide.textContent=pages[i]+'  ·  '+(++i)+'/5 →';
    if(i===5)download.hidden=false;
  });
  const download=add(box,'button','Özeti indir',()=>card('Gecelerimin özeti',pages[1]+' '+pages[4]));
  download.hidden=true;
}
