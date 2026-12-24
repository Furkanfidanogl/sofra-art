import './shop.js'
import {start,skyPoint,cityInstant,eventAt,read,write,nightDay} from './night-clock.js';
let english=false
try{english=localStorage.getItem('sofra-lang')==='en'}catch{}
const roomText=(tr,en)=>english?en:tr
const posterURL=''; // Only fill when the Gumroad listing is approved.
const shopItems=[
  ['Life in Weeks','life-in-weeks','ggxult','Yaşadığın haftaları tek bir posterde gör.'],
  ['Memento Mori','memento-mori','bjtnhk','Zamanını neye ayıracağını hatırlatan bir baskı.'],
  ['Love Story','love-story','fytkay','Birlikte geçirdiğiniz günleri duvarına taşı.']
];
function recommend(parent,index,page){
  const [name,slug,code,description]=shopItems[index];
  const link=add(parent,'a');link.className='pairing';
  link.href='https://fatihfidanogl.gumroad.com/l/'+code+'?utm_source=sofra&utm_medium='+page+'&utm_campaign=gece';
  link.target='_blank';link.rel='noopener noreferrer';
  const img=add(link,'img');img.alt='';img.src='/images/night/'+slug+'.webp';img.loading='lazy';
  const copy=add(link,'span');add(copy,'strong',name+' ↗');add(copy,'small',roomText(description,[
    'See the weeks you have lived on one poster.',
    'Keep a reminder of what deserves your time.',
    'Give your days together a place on the wall.'
  ][index]));
}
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
async function card(title,text,color='#FFD45C'){
  const {downloadNightCard}=await import('/night-card.js');
  await document.fonts.ready;
  await downloadNightCard({quote:text,heading:title,color,credit:'Sofra Art · sofrart.tr'});
}
$('[data-card]')?.addEventListener('click',()=>card($('h1').textContent,$('blockquote').textContent));
const book=$('#book');
if(book){
  const log=read('visits',{count:0});
  const series=$('#series'),month=$('#month'),extras=$('#extras');
  const today=nightDay(new Date()),date=new Date(today*86400000);
  const year=date.getUTCFullYear(),m=date.getUTCMonth();
  const first=Date.UTC(year,m,1)/86400000;
  const days=new Date(Date.UTC(year,m+1,0)).getUTCDate();
  const visited=new Set(log.dates||[]);
  const count=[...visited].filter(d=>d>=first && d<first+days).length;
  add(series,'small','Mum serisi');
  add(series,'h2',log.count+' gece');
  const marks=add(series,'div');marks.className='marks';marks.setAttribute('aria-hidden','true');
  const lit=log.count?log.count%7||7:0;
  for(let i=0;i<7;i++)add(marks,'span').classList.toggle('lit',i<lit);
  add(series,'p','Bu ay '+count+' gece sofraya oturdun.');
  if(log.used===log.day && log.day!=null)add(series,'p','Fitil bu hafta seni korudu.');
  add(month,'h2',date.toLocaleDateString('tr-TR',{month:'long',year:'numeric',timeZone:'UTC'}));
  const grid=add(month,'div');grid.className='dates';
  for(const day of ['Pt','Sa','Ça','Pe','Cu','Ct','Pz'])add(grid,'small',day);
  for(let i=0;i<(new Date(first*86400000).getUTCDay()+6)%7;i++)add(grid,'span');
  for(let i=0;i<days;i++){
    const cell=add(grid,'span',String(i+1));
    if(visited.has(first+i)){
      cell.className='visited';
      add(cell,'span',' · ziyaret edildi').className='sr-date';
    }
    if(first+i===today)cell.setAttribute('aria-current','date');
  }
  add(month,'button','Ayın kartını indir ↓',()=>card('Gecelerimin özeti','Bu ay '+count+' gece sofraya oturdum.'));
  for(const stamp of log.stamps||[])add(extras,'button',stamp+' gece · Mührü indir',()=>card('Mum serisi',stamp+' gecelik mühür'));
  for(const [day,number] of Object.entries(read('tickets',{})))add(extras,'p',day+' · Bilet '+number+' / 100');
  const profile=read('character',-1);
  if(names[profile]){add(extras,'h2',names[profile]);add(extras,'p',profiles[profile])}
  let saved=[];
  try{const ids=JSON.parse(localStorage.getItem('sofra-art-demo-v1'))?.saved;if(Array.isArray(ids))saved=ids}catch{}
  for(const [key,title,empty,label,href] of [
    ['quotes','Sözler','Kopyaladığın sözler burada birikir.','Bu gecenin sözü','/#bu-gece'],
    ['songs','Şarkılar','Dinle’ye dokunduğunda şarkı burada görünür.','Şarkıyı keşfet','/#bu-gece'],
    ['art','Eserler','Kütüphanedeki ayraçla ilk eserini sakla.','Kütüphaneyi aç','/#kutuphane']
  ]){
    const section=add($('.shelf'),'section');
    const items=key==='art'?saved:read(key,[]);
    add(add(section,'h2',title),'small',String(items.length));
    if(!items.length)add(section,'p',empty);
    const list=add(section,'div');
    for(const item of items){
      if(key==='art')add(list,'a',read('art:'+item,'Eseri aç')+' ↗').href='/#eser-'+encodeURIComponent(item);
      else add(list,'p',item);
    }
    add(section,'a',label+' ↗').href=href;
  }
}
const quiz=$('#character');
if(quiz){
 if(english){
 $('h1').textContent='Night personality'
 const lines=`It is 2 am. You cannot sleep.|Open the window|Write something|Pick up a book|Make tea|What do you hear most at night?|A distant dog|My thoughts|People breathing at home|The sea|Who would you write a letter to?|My past self|My future self|Someone I could never send it to|A stranger|A friend calls at 1 am.|Pick up immediately|Ask by text|Go to their place|Make tea and listen|A star shoots across the sky.|Make a wish|Wonder which constellation it came from|Show my companion|Write a sentence|What lights your room at night?|A candle|A reading light|Just the moon|The flame under the kettle|Your first thought in the morning?|What will happen today?|Tonight’s book|Is everyone okay?|The plan for today|Which sounds like you?|I am here.|Wait, look at this.|I will tell you later.|Tomorrow will be better.`.split('|')
 for(const q of questions){q[0]=lines.shift();for(const answer of q[1])answer[0]=lines.shift()}
 names.splice(0,8,...'Candle keeper|Window seat|Letter writer|Star mapper|Tea maker|Lighthouse|Bookworm|Dawn watcher'.split('|'))
 profiles.splice(0,8,...'You keep the light on for others. Tonight let someone light your candle.|You see the details everyone else misses. Write one down tonight.|You trust paper with what you cannot say aloud. Send one letter tonight.|You see a map in the dark and know how to connect the dots.|People slow down around you. Pour yourself a cup too.|You guide others through storms. Even a lighthouse needs a keeper.|One more page, always. You know how to find yourself in other lives.|Even at the darkest hour you think of morning. Your hope is quiet and persistent.'.split('|'))
 }

  const answers=[];
  let eventStarted=false;
  function step(){
    quiz.replaceChildren();quiz.classList.remove('character-result');quiz.style.background='';
    if(answers.length===8){
      const scores=names.map(()=>0);
      for(const value of answers){scores[value]+=2;scores[(value+1)%8]++}
      const winner=answers.slice().reverse().find(v=>scores[v]===Math.max(...scores))??scores.indexOf(Math.max(...scores));
      write('character',winner);
      const color=(['#d8a657','#7fa6e0','#e08a9a','#a99be0','#e0855a','#7fc1b2','#b5c27a','#f3c2b0'][winner]);
      quiz.classList.add('character-result');quiz.style.background=color;add(quiz,'h2',names[winner]);add(quiz,'p',profiles[winner]);
      const visual=add(quiz,'div');
      const options={color,quote:profiles[winner],heading:names[winner],credit:roomText('Gece Karakterin · Sofra Art','Night personality · Sofra Art')};
      const download=add(quiz,'button',roomText('Kartını indir','Download card'),()=>card(names[winner],profiles[winner],color));
      download.className='card-action';
      const share=add(quiz,'button',roomText('Paylaş','Share'));share.disabled=true;share.className='card-action';
      import('/night-card.js').then(async api=>{
        await document.fonts.ready;
        const canvas=api.renderQuoteCardCanvas(document,options);
        canvas.setAttribute('aria-hidden','true');visual.append(canvas);
        share.disabled=false;
        share.onclick=async()=>{
          const result=await api.shareQuoteCard(options).catch(()=>null);
          if(result==='downloaded')share.textContent='Kart indirildi';
          if(!result)share.textContent='Tekrar paylaş';
        };
      }).catch(()=>visual.textContent='Kart yüklenemedi.');
      recommend(quiz,[2,1,2,0,2,1,1,0][winner],'karakter-'+(winner+1));
      add(quiz,'button',roomText('Yeniden başla','Start again'),()=>{answers.length=0;step()});
    }else{
      const [title,options]=questions[answers.length];
      const progress=add(quiz,'small',(answers.length+1)+' / 8');
      progress.style.setProperty('--answered',((answers.length+1)*100/questions.length)+'%');
      add(quiz,'h2',title);
      for(const [label,value] of options)add(quiz,'button',label,()=>{answers.push(value);step()});
      if(answers.length)add(quiz,'button',roomText('← Önceki soru','← Previous'),()=>{answers.pop();step()}).className='back';
    }
    const heading=quiz.querySelector('h2');heading.tabIndex=-1;if(eventStarted)heading.focus({preventScroll:true});eventStarted=true;
  }
  step();
}
if($('#life')){
  if(english){
   $('h1').textContent='How many nights have you lived?'
   $('#life label').firstChild.textContent='Date of birth '
   $('#life button').textContent='Count my nights'
   $('#life').previousElementSibling.textContent='Your date stays on this device.'
  }
  const input=$('#life input'),today=new Date();
  const day=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
  input.max=new Date(day).toISOString().slice(0,10);
  $('#life').onsubmit=e=>{
    e.preventDefault();
    const result=$('#result'),nights=1+(day-input.valueAsNumber)/86400000;
    result.replaceChildren();
    const line=english?'Night '+nights.toLocaleString('en-US'): 'Bu gece senin '+nights.toLocaleString('tr-TR')+'. gecen.';
    add(result,'h2',line);
    add(result,'p',english?'About '+Math.round(nights/29.53)+' lunar cycles.':'Bu süre yaklaşık '+Math.round(nights/29.53)+' ay döngüsüne denk geliyor.');
    add(result,'button',roomText('Kartımı indir','Download card'),()=>card(roomText('Hayatın kaç gece?','How many nights?'),line));
    recommend(result,0,'hayat');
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
  $('#remind-event').onclick=()=>{
    const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Sofra Art//TR','BEGIN:VEVENT',
      'UID:solstice-2026@sofrart.tr','DTSTAMP:'+stamp,'DTSTART:20261221T150000Z','DTEND:20261222T030000Z',
      'SUMMARY:Sofra Art · En Uzun Gece','URL:https://sofrart.tr/en-uzun-gece/',
      'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:İlk kapı açıldı.',
      'END:VALARM','END:VEVENT','END:VCALENDAR',''];
    saveFile('en-uzun-gece.ics',new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
  };
  let previous=-1;
  function tick(){
    const now=Date.now(),state=eventAt(now);
    const left=Math.ceil((start-now)/1000);
    $('#reminder').hidden=left<=0;
    if(left>0)$('#until').textContent='İlk kapıya '+Math.floor(left/86400)+' gün '+[Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60].map(n=>String(n).padStart(2,'0')).join(':');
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
    if(!state.active && state.doors===12 && !$('.pairing'))recommend($('main'),1,'en-uzun-gece');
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
  const log=read('visits',{}),dates=log.dates||[];
  const month=new Date(nightDay(new Date())*86400000).toISOString().slice(0,7);
  const year=Number(month.slice(0,4));
  const pages=[
    dates.filter(d=>new Date(d*86400000).toISOString().startsWith(month)).length+' gece bu ay masadaydın.',
    'Bu yıl '+dates.filter(d=>new Date(d*86400000).getUTCFullYear()===year).length+' ayrı gecede bir mum yaktın.',
    read('quotes',[])[0]||'Defterine kopyaladığın ilk söz burada yerini alacak.',
    names[read('character',-1)]||'Gece karakterini henüz keşfetmedin.',
    (log.count||0)+' gecelik bir seri, '+(log.stamps||[]).length+' mühür.'
  ];
  const box=$('#recap');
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

if($('#sky')){
  const cities=[
    ['İstanbul',41.01,28.98],['Ankara',39.93,32.86],['İzmir',38.42,27.14],['Tarsus',36.92,34.90],
    ['Mersin',36.80,34.63],['Adana',37,35.32],['Bursa',40.19,29.06],['Antalya',36.90,30.71],
    ['Eskişehir',39.77,30.52],['Gaziantep',37.07,37.38],['Konya',37.87,32.49],['Samsun',41.29,36.33],
    ['Trabzon',41,39.72],['Diyarbakır',37.91,40.23],['Van',38.49,43.38],['Erzurum',39.90,41.27],
    ['Berlin',52.52,13.40,'Europe/Berlin'],['Londra',51.51,-.13,'Europe/London'],
    ['Paris',48.86,2.35,'Europe/Paris'],['New York',40.71,-74.01,'America/New_York'],
    ['Tokyo',35.68,139.69,'Asia/Tokyo'],['Sydney',-33.87,151.21,'Australia/Sydney']
  ];
  for(const [name] of cities)add($('#city'),'option',name);
  if(english){
  $('h1').textContent='Your sky that night'
  $('.lead').textContent='Choose a date and a city to look up at the sky.'
  document.querySelectorAll('#sky label').forEach((label,i)=>label.firstChild.textContent=['Date ','Local time ','City ','Title ','Name (optional) '][i])
  document.querySelectorAll('#occasion option').forEach((option,i)=>option.textContent=['The night you were born','The night we met','The night you arrived'][i])
  $('#sky button').textContent='Show my sky'
  $('#sky + p').textContent='Your choices stay on this device.'
  $('#print-offer h2').textContent='Your night together'
 }
 const [day,time,person]=$('#sky').querySelectorAll('input');
  day.value=localDate(new Date());
  const chart=$('#chart'),msg=$('#sky-message');
  let catalog,revision=0;
  $('#sky').oninput=()=>{revision++;$('#print-offer').hidden=true;chart.hidden=true;msg.textContent=''};
  $('#sky').onsubmit=async e=>{
    e.preventDefault();
    const current=++revision;
    const [city,lat,lon,zone='Europe/Istanbul']=cities[$('#city').selectedIndex];
    const instant=cityInstant(day.value+'T'+time.value,zone);
    if(instant===undefined){msg.textContent='Bu yerel saat atlanmış. Başka bir saat seç.';return}
    msg.textContent='Yıldızlar yerleşiyor…';
    try{
      catalog??=await (await fetch('/gokyuzu/catalog.txt')).json();
      await document.fonts.load('500 60px '+getComputedStyle($('h1')).fontFamily);
      if(current!==revision)return;
      const [stars,lines]=catalog;
      const sidereal=(280.46061837+360.98564736629*((instant-Date.UTC(2000,0,1,12))/86400000)+lon)%360;
      const pos=([a,d])=>skyPoint(a,d,lat,sidereal);
      const ctx=chart.getContext('2d');
      ctx.fillStyle='#1a2244';ctx.fillRect(0,0,1080,1350);
      ctx.save();ctx.translate(540,534);
      ctx.beginPath();ctx.arc(0,0,446,0,Math.PI*2);ctx.strokeStyle='#c7d1de';ctx.stroke();
      ctx.strokeStyle='rgba(169,155,224,.3)';ctx.lineWidth=1.5;
      for(const line of lines){
        ctx.beginPath();let join=false;
        for(const pair of line){
          const point=pos(pair);
          if(!point){join=false;continue}
          ctx[join?'lineTo':'moveTo'](446*point[0],446*point[1]);join=true;
        }
        ctx.stroke();
      }
      ctx.fillStyle='#e3ecfc';
      for(const star of stars){
        const point=pos(star);if(!point)continue;
        ctx.beginPath();ctx.arc(point[0]*446,point[1]*446,Math.max(1,4.4-star[2]*.68),0,2*Math.PI);ctx.fill();
      }
      ctx.restore();ctx.textAlign='center';ctx.fillStyle='#c7d1de';ctx.font='24px sans-serif';
      for(const [letter,x,y] of [['K',540,60],['G',540,1024],['D',57,542],['B',1023,542]])ctx.fillText(letter,x,y);
      ctx.fillStyle='#ede5d4';ctx.font='500 64px '+getComputedStyle($('h1')).fontFamily;
      const name=person.value.trim();
      ctx.fillText((name?name+' · ':'')+$('#occasion').value,540,1120,990);
      ctx.font='30px sans-serif';ctx.fillText(city+'  ·  '+day.value.split('-').reverse().join('.')+'  ·  '+time.value,540,1190);
      ctx.fillStyle='#a99be0';ctx.font='24px sans-serif';ctx.fillText('SOFRA ART   /   ÖNİZLEME',540,1286);
      const offer=$('#print-offer');
      offer.hidden=false;if(!posterURL&&!offer.querySelector('.pairing'))recommend(offer,2,'gokyuzu');
      if(posterURL && offer.querySelector('button')){
        offer.querySelector('button').remove();
        add(offer,'a','Posteri incele ↗').href=posterURL;
      }
      chart.hidden=false;msg.textContent='';chart.scrollIntoView({block:'nearest'});
    }catch{if(current===revision)msg.textContent='Harita yüklenemedi. Yeniden dene.'}
  };
}

// The clocks describe local time, never a visitor's location or inferred activity.
if($('#life')){
  if(english){
   $('h1').textContent='How many nights have you lived?'
   $('#life label').firstChild.textContent='Date of birth '
   $('#life button').textContent='Count my nights'
   $('#life').previousElementSibling.textContent='Your date stays on this device.'
  }
  const main=$('main');
  add(main,'h2','Hangi şehirde gece?');
  add(main,'p','Saatler şehirlerin yerel saatini gösterir. Bu liste ziyaretçi verisi kullanmaz.');
  const clocks=add(main,'div');clocks.className='clocks';
  const rows=[['İstanbul','Europe/Istanbul'],['Londra','Europe/London'],['New York','America/New_York'],['Tokyo','Asia/Tokyo'],['Sydney','Australia/Sydney'],['Buenos Aires','America/Argentina/Buenos_Aires']].map(([city,timeZone])=>[add(clocks,'p'),city,new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone,hourCycle:'h23'})]);
  function updateClocks(){
    for(const [el,city,format] of rows){
      const time=format.format(new Date()),hour=Number(time.slice(0,2));
      el.textContent=city+' · '+time;
      el.dataset.phase=hour<6?'midnight':hour<18?'day':'dusk';
    }
  }
  updateClocks();setInterval(updateClocks,30000);
  add(main,'h2','Bir mumun ömrü');
  const label=add(main,'label','Dört saatlik bir mumun kaçıncı dakikasındasın? ');
  const slider=add(label,'input');slider.type='range';slider.min=0;slider.max=240;slider.value=60;
  const output=add(main,'output');
  slider.oninput=()=>{
    const minutes=Number(slider.value);
    output.textContent=minutes+' dakika geçti. Kalan mum yaklaşık %'+Math.round(100-minutes/2.4)+'. Dünya kendi çevresinde yaklaşık '+(minutes/4).toLocaleString('tr-TR')+'° döndü.';
  };
  slider.oninput();
}
const night=$('[data-night]');
if(night){
  const n=Number(night.dataset.night);
  recommend(night,[1,0,2,1,0,2,0,1,1,2,0,1,2,0,2,1][n-1],'gece-'+night.dataset.night);
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey||event.target.isContentEditable||event.target.closest('input,textarea,select,dialog'))return;
    const rel=event.key==='ArrowLeft'?'prev':event.key==='ArrowRight'?'next':null;
    if(rel)document.querySelector('.neighbors a[rel="'+rel+'"]')?.click();
  });
}
