import {escapeHTML as esc} from './demo-store.js';
import {icon} from './icons.js';

export const shop = 'https://fatihfidanogl.gumroad.com';
export const products = [
  {id:'life-in-weeks',name:'Life in Weeks',price:10,url:`${shop}/l/ggxult`,description:'Her hafta bir kare, bütün bir ömür tek bakışta.'},
  {id:'memento-mori',name:'Memento Mori',price:8,url:`${shop}/l/bjtnhk`,description:'Duvarında her sabah küçük bir hatırlatma.'},
  {id:'love-story',name:'Love Story',price:10,url:`${shop}/l/fytkay`,description:'Birlikte geçen günleriniz duvarınızda yer bulsun.'},
];

const moodPairings = {
  calm: {name:'Sessiz Liman',nameEn:'Quiet Harbour',song:'saman',track:'3rqi6oiU9eOcEKuLlM1Rz8',quote:'Bulanık suyu durulması için bırakabilir misin?',quoteEn:'Can you leave muddy water to settle?',source:'Laozi · Tao Te Ching, 15'},
  dream: {name:'Ay Işığı',nameEn:'Moonlight',song:'Gymnopédie No. 1',track:'4nd6FMCfNFWkbi2dnsf5I3',quote:'Her şey büyür ve sonra kendi köküne döner.',quoteEn:'All things grow and return to their roots.',source:'Laozi · Tao Te Ching, 16'},
  smile: {name:'Küçük Tebessüm',nameEn:'Little Smile',song:'We Move Lightly',track:'2GwajrNsZaDvlWiN7uQlr0',quote:'Pişerken çatlayan ekmeğin düzensizliği, görünüşünü güzelleştirir.',quoteEn:'The cracks that form as bread bakes lend it beauty.',source:'Marcus Aurelius · Kendime Düşünceler, III.2'},
  thought: {name:'Derin Bakış',nameEn:'A Closer Look',song:'Spiegel im Spiegel',track:'2gimTiA0Mw7KNo1FiAFHBL',quote:'Zihnin, düşüncelerinin rengini alır.',quoteEn:'The mind takes on the colour of its thoughts.',source:'Marcus Aurelius · Kendime Düşünceler, V.16'},
};

export function nightPairing(mood,lang) {
  const value=moodPairings[mood];
  return {...value,name:lang==='en'?value.nameEn:value.name,quote:lang==='en'?value.quoteEn:value.quote,url:`https://open.spotify.com/track/${value.track}`};
}

export function pinterestPin(image,description,canonical='https://sofrart.tr/') {
  if(typeof image!=='string' || !image)return '';
  let media;
  try{media=new URL(image,canonical);}catch{return '';}
  if(media.protocol!=='https:')return '';
  return `https://pinterest.com/pin/create/button/?${new URLSearchParams({url:canonical,media:media.href,description})}`;
}

export function productCards(lang) {
  const english=lang==='en';
  return products.map(product=>`<article class="shop-card" data-product="${product.id}">
    <a href="${product.url}" target="_blank" rel="noopener noreferrer"><img src="/images/night/${product.id}.webp" alt="${esc(product.name)} ${english?'poster preview':'poster önizlemesi'}" width="640" height="480" decoding="async" loading="lazy"></a>
    <div><h3>${esc(product.name)}</h3><p>${english?['A lifetime in a single glance.','A little reminder each morning.','Give your days together a place on your wall.'][products.indexOf(product)]:esc(product.description)}</p>
    <a class="btn btn-ghost" href="${product.url}" target="_blank" rel="noopener noreferrer">${english?'Explore':'İncele'} · $${product.price} ${icon('arrow')}</a>
    <small>${english?'Instant download':'Anında indirme'}</small></div>
  </article>`).join('');
}

export function nightForm(lang,tableKey,enabled) {
  const english=lang==='en';
  if(!enabled)return '';
  return `<form class="comment-form night-note-form" data-form="night-note" data-table-key="${esc(tableKey)}">
    <label><span>${english?'Your note':'Notun'}</span><textarea class="input" name="text" maxlength="160" rows="3" aria-describedby="night-count" placeholder="${english?'One sentence on your mind tonight…':'Bu gece aklından geçen tek cümle…'}" required></textarea></label>
    <fieldset class="tones"><legend>${english?'A colour for your note':'Notunun rengi'}</legend>${['calm','dream','smile','thought','longing','courage'].map((tone,i)=>`<label data-tone="${tone}"><input type="radio" name="tone" value="${tone}">${(english?['Calm','Dream','Joy','Thought','Longing','Courage']:['Huzur','Hayal','Neşe','Düşünce','Özlem','Cesaret'])[i]}</label>`).join('')}</fieldset>
    <div hidden><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
    <div class="form-bottom"><span id="night-count">0 / 160</span><button class="btn btn-primary" type="submit">${english?'Leave at the table':'Masaya bırak'}</button></div>
    <p class="night-form-status" role="status"></p>
  </form>`;
}

export function nightGreeting(date,lang) {
  const hour=date.getHours(),english=lang==='en';
  if(hour>=22 || hour<4)return english?'Good night, night owl.':'İyi geceler, gece kuşu.';
  if(hour<7)return english?'The quietest hour of the morning.':'Sabahın en sessiz saati.';
  if(hour<17)return english?'You can pause a minute in daylight, too.':'Gündüz de bir dakika durabilirsin.';
  return english?'Evening falls, the table is ready.':'Akşam iniyor, masa hazır.';
}

export function nightNumber(day) {
  const start=Date.UTC(2026,11,2);
  const elapsed=Math.floor((Date.parse(`${day}T00:00:00Z`)-start)/86400000);
  return String(Math.max(1,elapsed+1 || 1)).padStart(3,'0');
}
