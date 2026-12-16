import {escapeHTML as esc} from './demo-store.js';
import {icon} from './icons.js';

export const shop = 'https://fatihfidanogl.gumroad.com';
export const products = [
  {id:'life-in-weeks',name:'Life in Weeks',price:10,url:`${shop}/l/ggxult`,description:'Hayatını haftalarla gösteren, kişiye özel basılabilir poster.'},
  {id:'memento-mori',name:'Memento Mori',price:8,url:`${shop}/l/bjtnhk`,description:'Her sabah küçük bir hatırlatma: zaman değerli.'},
  {id:'love-story',name:'Love Story',price:10,url:`${shop}/l/fytkay`,description:'İkinizin hikâyesi tek sayfada. Yıldönümü için basılabilir hediye.'},
];

export function productCards(lang) {
  const english=lang==='en';
  return products.map(product=>`<article class="shop-card">
    <a href="${product.url}" target="_blank" rel="noopener noreferrer"><img src="/images/night/${product.id}.webp" alt="${esc(product.name)} ${english?'poster preview':'poster önizlemesi'}" width="640" height="480" decoding="async" loading="lazy"></a>
    <div><h3>${esc(product.name)}</h3>${english?'':`<p>${esc(product.description)}</p>`}
    <a class="btn btn-ghost" href="${product.url}" target="_blank" rel="noopener noreferrer">${english?'Explore':'İncele'} · $${product.price} ${icon('arrow')}</a>
    <small>${english?'Instant download':'Anında indirme'}</small></div>
  </article>`).join('');
}

export function nightForm(lang,tableKey,enabled) {
  const english=lang==='en';
  if(!enabled)return '';
  return `<form class="comment-form night-note-form" data-form="night-note" data-table-key="${esc(tableKey)}">
    <label><span>${english?'Your note':'Notun'}</span><textarea class="input" name="text" maxlength="160" rows="3" aria-describedby="night-count" placeholder="${english?'One sentence on your mind tonight…':'Bu gece aklından geçen tek cümle…'}" required></textarea></label>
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
