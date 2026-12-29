import './style.css';
import './night-home.css';
import {icon,brand} from './icons.js';
import {pageTemplate,dailyCards} from './page-template.js';
import {imageSource,imageAttributes,HERO_SIZES,GALLERY_SIZES} from './responsive-image.js';
import {createDialogFocus} from './dialog-focus.js';
import {createFeedback,SOFRA_SHH} from './feedback.js';
import {framedImage,createImageLoading} from './image-loading.js';
let adminHTML,cupList;
import { spotifyTrackUrl, readSpotifyPreference, saveSpotifyPreference } from './spotify-track.js';
import { artworks, daily, moods, readings, quizQuestions, quizResults } from './content.js';
import { escapeHTML as esc, readDemo, saveDemo, checkComment } from './demo-store.js';
import { authConfigured, warmAuth, googleSignIn, signOutCurrent, observeSession, reauthenticateForDeletion, deleteCurrentAccount } from './firebase.js';
import { exportMyComments, removeMyComments, eraseAccountWorkflow } from './privacy-client.js';
import { guestSession, authErrorMessage, isAuthorizedGoogleAdmin } from './auth-session.js';
import { accountPresentation, commentNickname, accountGreeting, accountIdentityNote, accountButtonsHTML } from './account-presentation.js';
import { backendEnabled, publishedTable, getPublicContent, getAdminDashboard, submitComment, nightTable, manageContent, uploadArtwork, getArtworkUrl, generateEditorial, manageMyData, backendErrorMessage } from './backend.js';
import { validateEditorialContext, applyEditorialDraft, createEditorialController } from './editorial-client.js';
import { readLang, saveLang, t, localizeArtwork, localizeDaily, EN_QUIZ_QUESTIONS, EN_QUIZ_RESULTS } from './i18n.js';
import { shareQuoteCard, downloadNightCard } from './quote-card.js';
import {nightGreeting,nightNumber,nightPairing,pinterestPin,products} from './night-design.js';

const defaultQuestion = 'Bugün sana iyi gelen küçücük şey neydi?';
let browserStorage;try{browserStorage=window.localStorage;}catch{}
let lang=readLang(browserStorage);
document.documentElement.lang=lang;
let spotifyAllowed=readSpotifyPreference(browserStorage);
const demo = readDemo(browserStorage || {getItem:()=>null});
import metUrl from './met.json?url';
import sunlitUrl from './sunlit.json?url';
let catalog=[...artworks],museum=[],museumRequest;
async function fetchCollection(url){
  const response=await fetch(url);
  if(!response.ok)throw new Error('Collection unavailable');
  return response.json();
}
async function loadMuseum(){
  if(museum.length)return;
  museumRequest??=Promise.all([sunlitUrl,metUrl].map(fetchCollection))
    .then(parts=>parts.flat())
    .catch(error=>{museumRequest=null;throw error;});
  const data=await museumRequest;
  await afterScroll();
  if(museum.length)return;
  museum=data;
  renderGallery();
}
let catalogCursor=null;
let tableKey='legacy';
let publicRequest=0;
let midnightTimer;
let viewRevision=0;
let adminDate=null;
let artworkId=null;
let artworkEditor=null;
let selectedAsset=null;
let commentStatus='pending';
let currentMood = 'all';
let savedOnly = false;
let currentArtId = null;
let currentCommentId = null;
let quizAnswers = [];
let lastSubmitted = 0;
let user = null;
let session = guestSession();
let authBusy = false;
let googleBusy = false;
const DELETE_ACCOUNT_LABEL = 'Google ile doğrula ve hesabımı sil';
let dataBusy = false;
let currentAdminTab = 'daily';
let playing = false;
let playerMinimized = true;
let libraryExpanded = false;
let nightSubmission = null;
let nightStatus = '';
let pendingNightDraft = '';
let visitorId;
let reactionIds = new Set();
let visits = [];
const ambience = new Audio('/audio/evening.m4a');
ambience.preload='none';ambience.loop=true;ambience.volume=.2;
let remoteDaily=null;
let adminSnapshot=null;
let adminEditor=null;
let uploadBusy=false;
let pendingUpload=null;
let lastDeletedAsset=null;
let dashboardRequest=0;
const remoteComments=new Map();
let weeklyNote=null;
let remotePending=[];
let aiBusy=null;
let aiBusyContext=null;
let aiDraft=null;
let aiTicket=0;
const audio = document.querySelector('#sofra-audio');
audio.volume = .5;

const todayDate = () => new Intl.DateTimeFormat(lang==='en'?'en-US':'tr-TR', { timeZone:'Europe/Istanbul', day:'numeric', month:'long', year:'numeric' }).format(new Date());
const dayKey = () => new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let displayedDay = dayKey();
try {
  pendingNightDraft=sessionStorage.getItem('sofra-night-draft') || '';
  sessionStorage.removeItem('sofra-night-draft');
  visitorId=browserStorage?.getItem('sofra-night-visitor');
  reactionIds=new Set(JSON.parse(browserStorage?.getItem('sofra-night-reactions') || '[]'));
  visits=JSON.parse(browserStorage?.getItem('sofra-night-visits') || '[]');
  if(!Array.isArray(visits))visits=[];
  browserStorage?.setItem('sofra-night-visits',JSON.stringify([...new Set([...visits,displayedDay])].slice(-7)));
}catch{}
if(!/^[0-9a-f-]{36}$/.test(visitorId || '')){
  visitorId=crypto.randomUUID();
  try{browserStorage?.setItem('sofra-night-visitor',visitorId);}catch{}
}
function getDaily() {
  const value={ ...daily, ...(backendEnabled()?remoteDaily:Object.fromEntries(Object.entries(demo.daily).filter(([,v]) => typeof v === 'string' && v.trim()))) };
  if(value.spotifyUrl){const track=spotifyTrackUrl(value.spotifyUrl);if(track)value.spotifyUrl=track;else delete value.spotifyUrl;}
  return value;
}
function getArt(id) { return catalog.find(a => a.id === id) || museum.find(a=>a.id===id) || catalog[0] || {id:'',title:'Bugünün seçkisi hazırlanıyor',image:'/images/moon-terrace.webp',alt:'Sofra için özgün ay terası',credit:'Sofra Art',question:defaultQuestion}; }
function persist() { if (!saveDemo(browserStorage, demo)) toast(ui('Tarayıcı kaydı kullanılamıyor; değişiklikler bu oturumda kalacak.','Browser storage is unavailable. Changes will last only for this session.')); }
function commentList(id) { return backendEnabled()?(remoteComments.get(id)||[]):demo.comments.filter(c => c.artId === id && c.status === 'approved'); }
function rememberReadingPosition(){
  if(window.scrollY<=0)return;
  const marker=[...document.querySelectorAll('#anasayfa > section[id], .site-footer')]
    .reverse().find(el=>el.getBoundingClientRect().top<=Math.min(160,innerHeight/3));
  if(!marker)return;
  const top=marker.getBoundingClientRect().top;
  return ()=>{
    let target=marker;
    if(!marker.isConnected){
      target=marker.id ? document.getElementById(marker.id) : document.querySelector('.site-footer');
      if(!target)return;
      // A language or date change rebuilds the page, including the deferred gallery.
      for(const section of document.querySelectorAll('#anasayfa > section[id]')){
        if(section.id==='kutuphane' && !document.querySelector('#gallery').firstElementChild)renderGallery();
        section.classList.add('layout-ready');
        if(section===target)break;
      }
    }
    const offset=target.getBoundingClientRect().top-top;
    if(Math.abs(offset)>=0.5)window.scrollBy({top:offset,behavior:'instant'});
  };
}
async function refreshPublic(id,updateDaily=false,read=getPublicContent) {
  if(!backendEnabled())return;
  const ticket=updateDaily?++publicRequest:null;
  const value=await read(id);
  if(updateDaily)await afterScroll();
  if(updateDaily && ticket!==publicRequest)return;
  if(!updateDaily && id==='table' && (value.tableKey || 'legacy')!==tableKey)return;
  // Capture only after the request and scroll have settled. Older Safari leaves
  // the viewport behind when the board above a reader fills with late notes.
  const restore=updateDaily && !CSS.supports('overflow-anchor','auto') ? rememberReadingPosition() : null;
  if(id==='table')weeklyNote=value.weeklyNote||null;
  remoteComments.set(id,value.comments);
  remotePending=remotePending.filter(c=>c.artId!==id || !value.comments.some(approved=>approved.id===c.id));
  if(updateDaily){
    const dayChanged=tableKey!==(value.tableKey || 'legacy');
    const dateChanged=displayedDay!==(value.serverDate || dayKey());
    const catalogChanged=JSON.stringify(catalog)!==JSON.stringify(value.artworks || artworks);
    const dailyChanged=dayChanged || JSON.stringify(remoteDaily)!==JSON.stringify(value.daily);
    tableKey=value.tableKey || 'legacy';remoteDaily=value.daily;catalog=value.artworks || [...artworks];catalogCursor=value.catalogCursor;
    if(dayChanged){remotePending=remotePending.filter(c=>c.artId!=='table');remoteComments.set('table',id==='table'?value.comments:[]);}
    displayedDay=value.serverDate || dayKey();
    if(dateChanged){render(true);renderPlayer();}
    else {
      if(dailyChanged || catalogChanged){
        const d=getDaily(),cards=document.createElement('template');
        cards.innerHTML=dailyCards(d,getArt(d.artwork),lang);
        for(const card of [...cards.content.children]){
          const old=document.querySelector('.daily-strip .'+card.classList[1]);
          const breakfast=old?.querySelector('[data-breakfast]');
          if(breakfast)card.append(breakfast);
          old?.replaceWith(card);
        }
        document.querySelector('.night-question h3').textContent=localizeDaily(d,lang).question || defaultQuestion;
        const form=document.querySelector('[data-form="night-note"]');
        if(form)form.dataset.tableKey=tableKey;
        document.dispatchEvent(new Event('daily-updated'));
        renderPlayer();
      }
      if(catalogChanged)renderGallery();
      if(id==='table')renderTable();
    }
    clearTimeout(midnightTimer);
    if(value.serverTime){const next=Date.parse(value.serverDate+'T00:00:00+03:00')+86400000;midnightTimer=setTimeout(()=>refreshPublic('table',true,publishedTable).catch(()=>{}),Math.max(1000,next-value.serverTime+100));}
  } else if(id==='table')renderTable();
  restore?.();
  if(currentCommentId===id && document.querySelector('#detail-dialog[open]') && (id!=='table' || document.querySelector('[data-form="comment"]')?.dataset.tableKey===(value.tableKey || 'legacy'))) {
    const list=document.querySelector('#detail-dialog .approved-comments');
    if(list)list.innerHTML=commentList(id).map(previewComment).join('')||(id==='table'?tableStarterHTML(3):emptyArtworkComments());
  }
}
const feedback=createFeedback({document,viewport:window.visualViewport,window});
const imageLoading=createImageLoading(document);
function toast(message,type='normal'){feedback.show(message,type);}

const menuOpen=()=>document.body.classList.contains('mobile-nav-open');
function setMobileMenu(open){
  const button=document.querySelector('.mobile-menu');
  document.body.classList.toggle('mobile-nav-open',open);
  button.setAttribute('aria-expanded',String(open));
  button.setAttribute('aria-label',open?(lang==='tr'?'Menüyü kapat':'Close menu'):t(lang).menuOpenAria);
  if(open)document.querySelector('#primary-nav a').focus({preventScroll:true});
}
window.matchMedia('(max-width:1060px)').addEventListener('change',()=>{
  if(menuOpen())setMobileMenu(false);
});
document.addEventListener('keydown',event=>{
  if(!menuOpen())return;
  const toggle=document.querySelector('.mobile-menu');
  if(event.key==='Escape'){
    event.preventDefault();
    setMobileMenu(false);
    toggle.focus({preventScroll:true});
  }else if(event.key==='Tab'){
    const links=[toggle,...document.querySelectorAll('#primary-nav :is(a,button)')].filter(el=>el.getClientRects().length);
    const i=links.indexOf(document.activeElement);
    event.preventDefault();
    links[(i+(event.shiftKey?-1:1)+links.length)%links.length].focus();
  }
});

const originalTitle=document.title;
const siteTitle=()=>lang==='en'?'Sofra Art — Daily art, music and short reads':originalTitle;
function render(keepHero=false) {
  document.title=siteTitle();
  const skip=document.querySelector('.skip-link');
  if(skip)skip.textContent=lang==='en'?'Skip to content':'İçeriğe geç';
  for(const [id,tr,en] of [['detail','İçerik ayrıntıları','Content details'],['account','Sofraya katıl','Join Sofra'],['admin','Yönetim masası','Administration']]){
    document.querySelector('#'+id+'-dialog')?.setAttribute('aria-label',lang==='en'?en:tr);
  }
  const d = getDaily();
  const art = getArt(d.artwork);
  const account = accountPresentation(session,lang);
  const clock=new Date(), hour=clock.getHours();
  const oldTone=document.querySelector('.tones input:checked')?.value;
  const oldDraft=document.querySelector('[data-form="night-note"] textarea');
  if(oldDraft)pendingNightDraft=oldDraft.value;
  document.documentElement.lang = lang;
  const returning=visits.length>=7?(lang==='en'?'Seven nights. A small ritual now.':'Yedi gecedir buradasın. Bu küçük bir ritüel artık.'):visits.length?(lang==='en'?'Welcome back. Your place is still here.':'Tekrar hoş geldin. Masadaki yerin duruyor.'):'';
  const app=document.querySelector('#app');
  const html=pageTemplate({d,art,account,dateLabel:todayDate(),night:nightNumber(displayedDay),greeting:nightGreeting(clock,lang),returning,late:hour>=2&&hour<4,renewed:hour===0&&clock.getMinutes()<5,tableKey,playing,savedOnly,savedCount:demo.saved.length,currentMood,backend:backendEnabled(),lang,defaultQuestion});
  const reopenMenu=keepHero && menuOpen();
  if(menuOpen())setMobileMenu(false);
  const hero=keepHero?app.querySelector('.hero'):null;
  if(hero){
    // Daily content can update while the first screen stays mounted.
    const next=document.createElement('template');
    next.innerHTML=html;
    const nextHero=next.content.querySelector('.hero');
    const date=hero.querySelector('.hero-date'),nextDate=nextHero.querySelector('.hero-date');
    if(date.textContent!==nextDate.textContent)date.textContent=nextDate.textContent;
    const greeting=hero.querySelector('.hero-greeting'),nextGreeting=nextHero.querySelector('.hero-greeting');
    if(greeting && nextGreeting && greeting.textContent!==nextGreeting.textContent)greeting.textContent=nextGreeting.textContent;
    if(!greeting && nextGreeting)hero.querySelector('h1').before(nextGreeting);
    const notes=[...hero.querySelectorAll('.hero-quiet-note')],nextNotes=[...nextHero.querySelectorAll('.hero-quiet-note')];
    if(notes.map(node=>node.textContent).join()!==nextNotes.map(node=>node.textContent).join()){
      notes.forEach(node=>node.remove());
      hero.querySelector('.hero-buttons').before(...nextNotes);
    }
    app.querySelector('.site-header').replaceWith(next.content.querySelector('.site-header'));
    app.querySelector('.site-footer').replaceWith(next.content.querySelector('.site-footer'));
    const main=hero.parentElement;
    main.querySelectorAll(':scope > :not(.hero)').forEach(section=>section.remove());
    main.append(...next.content.querySelectorAll('main > :not(.hero)'));
  }else {
    // A language change can replace the entire shell before the full styles have loaded.
    const sectionStyles=app.querySelector('style[data-sections-css]');
    if(sectionStyles)document.head.append(sectionStyles);
    const light=document.documentElement.dataset.light;
    app.innerHTML=light==='dusk'||light==='midnight'
      ? html.replaceAll('/images/night/hero.', '/images/night/hero-'+light+'.')
          .replaceAll('/images/night/hero-mobile.', '/images/night/hero-'+light+'-mobile.')
          .replace('<picture>',`<picture data-image-theme="${light}">`)
      : html;
  }
  // A translated shell can render before the clock module attaches its listener.
  app.querySelector('[data-midnight]').hidden=hour>=4;
  if(reopenMenu)setMobileMenu(true);
  const input=document.querySelector('[data-form="night-note"] textarea');
  if(oldTone)for(const radio of document.querySelectorAll('.tones input'))radio.checked=radio.value===oldTone;
  if(input){input.value=pendingNightDraft;document.querySelector('#night-count').textContent=`${input.value.length} / 160`;document.querySelector('.night-form-status').textContent=nightStatus;}
  syncAmbience();
  renderTable();prepareGallery();imageLoading.refresh();
  document.dispatchEvent(new Event('sofra-render'));
}

function tableStarterHTML() {
  if(backendEnabled()&&!remoteComments.has('table'))return '<p role="status">'+ui('Notlar yükleniyor…','Loading notes…')+'</p>';
  return '<p>'+(lang==='en'?'No reviewed notes yet.':'Henüz onaylanmış not yok.')+'</p>';
}
function renderTable() {
  const preview=document.querySelector('#table-preview');
  if(backendEnabled() && !remoteComments.has('table')){
    preview.setAttribute('aria-busy','true');
    preview.textContent=lang==='en'?'Loading notes…':'Notlar yükleniyor…';
    return;
  }
  preview.removeAttribute('aria-busy');
  const approved = commentList('table');
  preview.innerHTML = approved.length
    ? approved.slice(-6).reverse().map(c=>{
      const time=new Intl.DateTimeFormat('tr-TR',{timeZone:'Europe/Istanbul',hour:'2-digit',minute:'2-digit'}).format(c.createdAt);
      const pressed=reactionIds.has(c.id);
      return `<article class="night-note" data-tone="${esc(c.tone)}"><p>${esc(c.text)}</p><small>${lang==='en'?'a night owl':'bir gece kuşu'} · ${time}</small>
        <button class="reaction" data-action="night-react" data-id="${esc(c.id)}" aria-pressed="${pressed}" ${pressed?'disabled':''}>♥ ${lang==='en'?'Heart':'Kalp'} <span>${c.reactions || 0}</span></button></article>`;
    }).join('')
    : tableStarterHTML();
  const start=new Date();
  start.setHours(0,0,0,0);
  start.setDate(start.getDate()-(start.getDay()+6)%7);
  const best=backendEnabled()?weeklyNote:approved.filter(n=>n.createdAt>=start.getTime()-7*86400000&&n.createdAt<start).sort((a,b)=>b.reactions-a.reactions)[0];
  if(best?.reactions)document.querySelector('#table-preview').insertAdjacentHTML('afterbegin',`<article class="night-note winner"><strong>${lang==='en'?'Note of the week':'Haftanın notu'}</strong><p>${esc(best.text)}</p></article>`);
}
function previewComment(c, i=0) { return `<div class="comment-preview"><span class="avatar ${i%2?'amber':''}" aria-hidden="true">${esc(c.name[0])}</span><div><span class="comment-name">${esc(c.name)}</span><p>${esc(c.text)}</p></div></div>`; }
// Keep titles and actions available, but fetch paintings and covers only on approach.
const nearbyImages = new IntersectionObserver(entries => {
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting)continue;
    nearbyImages.unobserve(target);
    const pending=target.querySelector('template');
    if(!pending || !target.isConnected)continue;
    pending.replaceWith(pending.content);
    imageLoading.refresh(target);
  }
},{rootMargin:'950px 0px'});
document.addEventListener('lightchange',()=>{if(document.querySelector('#gallery'))renderGallery()});
// Keep deep links synchronous. On a narrow first screen the six cards are
// several screens away. A filter, feed update or re-render can get here first.
function prepareGallery() {
  const grid=document.querySelector('#gallery');
  if(location.hash || !matchMedia('(max-width:479px)').matches || !window.requestIdleCallback){
    renderGallery();
    return;
  }
  requestIdleCallback(()=>{
    if(grid.isConnected && !grid.firstElementChild)renderGallery();
  },{timeout:350});
}
function renderGallery() {
  const tx=t(lang);
  const matching = catalog.concat(museum).filter(a => (currentMood==='all' || a.mood===currentMood || ({longing:['museum-temeraire','museum-moonrise','museum-sisters'],courage:['wanderer','museum-wave','museum-lark']})[currentMood]?.includes(a.id)) && (!savedOnly || demo.saved.includes(a.id)));
  if(document.documentElement.dataset.light==='day')matching.sort((a,b)=>Number(!!b.bright)-Number(!!a.bright));
  const list = (libraryExpanded || savedOnly?matching:matching.slice(0,6)).map(a=>localizeArtwork(a,lang));
  const moreLocal=document.querySelector('[data-action="library-more"]');
  if(moreLocal)moreLocal.hidden=libraryExpanded || matching.length<=6 || savedOnly;
  nearbyImages.disconnect();
  document.querySelector('#gallery').innerHTML = list.length ? list.map(a => {
    const artUrl=`https://sofrart.tr/#eser-${encodeURIComponent(a.id)}`;
    const pin=pinterestPin(a.image,a.title,artUrl);
    return `<article class="art-card" data-tone="${esc(a.mood)}"><button class="art-image-button" data-action="art" data-id="${a.id}" aria-label="${esc(a.title)} — ${lang==='en'?'inspect':'incele'}"><template>${framedImage(a.image.startsWith('/images/met/')?a.image.replace('/met/','/thumb/'):a.image,a.alt,{sizes:GALLERY_SIZES,loading:'lazy',compact:true})}</template><span class="art-open">${icon('arrow')}</span></button><div class="art-meta"><div><span class="eyebrow">${esc(a.tag)}</span><h3><button data-action="art" data-id="${a.id}" style="padding:0;text-align:left">${esc(a.title)}</button></h3><p class="art-credit">${esc(a.credit.split(' · ').slice(0,2).join(' · '))}</p>${a.description?`<p class="art-note">${esc(a.description)}</p>`:''}</div><button class="icon-button save-art ${demo.saved.includes(a.id)?'saved':''}" data-action="save" data-id="${a.id}" aria-label="${esc(a.title)} — ${demo.saved.includes(a.id)?(lang==='en'?'remove bookmark':'kaydı kaldır'):(lang==='en'?'bookmark':'kaydet')}" aria-pressed="${demo.saved.includes(a.id)}">${icon('bookmark')}</button></div>${pin?`<a class="art-pin" href="${esc(pin)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(a.title)} · ${lang==='en'?'Save to Pinterest':'Panoya kaydet'}">${lang==='en'?'Save to Pinterest':'Panoya kaydet'}${icon('arrow')}</a>`:''}</article>`;
  }).join('') : `<div class="empty-state">${savedOnly?esc(tx.savedEmpty):esc(tx.roomEmpty)}</div>`;
  for(const frame of document.querySelectorAll('#gallery .art-image-button, .quiz-night-image, .reading-cover')){
    if(frame.querySelector('template'))nearbyImages.observe(frame);
  }
  document.querySelectorAll('.room-button').forEach(b=>{b.classList.toggle('selected',b.dataset.id===currentMood);b.setAttribute('aria-pressed',b.dataset.id===currentMood);});
  document.querySelector('.saved-filter')?.classList.toggle('active',savedOnly);
  document.querySelector('#saved-count').textContent = demo.saved.length;
  let more=document.querySelector('[data-action="gallery-more"]');if(more)more.remove();
  if(catalogCursor){more=document.createElement('button');more.className='btn gallery-load-more';more.dataset.action='gallery-more';more.textContent=tx.loadMoreArt;document.querySelector('#gallery').after(more);}
}

const dialogFocus=createDialogFocus(document);
function closeButton(view='') { return `<span class="dialog-caption" aria-hidden="true"></span><button class="icon-button dialog-close" data-action="close" aria-label="${view==='asset-preview'?'Önizlemeyi kapat':(lang==='en'?'Close dialog':'Pencereyi kapat')}">${icon('close')}</button>`; }
function labelDialog(dialog){
  const title=dialog.querySelector?.('h2');
  if(!title)return;
  title.id=`${dialog.id}-title`;
  dialog.setAttribute('aria-labelledby',title.id);
  const caption=dialog.querySelector('.dialog-caption');
  if(caption)caption.textContent=dialog.querySelector('.quiz-result')
    ? (lang==='en'?'Your result':'Test sonucun')
    : (dialog.querySelector('.quiz-modal-body>.eyebrow')?.textContent || title.textContent);
}
function closeDialog(dialog) {
  if(dialog?.id==='admin-dialog' && dialog.dataset.view==='asset-preview' && isAdmin()) {
    showAdmin('uploads',false);return;
  }
  if(dialog?.id==='admin-dialog') {
    rememberEditor();
    aiDraft=null;
  }
  viewRevision++;dashboardRequest++;dialog?.close();dialogFocus.restore(dialog);
}
function openDialog(id, html, view='') {
  viewRevision++;
  const dialog = document.querySelector(id);
  dialogFocus.remember(dialog,document.activeElement,document.querySelector('dialog[open]'));
  const feedback = document.querySelector('#toast');
  if (feedback && feedback.parentElement!==document.body) document.body.append(feedback);
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  dialog.dataset.view=view; dialog.innerHTML = closeButton(view) + html;
  if(dialog.querySelector('.dialog-art-image')){
    const slow=document.createElement('button');
    slow.dataset.slow='';slow.textContent=lang==='en'?'Look slowly ↗':'Yavaş bakış ↗';
    dialog.querySelector('.dialog-body')?.prepend(slow);
  }
  labelDialog(dialog);
  dialog.showModal(); dialog.scrollTop=0; document.body.classList.add('dialog-open');
  imageLoading.refresh(dialog);
}
function renderDialog(id, html, view='', preserveNavigation=false) {
  const dialog = document.querySelector(id);
  if (dialog?.hasAttribute('open')) {
    const feedback=document.querySelector('#toast');
    if(feedback && dialog.contains?.(feedback))document.body.append(feedback);
    const active=document.activeElement;
    const focusState=dialog.contains?.(active)?{name:active.name,action:active.dataset?.action,target:active.dataset?.target,id:active.dataset?.id,start:active.selectionStart,end:active.selectionEnd}:null;
    if (!preserveNavigation) viewRevision++;
    dialog.dataset.view = view;
    dialog.innerHTML = closeButton(view) + html;
    labelDialog(dialog);
    imageLoading.refresh(dialog);
    if(focusState){
      const next=[...dialog.querySelectorAll('input,textarea,select,button,a')].find(el=>focusState.name?el.name===focusState.name:focusState.action && el.dataset.action===focusState.action && el.dataset.target===focusState.target && el.dataset.id===focusState.id);
      if(next){next.focus({preventScroll:true});if(typeof focusState.start==='number' && typeof next.setSelectionRange==='function' && ['text','search','url','tel','password','textarea'].includes(next.type))next.setSelectionRange(focusState.start,focusState.end);}
    }
    return;
  }
  openDialog(id, html, view);
}
document.querySelectorAll('dialog').forEach(d => {
  d.addEventListener('scroll',()=>d.classList.toggle('has-scroll-caption',d.scrollTop>12),{passive:true});
  d.addEventListener('close',()=>{ const feedback=d.querySelector('#toast');if(feedback && feedback.parentElement!==document.body)document.body.append(feedback);if(!document.querySelector('dialog[open]')) document.body.classList.remove('dialog-open'); });
  d.addEventListener('click',e=>{ if(e.target===d){ const r=d.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d); } });
  d.addEventListener('cancel',e=>{e.preventDefault();closeDialog(d);});
});

function emptyArtworkComments() {
  return `<p class="comment-empty">${lang==='en'?'Be the first to leave a note.':'İlk sözü sen bırak.'}</p>`;
}

function bookmarkLabel(id) {
  if(demo.saved.includes(id))return lang==='en'?'Saved':'Kaydedildi';
  return lang==='en'?'Save for later':'Sonraya sakla';
}

function syncCommentAction() {
  const button=document.querySelector('#detail-dialog [data-form="comment"] .comment-action');
  if(!button || button.getAttribute('aria-busy')==='true')return;
  const login=backendEnabled()&&!user;
  button.disabled=backendEnabled()&&(session.loading||googleBusy);
  button.type=login?'button':'submit';
  if(login)button.dataset.action='google';
  else delete button.dataset.action;
  button.innerHTML=login ? (lang==='en'?'Sign in with Google to comment':'Yorum için Google ile giriş yap')
    : (lang==='en'?'Leave at the table':'Sofraya bırak')+' '+icon('send');
}

function commentsHTML(id, question) {
  const en=lang==='en';
  const pending = (backendEnabled()?remotePending:demo.comments).filter(c=>c.artId===id && c.status==='pending');
  const approved = commentList(id);
  const approvedMarkup = approved.length ? approved.map(previewComment).join('') : (id==='table' ? tableStarterHTML(3) : emptyArtworkComments());
  return `<div class="comments"><h3>${en?'Leave a note at the table.':'Sofrada bir söz de senden.'}</h3><p class="question-text">${esc(question)}</p><div class="notice">${en?(backendEnabled()?'Comments are reviewed before they appear. Please give everyone room to share.':'Only you can see these notes on this device.'):backendEnabled()?'Sofra, birbirimize nezaketle alan açtığımız sakin bir sığınak. Paylaştığın düşünceler, ortamın huzurunu koruyan özenli bir süzgeçten geçerek masada yerini alır.':'Buraya bıraktığın notlar bu cihazda sana özel saklanır; diğer ziyaretçilere gösterilmez.'}</div><div class="approved-comments">${approvedMarkup}</div>${pending.map(c=>`<div class="pending-comment">${previewComment(c)}<small>${en?(backendEnabled()?'Awaiting approval':'Private · Saved on this device'):backendEnabled()?'Onay bekliyor':'Bu cihazda saklandı · Sana özel'}</small></div>`).join('')}
    <form class="comment-form" data-form="comment" data-id="${id}" data-table-key="${esc(tableKey)}"><label><span class="field-label">${en?'Your name at the table':'Sofradaki adın'}</span><input class="input" name="name" required minlength="2" maxlength="32" placeholder="${en?'Choose a nickname':'Bir takma ad seç'}" value="${esc(commentNickname(user))}" autocomplete="nickname" /></label><label><span class="field-label">${en?'Your thoughts':'Aklından geçen'}</span><textarea class="input" name="text" required minlength="1" maxlength="500" placeholder="${en?'Take your time…':'Acele etmeden, içinden geldiği gibi…'}"></textarea></label><div class="form-bottom"><small>${en?'Up to 500 characters · Please be kind.':'En fazla 500 karakter · Birbirimize nazik davranıyoruz.'}</small><button class="btn btn-primary comment-action" type="button" disabled></button></div></form></div>`;
}

async function showArt(id) {
  warmAuth();
  const revision=++viewRevision;
  if(id.startsWith('met-')||id.startsWith('nga-')||id.startsWith('cma-')){
    await loadMuseum();
    if(revision!==viewRevision)return;
    const work=localizeArtwork(museum.find(a=>a.id===id),lang);
    if(!work)return;
    currentArtId=id;currentCommentId=null;
    openDialog('#detail-dialog',`${framedImage(work.image,work.alt,{className:'dialog-art-image'})}<div class="dialog-body"><h2>${esc(work.title)}</h2><p>${esc(work.credit)}</p><p>${esc(work.description)}</p><a class="text-link" href="${esc(work.source)}" target="_blank" rel="noopener noreferrer">${work.bright?esc(work.tag):lang==='en'?'The Metropolitan Museum of Art':'Metropolitan Sanat Müzesi'} ↗</a> <button class="btn" data-action="save-detail" aria-pressed="${demo.saved.includes(id)}" data-id="${id}">${bookmarkLabel(id)}</button></div>`);
    return;
  }
  if(!catalog.some(a=>a.id===id)){
    if(backendEnabled()) {
      try {
        const value=await getPublicContent(id);
        if(revision!==viewRevision)return;
        if(value.artworks?.length){
          catalog=[...new Map([...catalog,...value.artworks].map(a=>[a.id,a])).values()];
          renderGallery();
        }
      } catch {}
    }
  }
  if(revision!==viewRevision)return;
  if(!catalog.some(a=>a.id===id)){toast(lang==='en'?'This artwork is no longer published.':'Bu eser artık yayında değil.');return;}
  const art=localizeArtwork(getArt(id),lang); currentArtId=art.id; currentCommentId=art.id;
  openDialog('#detail-dialog', `${framedImage(art.image,art.alt,{className:'dialog-art-image'})}<div class="dialog-body"><span class="eyebrow">${esc(art.tag)}</span><h2>${esc(art.title)}</h2><p class="dialog-credit">${esc(art.credit)}${art.source?` · <a href="${esc(art.source)}" target="_blank" rel="noopener noreferrer">${lang==='en'?'Image source ↗':'Görsel kaynağı ↗'}</a>`:''}</p><p>${esc(art.description)}</p><div class="dialog-actions"><button class="btn ${demo.saved.includes(art.id)?'btn-primary':''}" data-action="save-detail" aria-pressed="${demo.saved.includes(art.id)}" data-id="${art.id}">${icon('bookmark')} ${bookmarkLabel(art.id)}</button><button class="text-link" data-action="share-art" data-id="${art.id}">${icon('share')} ${lang==='en'?'Copy link':'Bağlantıyı kopyala'}</button></div>${commentsHTML(art.id,art.question)}</div>`);
  syncCommentAction();
  refreshPublic(art.id).catch(error=>toast(backendErrorMessage(error,lang)));
}
function showTable() {
  const table=document.querySelector('#gece-masasi');
  table?.scrollIntoView({block:'start'});
  table?.querySelector('textarea')?.focus({preventScroll:true});
}
function showReading(id) {
  const r=readings.find(r=>r.id===id);if(!r)return;
  currentArtId=null;currentCommentId=null;
  openDialog('#detail-dialog',`${framedImage(r.image,r.title,{className:'dialog-art-image'})}<article class="dialog-body reading-body"><div class="reading-category">${esc(r.category)} <span>${r.time} okuma</span></div><h2>${esc(r.title)}</h2><p class="reading-lede">${esc(r.intro)}</p>${r.paragraphs.map(p=>`<p>${esc(p)}</p>`).join('')}<p class="dialog-credit">Sofra Art · Okuma odası</p><button class="text-link" data-action="table">Bu düşünceyi Sofraya taşı ${icon('arrow')}</button></article>`);
}
function toggleSave(id) {
  if(!catalog.concat(museum).some(a=>a.id===id)) return;
  const index=demo.saved.indexOf(id); if(index===-1)demo.saved.push(id);else demo.saved.splice(index,1);
  try{
    for(const [key,language] of [['sofra:art:','tr'],['sofra:art-en:','en']]){
      if(index===-1)browserStorage?.setItem(key+id,JSON.stringify(localizeArtwork(getArt(id),language).title));
      else browserStorage?.removeItem(key+id);
    }
  }catch{}
  persist();renderGallery();toast(lang==='en'?(index===-1?'Added to your journal':'Removed from your collection.'):index===-1?'Defterine eklendi':'Seçkinden çıkarıldı.','save');
}

function renderPlayer() {
  const root=document.querySelector('#player-root');
  const activeLang=typeof lang==='string'?lang:'tr';
  const isMin=typeof playerMinimized==='boolean'?playerMinimized:true;
  const tx=typeof t==='function'?t(activeLang):{spotifyConsentText:'Spotify oynatıcısı yüklenince Spotify cihaz ve bağlantı bilgilerini alabilir. Seçimin bu tarayıcıda hatırlanır.',spotifyConsentPrivacy:'Gizlilik',spotifyLoadBtn:'Spotify oynatıcısını yükle',spotifyOpen:'Spotify’da aç ↗',playerDailySong:'Günün şarkısı',playerMinimize:'Küçült',playerExpand:'Müzik'};
  const rawDaily=getDaily();
  const d=typeof localizeDaily==='function'?localizeDaily(rawDaily,activeLang):rawDaily;
  const spotify=spotifyTrackUrl(d.spotifyUrl);
  const expandBtn=`<button class="spotify-expand" data-action="player-toggle" aria-expanded="${!isMin}" aria-label="${esc(d.songTitle)} · ${esc(tx.playerExpand)}"><span class="spotify-note" aria-hidden="true">♪</span><span>${esc(d.songTitle)}</span></button>`;
  const minBtn=`<button class="spotify-min-btn" data-action="player-toggle" aria-expanded="${!isMin}">${esc(tx.playerMinimize)} −</button>`;
  if(spotify){
    audio.pause();
    const playerKey=`${activeLang}:${spotifyAllowed?spotify:`blocked:${spotify}`}`;
    if(root.dataset.spotify===playerKey)return;
    root.dataset.spotify=playerKey;
    if(!spotifyAllowed){root.innerHTML=`<aside class="spotify-player spotify-consent ${isMin?'minimized':''}" aria-label="${esc(tx.playerDailySong)}">${expandBtn}<div class="spotify-inner"><div class="spotify-head"><strong>${esc(d.songTitle)}</strong>${minBtn}</div><p class="spotify-consent-copy">${esc(tx.spotifyConsentText)} <a href="/gizlilik/">${esc(tx.spotifyConsentPrivacy)}</a></p><div class="spotify-bar"><button class="btn spotify-load-btn" data-action="spotify-allow">${esc(tx.spotifyLoadBtn)}</button><a href="${esc(spotify)}" target="_blank" rel="noopener noreferrer">${esc(tx.spotifyOpen)}</a></div></div></aside>`;return;}
    root.innerHTML=`<aside class="spotify-player ${isMin?'minimized':''}" aria-label="Spotify">${expandBtn}<div class="spotify-inner"><iframe title="Spotify" src="${esc(spotify.replace('open.spotify.com/','open.spotify.com/embed/'))}?theme=0" width="100%" height="80" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe><div class="spotify-bar"><a href="${esc(spotify)}" target="_blank" rel="noopener noreferrer">${esc(tx.spotifyOpen)}</a>${minBtn}</div></div></aside>`;return;
  }
  root.dataset.spotify='';

  root.innerHTML=`<aside class="spotify-player local-player ${isMin?'minimized':''}" aria-label="${esc(tx.playerDailySong)}">${expandBtn}<div class="spotify-inner"><div class="spotify-head"><strong>${esc(d.songTitle)}</strong>${minBtn}</div><p>SOFRA SESSIONS</p><div class="player-controls"><button class="play-main" data-action="play" aria-label="${playing?(activeLang==='en'?'Pause':'Duraklat'):(activeLang==='en'?'Play':'Oynat')}">${icon(playing?'pause':'play')}</button><button class="icon-button" data-action="restart" aria-label="${activeLang==='en'?'Restart':'Başa al'}">${icon('prev')}</button><input class="range" id="seek" type="range" min="0" max="100" value="0" step=".1" aria-label="${activeLang==='en'?'Track position':'Şarkıda ilerle'}"><span class="player-time" id="elapsed">0:00</span><button class="volume-button" data-action="mute" aria-label="${activeLang==='en'?'Toggle mute':'Sesi aç veya kapat'}">${icon(audio.muted?'mute':'sound')}</button></div></div></aside>`;
}
function setPlayerMinimized(minimized,focus=false) {
  playerMinimized=minimized;
  const panel=document.querySelector('#player-root .spotify-player');
  if(!panel)return;
  panel.classList.toggle('minimized',minimized);
  panel.querySelectorAll('[data-action="player-toggle"]').forEach(button=>button.setAttribute('aria-expanded',String(!minimized)));
  if(focus)panel.querySelector(minimized?'.spotify-expand':'.spotify-min-btn')?.focus({preventScroll:true});
}
function syncAmbience() {
  const button=document.querySelector('[data-action="ambience"]');
  if(!button)return;
  button.setAttribute('aria-pressed',String(!ambience.paused));
  button.textContent=ambience.paused?(lang==='en'?'Quiet':'Sessiz'):(lang==='en'?'Night sound':'Gece sesi');
}
async function togglePlay() {
  if(spotifyTrackUrl(getDaily().spotifyUrl)){
    if(playerMinimized){
      playerMinimized=false;
      const playerEl=document.querySelector('#player-root .spotify-player');
      if(playerEl){
        playerEl.classList.remove('minimized');
        playerEl.querySelectorAll('[data-action="player-toggle"]').forEach(btn=>btn.setAttribute('aria-expanded','true'));
      }
    }
    document.querySelector('.spotify-player')?.scrollIntoView({block:'nearest'});
    toast(lang==='en'?'Start playback from the Spotify player in the bottom-right corner.':'Müziği sağ alttaki Spotify oynatıcısından başlatabilirsin.');
    return;
  }
  try { if(audio.paused)await audio.play();else audio.pause(); }
  catch { toast(lang==='en'?'Could not start audio. Tap play again in a moment.':'Müzik açılamadı. Birazdan oynat düğmesine yeniden dokun.'); }
}
function syncPlay() {
  playing=!audio.paused;
  document.querySelector('.player')?.classList.toggle('playing',playing);
  document.querySelectorAll('[data-action="play"]').forEach(b=>{const active=playing && (!getDaily().spotifyUrl || Boolean(b.closest('.player')));b.innerHTML=icon(active?'pause':'play');b.setAttribute('aria-label',active?ui('Şarkıyı duraklat','Pause song'):ui('Şarkıyı oynat','Play song'));});
}
audio.addEventListener('play',syncPlay);audio.addEventListener('pause',syncPlay);
audio.addEventListener('timeupdate',()=>{
  const t=Math.floor(audio.currentTime);const el=document.querySelector('#elapsed');if(el)el.textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;
  const seek=document.querySelector('#seek');if(seek&&Number.isFinite(audio.duration))seek.value=audio.currentTime/audio.duration*100;
});
document.addEventListener('input',e=>{if(e.target.id==='seek'&&Number.isFinite(audio.duration))audio.currentTime=Number(e.target.value)/100*audio.duration;});

function showQuiz() { quizAnswers=[];renderQuiz(); }
function renderQuiz() {
  const tx=t(lang);
  const questions=lang==='en'?EN_QUIZ_QUESTIONS:quizQuestions;
  const results=lang==='en'?EN_QUIZ_RESULTS:quizResults;
  const step=quizAnswers.length;
  if(step===questions.length){
    const counts=quizAnswers.reduce((acc,m)=>({...acc,[m]:(acc[m]||0)+1}),{});
    const mood=[...quizAnswers].reverse().sort((a,b)=>counts[b]-counts[a])[0];
    const result=results[mood],art=localizeArtwork(getArt(result.art),lang);
    const pairing=nightPairing(mood,lang),product=products[{calm:0,dream:1,smile:2,thought:1}[mood]];
    const heading=lang==='en'?`Tonight’s mood: ${pairing.name}`:`Bu gecenin ruh hâli: ${pairing.name}`;
    const pin=pinterestPin(art.image,`${pairing.name} · ${pairing.quote} · ${pairing.song}`);
    openDialog('#quiz-dialog',`<div class="quiz-modal-body quiz-result"><h2>${esc(heading)}</h2>${framedImage(art.image,art.alt,{className:'quiz-result-image'})}<p>${esc(result.text)}</p><p><strong>${esc(art.title)}</strong> · <a href="${esc(pairing.url)}" target="_blank" rel="noopener noreferrer">${esc(pairing.song)}</a></p><blockquote>“${esc(pairing.quote)}”</blockquote><p class="daily-credit">${esc(pairing.source)}</p><div class="quiz-actions"><button class="btn btn-primary" data-action="quiz-card" data-mood="${esc(mood)}" data-art="${esc(art.title)}">${lang==='en'?'Download my card':'Kartımı indir'}</button><a class="btn btn-ghost" href="${esc(pin)}" target="_blank" rel="noopener noreferrer">${lang==='en'?'Save to Pinterest':'Panoya kaydet'}</a><button class="btn btn-ghost" data-action="quiz">${esc(tx.quizResultRetry)}</button></div><a class="quiz-shop-card" href="${product.url}" target="_blank" rel="noopener noreferrer"><strong>${esc(product.name)}</strong><span class="quiz-shop-cta">${esc(tx.quizShopCta)} ${icon('arrow')}</span></a></div>`);return;
  }
  const q=questions[step];
  openDialog('#quiz-dialog',`<div class="quiz-modal-body"><span class="eyebrow">${esc(tx.quizStepEyebrow)} · ${step+1}/3</span><div class="quiz-step" aria-hidden="true">${questions.map((_,i)=>`<i class="${i<=step?'done':''}"></i>`).join('')}</div><h2>${esc(q.title)}</h2><div class="quiz-options">${q.options.map((o,i)=>`<button class="quiz-option" data-action="quiz-answer" data-id="${o.mood}"><span>${String.fromCharCode(65+i)}</span>${esc(o.text)}</button>`).join('')}</div>${step?`<button class="quiz-back" data-action="quiz-back">${icon('back')} ${esc(tx.quizBack)}</button>`:''}<p class="quiz-fineprint">${esc(tx.quizStepFineprint)}</p></div>`);
}

function isAdmin() {
  return Boolean(user && !session.loading && session.admin && isAuthorizedGoogleAdmin({
    email: user.email,
    emailVerified: user.emailVerified,
    adminClaim: session.admin,
    signInProvider: session.providerId,
    providerData: user.providerData,
  }));
}
function syncAccountUI() {
  const account = accountPresentation(session,lang);
  const displayLabel = !account.loading && lang==='en' && account.label==='İçeri buyur' ? t('en').accountEnter : account.label;
  const button = document.querySelector('.login-button');
  const label = button?.querySelector('.account-label');
  if (label) { label.textContent = displayLabel; label.classList.toggle('account-label-loading',account.loading); }
  if (button) {
    button.disabled=account.loading;
    button.setAttribute('aria-busy',String(account.loading));
    if(account.loading)button.setAttribute('aria-label',t(lang).accountLoadingAria);else button.removeAttribute('aria-label');
  }
  const nickname = document.querySelector('[data-form="comment"] [name="name"]');
  if (nickname && !nickname.value && document.activeElement!==nickname) nickname.value=commentNickname(user);
  syncCommentAction();
  if (document.querySelector('#admin-dialog[open]') && !isAdmin()) document.querySelector('#admin-dialog').close();
}
function ui(tr,en){return lang==='en'?en:tr}
function showAccount() {
  warmAuth();
  const pending = session.loading || authBusy;
  const identityNote = accountIdentityNote(user,lang);
  const buttons = accountButtonsHTML({ user, pending, authConfigured: authConfigured(), isAdmin: isAdmin(), googleBusy, lang });
  openDialog('#account-dialog',`<div class="account-body"><div class="brand">${brand}</div><h2>${user?ui('İyi ki geldin.','Welcome back.'):ui('Bir sandalye de sana.','A seat for you.')}</h2><p>${esc(accountGreeting(user,lang))}</p>${identityNote?`<p class="account-identity">${esc(identityNote)}</p>`:''}<div class="account-buttons">${buttons}</div><div class="notice">${ui('Bir sandalye hep sana ayrılmış. Müziğini aç, odaları keşfet ve biraz kendine kal.','There’s always a seat for you. Put on some music and explore the rooms.')}</div><button class="guest-button" data-action="close">${user?ui('Sofraya dön','Back to the table'):ui('Şimdilik misafir olayım','Continue as a guest')}</button></div>`,'account');
  if(user && backendEnabled())document.querySelector('#account-dialog .account-buttons').insertAdjacentHTML('beforeend',`<button class="text-link" data-action="data-export" ${dataBusy?'disabled':''}>${ui('Yorumlarımı indir','Download my comments')}</button>${!isAdmin()?`<button class="text-link" data-action="data-delete-confirm" ${dataBusy?'disabled':''}>${ui('Hesabımı ve yorumlarımı sil','Delete my account and comments')}</button>`:''}`);
  document.querySelector('#account-dialog .notice').insertAdjacentHTML('beforeend',`<p><a class="text-link" href="/gizlilik/">${ui('Gizlilik ve verilerin','Privacy and your data')}</a></p>`);
}

function showMusicSettings(){
  renderDialog('#account-dialog',`<div class="account-body"><h2>${ui('Müzik tercihlerin','Music preferences')}</h2><p>${ui('Spotify oynatıcısı isteğe bağlıdır. İzin vermediğinde bu site Spotify iframe’i yüklemez; günün şarkısını doğrudan Spotify’da açabilirsin. Günün Spotify seçkisi olmayan günlerde Sofra’nın özgün kaydı çalar.','The Spotify player is optional. Without permission, the player stays off and you can open the song directly in Spotify. On days without a Spotify selection, Sofra’s own recording is available.')}</p><p>${ui('Şu an Spotify oynatıcısı: ','Spotify player is ')}<strong>${spotifyAllowed?ui('izinli','allowed'):ui('kapalı','off')}</strong>${ui('. İzin vermek otomatik müzik başlatmaz.','. Permission does not start playback.')}</p><div class="account-buttons"><button class="btn" data-action="spotify-allow">${ui('Spotify’a izin ver','Allow Spotify')}</button><button class="btn" data-action="spotify-deny">${ui('Spotify iznini kaldır','Revoke permission')}</button><a class="text-link" href="/gizlilik/">${ui('Gizlilik ve verilerin','Privacy and your data')}</a></div></div>`,'music-settings',true);
}

function returnAfterSignIn() {
  if (document.querySelector('#account-dialog[open]')?.dataset.view==='account') {
    document.querySelector('#account-dialog').close();
    window.scrollTo({top:0,behavior:'instant'});
    document.querySelector('.login-button')?.focus({preventScroll:true});
  }

}

function rememberEditor() {
  const form=document.querySelector('#admin-dialog [data-form="daily"]');
  if(form){const data=new FormData(form);adminEditor={date:form.dataset.date||null,daily:Object.fromEntries(['quote','quoteEn','question','questionEn','artwork','songTitle','spotifyUrl'].map(k=>[k,String(data.get(k)||'')])),version:Number(form.dataset.version||0)};}
  const artForm=document.querySelector('#admin-dialog [data-form="artwork"]');
  if(artForm){const data=new FormData(artForm);artworkEditor=Object.fromEntries(['title','description','alt','mood','tag','credit','source','question','assetId'].map(k=>[k,String(data.get(k)||'')]));artworkEditor.rightsConfirmed=artForm.querySelector('[name="rightsConfirmed"]')?.checked ?? data.has('rightsConfirmed');}
}
function sameView(revision,uid){return revision===viewRevision && user?.uid===uid;}
async function showAdmin(tab=currentAdminTab,refresh=true,options={}) {
  if(!isAdmin()){showAccount();toast('Yönetim masası yalnızca yetkili yönetici hesabına açık.');return;}
  currentAdminTab=tab;
  const ticket=++dashboardRequest,uid=user.uid;
  if(!document.querySelector('#admin-dialog[open]'))openDialog('#admin-dialog',`<div class="admin-body"><h2>Yönetim masası</h2><p role="status">Sofra hazırlanıyor…</p></div>`);
  const revision=viewRevision;
  if(!adminHTML){
    try{({adminHTML,cupList}=await import('./admin-panel.js'))}
    catch{
      if(ticket===dashboardRequest && sameView(revision,uid))renderDialog('#admin-dialog','<p role="alert">Yönetim paneli yüklenemedi.</p><button class="btn" data-action="admin">Tekrar dene</button>');
      return;
    }
    if(ticket!==dashboardRequest || !sameView(revision,uid) || !isAdmin())return;
  }
  if(backendEnabled() && refresh) {
    try {
      const value=await getAdminDashboard({commentStatus,...(adminDate?{date:adminDate}:{}),...(artworkId?{selectedArtwork:artworkId}:{}),...(selectedAsset?{selectedAsset}:{}),...options});
      if(ticket!==dashboardRequest || !sameView(revision,uid) || !isAdmin())return;
      adminSnapshot=value;
    }catch(error){if(ticket===dashboardRequest && sameView(revision,uid))renderDialog('#admin-dialog',`<div class="admin-body"><h2>Bağlantı kurulamadı</h2><p>${esc(backendErrorMessage(error,lang))}</p><button class="btn admin-retry" data-action="admin">Yeniden dene</button></div>`,'',true);return;}
  }
  const visibleAiBusy = (aiBusyContext && (aiBusyContext.tab !== tab || (aiBusyContext.tab === 'daily' && (aiBusyContext.date || null) !== (adminDate || null)) || (aiBusyContext.tab === 'gallery' && (aiBusyContext.artworkId || null) !== (artworkId || null)))) ? null : aiBusy;
  renderDialog('#admin-dialog',adminHTML(adminSnapshot||{},{tab, date:adminDate, dailyEditor:adminEditor, artworkId, artworkEditor, selectedAsset, commentStatus, uploadBusy, lastDeletedAsset, aiBusy:visibleAiBusy, aiDraft, daily:{...getDaily(),question:getDaily().question||defaultQuestion}}),'',true);
  const panel=document.querySelector('#admin-dialog .admin-body');
  if(!panel)return;
  const stats=document.createElement('details');
  stats.innerHTML='<summary>Bugünün istatistikleri</summary><p role="status"></p>';
  panel.prepend(stats);
  cupList(panel,user);
  stats.ontoggle=async()=>{
    if(!stats.open||!isAdmin())return;
    const out=stats.querySelector('p');out.textContent='Yükleniyor…';
    try{
      const r=await fetch('/.netlify/functions/pulse?event=report',{headers:{Authorization:'Bearer '+await user.getIdToken()}});
      if(!r.ok)throw Error();
      out.style.whiteSpace='pre-line';
      out.textContent=Object.entries(await r.json()).map(([k,v])=>k+' · '+v).join('\n');
    }catch{out.textContent='Ölçümler alınamadı.'}
  };
}
async function refreshOpenAdmin(revision,uid){if(sameView(revision,uid) && isAdmin() && document.querySelector('#admin-dialog[open]'))await showAdmin(currentAdminTab);}

const editorialCtrl = createEditorialController({
  getState: () => ({
    user,
    isAdmin: isAdmin(),
    backendEnabled: backendEnabled(),
    viewRevision,
    currentAdminTab,
    adminDate,
    artworkId,
    isDialogOpen: Boolean(document.querySelector('#admin-dialog[open]')),
    aiTicket,
    aiBusy,
    aiDraft,
    dailyEditor: adminEditor,
    artworkEditor
  }),
  rememberEditor,
  getFormContext: (tab) => {
    const context = {};
    if (tab === 'gallery') {
      const form = document.querySelector('[data-form="artwork"]');
      if (form) {
        const fd = new FormData(form);
        if (fd.get('title')) context.title = String(fd.get('title')).trim().slice(0, 100);
        if (fd.get('mood')) context.room = String(fd.get('mood')).trim().slice(0, 50);
        if (fd.get('tag')) context.theme = String(fd.get('tag')).trim().slice(0, 100);
        if (fd.get('description')) context.seed = String(fd.get('description')).trim().slice(0, 150);
      }
    } else if (tab === 'daily') {
      const form = document.querySelector('[data-form="daily"]');
      if (form) {
        const fd = new FormData(form);
        if (fd.get('quote')) context.seed = String(fd.get('quote')).trim().slice(0, 150);
        if (fd.get('songTitle')) context.title = String(fd.get('songTitle')).trim().slice(0, 100);
      }
    }
    return context;
  },
  generateEditorial,
  showAdmin,
  toast,
  backendErrorMessage,
  setAiBusy: (busy, ctx) => { aiBusy = busy; aiBusyContext = ctx; },
  setAiDraft: (draft) => { aiDraft = draft; },
  nextAiTicket: () => ++aiTicket,
  updateEditorState: ({ dailyEditor, artworkEditor: artEd }) => {
    adminEditor = dailyEditor;
    artworkEditor = artEd;
  },
  updateDomField: (target, text) => {
    if (target === 'quote') {
      const f = document.querySelector('[data-form="daily"] [name="quote"]'); if (f) f.value = text;
    } else if (target === 'question') {
      const f = document.querySelector('[data-form="daily"] [name="question"]'); if (f) f.value = text;
    } else if (target === 'description') {
      const f = document.querySelector('[data-form="artwork"] [name="description"]'); if (f) f.value = text;
    } else if (target === 'artwork-question') {
      const f = document.querySelector('[data-form="artwork"] [name="question"]'); if (f) f.value = text;
    }
  }
});

document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-action]');if(!b)return;
  const {action,id}=b.dataset;
  if(action==='close'){closeDialog(b.closest('dialog'));return;}
  if(action==='art')showArt(id);
  if(action==='reading')showReading(id);
  if(action==='random')showArt(catalog[Math.floor(Math.random()*catalog.length)]?.id);
  if(action==='table')showTable();
  if(action==='save'){
    const focused=document.activeElement===b;
    toggleSave(id);
    if(focused){
      const next=[...document.querySelectorAll('#gallery [data-action="save"]')].find(el=>el.dataset.id===id);
      (next||document.querySelector('.saved-filter'))?.focus({preventScroll:true});
    }
  }
  if(action==='save-detail'){toggleSave(id);b.setAttribute('aria-pressed',String(demo.saved.includes(id)));b.innerHTML=`${icon('bookmark')} ${bookmarkLabel(id)}`;b.classList.toggle('btn-primary',demo.saved.includes(id));}
  if(action==='filter'){currentMood=id;renderGallery();await loadMuseum();}
  if(action==='saved'){savedOnly=!savedOnly;currentMood='all';renderGallery();document.querySelector('#kutuphane').scrollIntoView({behavior:'smooth'});}
  if(action==='menu')setMobileMenu(!menuOpen());
  if(action==='play')await togglePlay();
  if(action==='listen'){renderPlayer();setPlayerMinimized(false,true);if(!spotifyTrackUrl(getDaily().spotifyUrl) && audio.paused)await togglePlay();}
  if(action==='ambience'){
    try{if(ambience.paused){await ambience.play();}else ambience.pause();}catch{toast(lang==='en'?'The room sound could not start.':'Gece sesi açılamadı.');}
    syncAmbience();
  }
  if(action==='copy-quote'){
    try{await navigator.clipboard.writeText(`${document.querySelector('.daily-quote').textContent} — sofrart.tr`);toast(lang==='en'?'It’s yours.':'Al, senin olsun.');}
    catch{toast(lang==='en'?'Could not copy the quote.':'Söz kopyalanamadı.');}
  }
  if(action==='library-more'){await loadMuseum();libraryExpanded=true;renderGallery();}
  if(action==='quiz-card'){
    b.disabled=true;
    try{const pairing=nightPairing(b.dataset.mood,lang);await downloadNightCard({quote:pairing.quote,credit:`${b.dataset.art} · ${pairing.song}`,heading:pairing.name,lang});toast(lang==='en'?'Your card is ready.':'Kart cebinde.');}
    catch{toast(lang==='en'?'The card could not be downloaded.':'Kart indirilemedi.');}
    finally{if(b.isConnected)b.disabled=false;}
  }
  if(action==='night-react'){
    if(b.disabled || reactionIds.has(id))return;
    b.disabled=true;
    try{
      const result=await nightTable({operation:'react',commentId:id,visitorId});
      reactionIds.add(id);
      try{browserStorage?.setItem('sofra-night-reactions',JSON.stringify([...reactionIds].slice(-200)));}catch{}
      const note=commentList('table').find(comment=>comment.id===id);
      if(note)note.reactions=result.reactions;
      renderTable();
    }catch(error){if(b.isConnected)b.disabled=false;toast(backendErrorMessage(error,lang));}
  }
  if(action==='restart'){audio.currentTime=0;toast(ui('Acele yok, baştan dinleyelim.','Let’s listen from the beginning.'));}
  if(action==='mute'){audio.muted=!audio.muted;b.innerHTML=icon(audio.muted?'mute':'sound');b.setAttribute('aria-label',audio.muted?ui('Sesi aç','Unmute'):ui('Sesi kapat','Mute'));}
  if(action==='quiz')showQuiz();
  if(action==='quiz-answer'){quizAnswers.push(id);renderQuiz();}
  if(action==='quiz-back'){quizAnswers.pop();renderQuiz();}
  if(action==='quiz-discover'){document.querySelector('#quiz-dialog').close();currentMood=id;savedOnly=false;renderGallery();document.querySelector('#kutuphane').scrollIntoView({behavior:'smooth'});}
  if(action==='account')showAccount();
  if(action==='google'){
    if(authBusy || session.loading)return;
    if(!authConfigured()){toast(ui('Giriş bağlantısı henüz yapılandırılmamış.','Sign-in is not configured yet.'));return;}
    authBusy=true; googleBusy=true;
    document.querySelectorAll('#account-dialog .account-buttons button').forEach(btn=>{btn.disabled=true;});
    b.setAttribute('aria-busy','true');
    b.textContent=lang==='en'?'Continue in the Google window…':'Google penceresinde devam et…';
    try { await googleSignIn(); returnAfterSignIn(); toast(lang==='en'?'Welcome to Sofra.':'Sofraya hoş geldin.'); }
    catch(error) { toast(authErrorMessage(error,lang)); }
    finally { authBusy=false; googleBusy=false; b.removeAttribute('aria-busy'); syncCommentAction(); if(document.querySelector('#account-dialog[open]')?.dataset.view==='account')showAccount(); }
  }
  if(action==='signout'){
    if(authBusy)return;
    authBusy=true; b.disabled=true;
    try { await signOutCurrent(); toast(ui('Oturumun kapandı. Bir sandalye hep var.','You’re signed out. Your seat is always here.')); }
    catch(error) { toast(authErrorMessage(error,lang)); }
    finally { authBusy=false; if(document.querySelector('#account-dialog[open]')?.dataset.view==='account')showAccount(); }
  }
  if(action==='data-export' && user && backendEnabled()){
    if(dataBusy)return;
    const owner=user,uid=owner.uid,provider=session.providerId;dataBusy=true;b.disabled=true;b.textContent=ui('Verilerin hazırlanıyor…','Preparing your data…');
    try{
      const comments=await exportMyComments({uid,request:manageMyData,isCurrent:()=>user?.uid===uid});
      if(user?.uid!==uid)throw new Error('ACCOUNT_CHANGED');
      const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),account:{uid,provider,name:owner.displayName||null,email:owner.email||null},comments},null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='sofra-verilerim.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),10000);
      toast(ui('Yorumların indirmeye hazır. Cihazındaki kaydettiklerin bu hesaba bağlı değil.','Your comments are ready to download. Items saved on this device are separate.'));
    }catch(error){if(user?.uid===uid)toast(backendErrorMessage(error,lang));}
    finally{dataBusy=false;if(b.isConnected){b.disabled=false;b.textContent=ui('Yorumlarımı indir','Download my comments');}}
    return;
  }
  if(action==='data-delete-confirm' && user && !isAdmin() && !dataBusy){
    warmAuth();
    openDialog('#account-dialog',`<div class="account-body"><h2>${ui('Sofra hesabını sil','Delete your Sofra account')}</h2><p>${ui('Bu sitedeki hesabın ve bekleyen, onaylı, gizlenmiş tüm yorumların silinecek. Google hesabın silinmez. Bu işlem geri alınamaz.','Your Sofra account and all pending, approved and hidden comments will be deleted permanently. Your Google account will remain intact.')}</p><p>${ui('Devam etmeden Google ile kimliğini yeniden doğrulayacağız. İşlem yarıda kalırsa aynı hesaptan tekrar deneyebilirsin.','Confirm your identity with Google before continuing. If interrupted, retry with the same account.')}</p><p>${ui('Yedekler ve servis güvenlik kayıtları kendi saklama süreleri sonunda kaldırılır. ','Backups and security logs are removed at the end of their retention periods. ')}<a href="/gizlilik/">${ui('Ayrıntılar','Details')}</a></p><div class="account-buttons"><button class="btn btn-primary" data-action="data-delete">${ui(DELETE_ACCOUNT_LABEL,'Verify with Google and delete my account')}</button><button class="btn" data-action="account">${ui('Vazgeç','Cancel')}</button></div></div>`,'delete-account');return;
  }
  if(action==='data-delete' && user && !isAdmin() && backendEnabled()){
    if(dataBusy)return;
    const uid=user.uid;
    dataBusy=true;authBusy=true;b.disabled=true;b.textContent=ui('İşlemin sürüyor…','Working…');
    try{
      await eraseAccountWorkflow({
        uid,
        isCurrent:()=>user?.uid===uid,
        reauthenticate:reauthenticateForDeletion,
        removeComments:currentUid=>removeMyComments({uid:currentUid,request:manageMyData,isCurrent:()=>user?.uid===currentUid}),
        deleteAuthAccount:deleteCurrentAccount,
      });
      demo.saved=[];demo.comments=[];demo.daily={};
      try{browserStorage?.removeItem('sofra-art-demo-v1');sessionStorage.removeItem('sofra-nickname');}catch{}
      remotePending=[];remoteComments.clear();render();renderPlayer();
      if(document.querySelector('#account-dialog[open]')?.dataset.view==='delete-account')closeDialog(document.querySelector('#account-dialog'));
      toast(ui('Sofra hesabın ve yorumların silindi. Google hesabın değişmedi.','Your Sofra account and comments were deleted. Your Google account is unchanged.'));
      refreshPublic('table',true).catch(()=>{});
    }catch(error){if(user?.uid===uid)toast(error?.code?.startsWith('auth/')?authErrorMessage(error,lang):backendErrorMessage(error,lang));}
    finally{dataBusy=false;authBusy=false;if(b.isConnected){b.disabled=false;b.textContent=ui(DELETE_ACCOUNT_LABEL,'Verify with Google and delete my account');}}
    return;
  }
  if(action==='ai-dismiss'){editorialCtrl.onDismissClick();return;}
  if(action==='ai-apply'){editorialCtrl.onApplyClick(b.dataset);return;}
  if(action==='ai-draft'){await editorialCtrl.onDraftClick(b.dataset);return;}
  if(action==='admin')showAdmin();
  if(action==='admin-tab'){viewRevision++;rememberEditor();showAdmin(id,backendEnabled()&&!adminSnapshot);}
  if(action==='spotify-allow'){spotifyAllowed=true;playerMinimized=false;saveSpotifyPreference(browserStorage,true);renderPlayer();if(document.querySelector('#account-dialog[open]')?.dataset.view==='music-settings')showMusicSettings();toast(ui('Spotify iznin kaydedildi. Tercihini sayfanın altından değiştirebilirsin.','Spotify permission saved. Change it in the footer.'));}
  if(action==='spotify-deny'){spotifyAllowed=false;saveSpotifyPreference(browserStorage,false);renderPlayer();if(document.querySelector('#account-dialog[open]')?.dataset.view==='music-settings')showMusicSettings();toast(ui('Spotify oynatıcısı kapatıldı. Günün şarkısını istersen Spotify’da açabilirsin.','The player is off. You can still open today’s song in Spotify.'));}
  if(action==='spotify-settings')showMusicSettings();
  if(action==='player-toggle'){
    setPlayerMinimized(!playerMinimized,true);
    return;
  }
  if(action==='gallery-more'){
    if(!catalogCursor)return;b.disabled=true;
    try{const value=await getPublicContent('table',catalogCursor);catalog=[...new Map([...catalog,...value.artworks].map(a=>[a.id,a])).values()];catalogCursor=value.catalogCursor;renderGallery();}catch(error){toast(backendErrorMessage(error,lang));b.disabled=false;}
  }
  if(action==='daily-now'){viewRevision++;adminDate=null;adminEditor=null;showAdmin('daily',false);}
  if(action==='package-edit'){viewRevision++;adminDate=id;adminEditor=null;showAdmin('daily',true);}
  if(action==='artwork-new'){viewRevision++;artworkId=null;artworkEditor=null;selectedAsset=null;showAdmin('gallery',false);}
  if(action==='artwork-edit'){viewRevision++;artworkId=id;artworkEditor=null;showAdmin('gallery',false);}
  if(action==='asset-use'){viewRevision++;artworkId=null;artworkEditor=null;selectedAsset=id;showAdmin('gallery',false);}
  if(action==='artwork-hide' && isAdmin()){
    const revision=viewRevision,uid=user.uid;b.disabled=true;
    try{await manageContent({operation:'unpublishArtwork',id,version:Number(b.dataset.version)});await refreshOpenAdmin(revision,uid);await refreshPublic('table',true);toast('Eser yayından kaldırıldı; taslağı korunuyor.');}catch(error){toast(backendErrorMessage(error,lang));b.disabled=false;}
  }
  if(action==='admin-more' && isAdmin()){
    rememberEditor();const kind=id, cursor=b.dataset.cursor,revision=viewRevision,uid=user.uid;
    const config={comments:['commentCursor','comments'],assets:['assetCursor','assets'],artworks:['artworkCursor','artworks'],packages:['packageCursor','packages']}[kind];
    if(!config)return;b.disabled=true;
    try{const value=await getAdminDashboard({commentStatus,[config[0]]:cursor,...(adminDate?{date:adminDate}:{})});
      if(!sameView(revision,uid) || !isAdmin())return;
      adminSnapshot={...adminSnapshot,[config[1]]:[...new Map([...(adminSnapshot[config[1]]||[]),...(value[config[1]]||[])].map(a=>[a.id||a.date,a])).values()],[config[0]]:value[config[0]]};
      showAdmin(currentAdminTab,false);
    }catch(error){toast(backendErrorMessage(error,lang));b.disabled=false;}
  }
  if(['asset-delete','asset-restore'].includes(action) && isAdmin() && backendEnabled()) {
    const revision=viewRevision,uid=user.uid;
    const asset=action==='asset-delete'?adminSnapshot?.assets.find(a=>a.id===id):lastDeletedAsset;
    if(!asset || asset.id!==id)return;
    b.disabled=true;
    try {
      await manageContent({operation:action==='asset-delete'?'deleteAsset':'restoreAsset',assetId:id});
      if(user?.uid!==uid)return;
      if(action==='asset-delete'){
        lastDeletedAsset=asset;
        adminSnapshot.assets=adminSnapshot.assets.filter(a=>a.id!==id);
        if(selectedAsset===id)selectedAsset=null;
        if(artworkEditor?.assetId===id)artworkEditor.assetId='';
      }else{
        if(!adminSnapshot.assets.some(a=>a.id===id))adminSnapshot.assets.push(asset);
        lastDeletedAsset=null;
      }
      if(sameView(revision,uid))showAdmin(currentAdminTab,false);
    }catch(error){if(sameView(revision,uid))toast(backendErrorMessage(error,lang));b.disabled=false;}
  }
  if(action==='asset-preview' && isAdmin() && backendEnabled()) {
    const ticket=++dashboardRequest,uid=user.uid;
    const asset=adminSnapshot?.assets.find(a=>a.id===id);if(!asset)return;
    b.disabled=true;
    try {
      const url=await getArtworkUrl(id);
      if(ticket!==dashboardRequest || user?.uid!==uid || !isAdmin() || !document.querySelector('#admin-dialog[open]'))return;
      openDialog('#admin-dialog',`<div class="admin-body asset-preview-body"><span class="eyebrow">GÖRSEL ÖNİZLEMESİ</span><h2>${esc(asset.name)}</h2><p class="asset-preview-meta">${asset.width} × ${asset.height} px · WebP</p><div class="asset-preview-stage"><img class="asset-preview-image" src="${esc(url)}" alt="${esc(asset.name)}" width="${asset.width}" height="${asset.height}" /></div><button class="btn" data-action="close">${icon('back')} Görsellere dön</button></div>`,'asset-preview');
    }
    catch(error){toast(backendErrorMessage(error,lang));b.disabled=false;}
  }
  if(action==='moderate'){if(!isAdmin()){showAccount();return;}
    if(backendEnabled()) {
      b.disabled=true;const revision=viewRevision,uid=user.uid;
      try {
        await manageContent({operation:'moderateComment',commentId:id,status:b.dataset.status});
        await refreshOpenAdmin(revision,uid);
        await refreshPublic('table');
        if(b.dataset.status==='rejected'){
          toast(SOFRA_SHH,'sofra-shh');
        } else {
          toast('Yorum onaylandı ve masada yerini aldı.');
        }
      }
      catch(error){toast(backendErrorMessage(error,lang));b.disabled=false;}
      return;
    }
    const c=demo.comments.find(c=>c.id===id);
    if(c&&['approved','rejected'].includes(b.dataset.status)){
      c.status=b.dataset.status;
      persist();
      renderTable();
      showAdmin('comments');
      if(c.status==='rejected'){
        toast(SOFRA_SHH,'sofra-shh');
      } else {
        toast('Not bu cihazda görünür hâle getirildi.');
      }
    }}
  if(action==='lang'){
    const focused=document.activeElement===b;
    const y=window.scrollY;
    const restore=rememberReadingPosition();
    lang=lang==='tr'?'en':'tr';
    saveLang(browserStorage,lang);
    render();renderPlayer();syncAccountUI();
    if(focused)document.querySelector('.lang-toggle')?.focus({preventScroll:true});
    if(restore)restore();
    else window.scrollTo({top:y,behavior:'instant'});
    return;
  }
  if(action==='share-quote'){
    const ld=localizeDaily(getDaily(),lang);
    const tx=t(lang);
    b.disabled=true;
    try{
      const outcome=await shareQuoteCard({quote:document.querySelector('.daily-quote').textContent,credit:document.querySelector('.daily-thought .daily-credit').textContent||tx.quoteCreditDefault,heading:lang==='en'?'TODAY’S THOUGHT':'BU GÜNÜN SÖZÜ',lang});
      if(outcome==='shared')toast(tx.quoteCardShared);
      else if(outcome==='downloaded')toast(tx.quoteCardDownloaded);
    }catch{toast(tx.quoteCardFailed);}
    finally{if(b.isConnected)b.disabled=false;}
    return;
  }
  if(action==='share-art'){try{const url=new URL(location.href);url.hash=`eser-${id}`;await navigator.clipboard.writeText(url.href);toast(lang==='en'?'Artwork link copied.':'Bu eserin bağlantısı kopyalandı.');}catch{toast(lang==='en'?'Could not copy link. You can share it from the address bar.':'Bağlantı kopyalanamadı. Adres çubuğundan paylaşabilirsin.');}}
  if(action==='about'){const tx=t(lang);openDialog('#account-dialog',`<div class="account-body about-body"><div class="brand">${brand}</div><h2>${esc(tx.aboutTitle)}</h2><p>${esc(tx.aboutBody)}</p><div class="notice">${esc(tx.aboutNotice)}</div><button class="btn about-return" data-action="close">${esc(tx.aboutReturn)} ${icon('arrow')}</button></div>`,'about');}
});

document.addEventListener('click',e=>{
  if(menuOpen() && e.target.closest('.site-header a, .header-actions button:not(.mobile-menu)'))setMobileMenu(false);
  if(e.target.closest('a[href="#anasayfa"]')){
    e.preventDefault();
    if(location.hash)history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'smooth'});
  }
});
document.addEventListener('submit',async e=>{
  const form=e.target;if(!form.dataset.form)return;e.preventDefault();
  const data=new FormData(form);
  if(form.dataset.form==='night-note'){
    if(nightSubmission?.busy)return;
    const text=String(data.get('text') || '').trim();
    const tone=data.get('tone')||'';
    const signature=JSON.stringify([text,form.dataset.tableKey,tone]);
    const requestId=nightSubmission?.signature===signature?nightSubmission.requestId:crypto.randomUUID();
    nightSubmission={signature,requestId,busy:true};
    const button=form.querySelector('[type="submit"]');
    button.disabled=true;button.setAttribute('aria-busy','true');
    let failed=false;
    try{
      await nightTable({operation:'leave',text,...(tone?{tone}:{}),requestId,tableKey:form.dataset.tableKey,website:String(data.get('website') || '')});
      const current=document.querySelector('[data-form="night-note"]');
      const draft=current?.elements.text;
      if(draft?.value.trim()===text){draft.value='';pendingNightDraft='';document.querySelector('#night-count').textContent='0 / 160';}
      nightSubmission=null;
      document.dispatchEvent(new Event('noted'));
      nightStatus=lang==='en'?'Your note is at the table. It will appear after review.':'Notun masada. Kontrol edildikten sonra herkes görecek.';
    }catch(error){failed=true;nightSubmission.busy=false;nightStatus=backendErrorMessage(error,lang);}
    const status=document.querySelector('.night-form-status');
    if(status){status.textContent=nightStatus;status.classList.toggle('has-error',failed);}
    const currentButton=document.querySelector('[data-form="night-note"] [type="submit"]');
    if(currentButton){currentButton.disabled=false;currentButton.removeAttribute('aria-busy');}
    return;
  }
  if(form.dataset.form==='comment'){
    const name=String(data.get('name')||'').trim(),text=String(data.get('text')||'').trim();
    if(backendEnabled()) {
      if(!user){showAccount();return;}
      const button=form.querySelector('[type="submit"]');if(button.disabled)return;button.disabled=true;
      const revision=viewRevision,uid=user.uid;
      button.setAttribute('aria-busy','true');button.innerHTML='<span class="button-spinner" aria-hidden="true"></span> '+(lang==='en'?'Reviewing your note…':'Sözün değerlendiriliyor…');
      const signature=JSON.stringify([name,text,form.dataset.id,form.dataset.tableKey]);
      if(form.dataset.signature!==signature){form.dataset.requestId=crypto.randomUUID();form.dataset.signature=signature;}
      const requestId=form.dataset.requestId;
      try {
        const result=await submitComment({artId:form.dataset.id,name,text,requestId,...(form.dataset.id==='table'?{tableKey:form.dataset.tableKey}:{})});
        if(user?.uid!==uid)return;
        if(result.status==='approved') {
          if(sameView(revision,uid)){
            if(form.dataset.id==='table')closeDialog(document.querySelector('#detail-dialog'));else showArt(form.dataset.id);
            toast(lang==='en'?'Your note is now at the table.':'Sözün masaya ulaştı ve yerini aldı.');
          }
          // Approval is already committed. A failed list refresh must not turn
          // success into a submission error or leave the Night Table modal open.
          try{await refreshPublic(form.dataset.id);}catch{}
        } else if(result.status==='rejected') {
          if(sameView(revision,uid))toast(SOFRA_SHH,'sofra-shh');
        } else {
          if(!remotePending.some(c=>c.id===result.id))remotePending.push({id:result.id,artId:form.dataset.id,name,text,status:'pending'});
          if(sameView(revision,uid)){form.dataset.id==='table'?showTable():showArt(form.dataset.id);toast(lang==='en'?'Your note will appear here once approved.':'Sözün masaya ulaştı. Onaydan sonra burada görünecek.');}
        }
      } catch(error){
        if(sameView(revision,uid))toast(backendErrorMessage(error,lang));
      } finally {
        if(button.isConnected){button.disabled=false;button.removeAttribute('aria-busy');button.innerHTML=(lang==='en'?'Leave at the table':'Sofraya bırak')+' '+icon('send');}
      }
      return;
    }
    const check=checkComment({name,text,artId:form.dataset.id,previous:demo.comments,lastSubmitted});
    if(check==='invalid'){toast(lang==='en'?'Enter a nickname and a comment of 1–500 characters.':'Bir takma ad ve 1–500 karakterlik bir yorum yazabilirsin.');return;}
    if(check==='duplicate'){toast(lang==='en'?'You already left this comment here.':'Bu yorumu bu sohbete zaten bıraktın.');return;}
    if(check==='rate-limit'){toast(lang==='en'?'Wait 20 seconds and try again.':'Biraz hızlı ilerliyoruz. 20 saniye bekleyip yeniden dene.');return;}
    const artId=form.dataset.id;if(artId!=='table'&&!artworks.some(a=>a.id===artId))return;
    demo.comments.push({id:crypto.randomUUID(),name,text,artId,status:'pending'});demo.comments=demo.comments.slice(-40);lastSubmitted=Date.now();
    try{sessionStorage.setItem('sofra-nickname',name);}catch{}
    persist();if(artId==='table')showTable();else showArt(artId);toast(lang==='en'?'Your note was saved privately on this device.':'Notun bu cihazda sana özel saklandı.');
  }
  if(form.dataset.form==='upload' && backendEnabled()) {
    if(!isAdmin()){showAccount();return;}
    if(uploadBusy)return;
    const file=data.get('image');
    if(!file || typeof file==='string')return;
    const uid=user.uid,revision=viewRevision;
    const fileKey=`${file.name}:${file.size}:${file.lastModified || 0}`;
    if(!pendingUpload || pendingUpload.fileKey!==fileKey || pendingUpload.uid!==uid) {
      pendingUpload={
        fileKey,
        uid,
        uploadId:(typeof crypto!=='undefined'&&crypto.randomUUID)?crypto.randomUUID():null
      };
    }
    const currentUploadId=pendingUpload.uploadId;
    uploadBusy=true;
    const setBusy=busy=>{
      const f=document.querySelector('[data-form="upload"]');if(!f)return;
      const button=f.querySelector('[type="submit"]');button.disabled=busy;button.setAttribute('aria-busy',String(busy));
      button.innerHTML=busy?'<span class="button-spinner" aria-hidden="true"></span> Yükleniyor…':'Yükle ve eser bilgilerini yaz →';
      f.querySelector('[type="file"]').disabled=busy;
    };
    setBusy(true);
    try {
      const result=await uploadArtwork(file,currentUploadId);
      if(user?.uid!==uid)return;
      pendingUpload=null;
      if(sameView(revision,uid)){
        selectedAsset=result.id;artworkId=null;artworkEditor=null;
      }
      if(sameView(revision,uid) && isAdmin() && document.querySelector('#admin-dialog[open]')){await showAdmin('gallery',true);toast('Görselin güvenle yüklendi ve seçildi. Bilgileri doldurup hemen paylaşabilirsin.');}
    }
    catch(error){if(user?.uid===uid)toast(backendErrorMessage(error,lang));}
    finally {uploadBusy=false;setBusy(false);}
  }
  if(form.dataset.form==='artwork'){
    if(!isAdmin())return;
    rememberEditor();const revision=viewRevision,uid=user.uid;
    const makeDaily=e.submitter?.name==='publishDaily';
    const shouldPublish=e.submitter?.name==='publish' || makeDaily;
    const buttons=[...form.querySelectorAll('[type="submit"]')];buttons.forEach(b=>b.disabled=true);
    try{const result=await manageContent({operation:shouldPublish?'publishArtwork':'saveArtwork',...(form.dataset.id?{id:form.dataset.id}:{}),version:Number(form.dataset.version),artwork:artworkEditor});
      if(user?.uid!==uid)return;
      if(sameView(revision,uid)){artworkId=result.id;artworkEditor=null;}
      let dailyNotice=result.status==='published'?'Eser galeriye yayınlandı.':'Eser taslağı kaydedildi.';
      if(makeDaily && result.status==='published'){
        await new Promise(resolve=>setTimeout(resolve,600));
        if(user?.uid!==uid)return;
        const base=adminSnapshot?.daily || adminSnapshot?.legacyDaily || getDaily();
        const nextDaily={quote:String(base.quote||daily.quote).trim(),question:String(base.question||defaultQuestion).trim(),artwork:result.id,songTitle:String(base.songTitle||daily.songTitle).trim()};
        if(base.quoteEn && String(base.quoteEn).trim())nextDaily.quoteEn=String(base.quoteEn).trim();
        if(base.questionEn && String(base.questionEn).trim())nextDaily.questionEn=String(base.questionEn).trim();
        const track=spotifyTrackUrl(base.spotifyUrl||'');
        if(track)nextDaily.spotifyUrl=track;
        try{
          await manageContent({operation:'publishDaily',daily:nextDaily,version:Number(adminSnapshot?.version||0)});
          dailyNotice='Eser galeriye yayınlandı ve Günün Eseri olarak seçildi.';
        }catch{
          dailyNotice='Eser galeriye yayınlandı; ancak Günün Eseri güncellenemedi. Günün sofrası sekmesinden seçebilirsin.';
        }
      }
      await refreshOpenAdmin(revision,uid);await refreshPublic('table',true);toast(dailyNotice);
    }catch(error){toast(backendErrorMessage(error,lang));buttons.forEach(b=>b.disabled=false);}
  }
  if(form.dataset.form==='daily'){
    if(!isAdmin())return;
    const value=Object.fromEntries(['quote','quoteEn','question','questionEn','artwork','songTitle','spotifyUrl'].map(k=>[k,String(data.get(k)||'').trim()]));
    if(!value.quoteEn)delete value.quoteEn;
    if(!value.questionEn)delete value.questionEn;
    if(value.spotifyUrl && e.submitter?.name!=='unschedule'){
      const track=spotifyTrackUrl(value.spotifyUrl);
      if(!track){toast('Yalnızca tek bir Spotify şarkısının bağlantısını ekleyebilirsin.');form.elements.spotifyUrl.focus();return;}
      value.spotifyUrl=track;
    }
    const date=form.dataset.date || null;
    const operation=e.submitter?.name==='unschedule'?'unschedulePackage':date?(e.submitter?.name==='publish'?'schedulePackage':'savePackage'):(e.submitter?.name==='publish'?'publishDaily':'saveDaily');
    const revision=viewRevision,uid=user.uid;
    const buttons=[...form.querySelectorAll('[type="submit"]')];buttons.forEach(b=>b.disabled=true);
    try{
      await manageContent({operation,...(operation==='unschedulePackage'?{}:{daily:value}),version:Number(form.dataset.version),...(date?{date}:{})});
      if(user?.uid!==uid)return;
      if(sameView(revision,uid))adminEditor=null;
      await refreshOpenAdmin(revision,uid);await refreshPublic('table',true);
      toast(operation==='schedulePackage'?'Günün sofrası için yayın planlandı.':operation==='unschedulePackage'?'Yayın planı kaldırıldı.':operation==='publishDaily'?'Günün sofrası yayınlandı.':'Taslağın kaydedildi.');
    }catch(error){toast(backendErrorMessage(error,lang));buttons.forEach(b=>b.disabled=false);}
  }

});

function resetInitialPosition(){
  if(/^#(fincan|fener|cay|baloncuk|arkadas|tesekkur)$/.test(location.hash))return;
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  const navType=performance.getEntriesByType?.('navigation')?.[0]?.type;
  const isArtHash=/^#(?:eser|art)-([a-zA-Z0-9_-]+)$/.test(location.hash);
  if(location.hash==='#anasayfa' || (navType==='reload' && location.hash && !isArtHash)){
    history.replaceState(null,'',location.pathname+location.search);
  }
  if(!isArtHash && (navType==='reload' || location.hash==='#anasayfa'))window.scrollTo(0,0);
}
function handleHash(){
  if(location.hash==='#anasayfa'){
    history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo({top:0,behavior:'smooth'});
  }
  const match=location.hash.match(/^#(?:eser|art)-([a-zA-Z0-9_-]+)$/);
  if(match){showArt(match[1]);return;}
  // Back/forward away from a shared artwork must also dismiss its modal.
  // Invalidate any artwork request still in flight before it can reopen it.
  viewRevision++;
  const detail=document.querySelector('#detail-dialog[open]');
  if(currentArtId && detail)closeDialog(detail);
}
window.addEventListener('hashchange',handleHash);
// Request-time server resolution also works when the site was closed at midnight.
setInterval(()=>{if(dayKey()!==displayedDay){if(backendEnabled())refreshPublic('table',true,publishedTable).catch(()=>{});else{displayedDay=dayKey();render();}}},60000);

document.addEventListener('visibilitychange',()=>{
  document.title=document.hidden?(lang==='en'?'A candle is burning…':'Mum yanıyor…'):siteTitle();
  if(!document.hidden && publicRequest)refreshPublic('table',true,publishedTable).catch(()=>{});
});
document.addEventListener('input',event=>{
  if(!event.target.matches('[data-form="night-note"] textarea'))return;
  document.querySelector('#night-count').textContent=`${event.target.value.length} / 160`;
});
const mobileScreen=matchMedia('(max-width:760px)');
mobileScreen.addEventListener('change',()=>document.body.classList.remove('header-away','header-scrolled'));
let lastScroll=0,scrollAt=-Infinity;
function afterScroll(){
  return new Promise(resolve=>{
    const check=()=>{
      const left=200-(performance.now()-scrollAt);
      if(left>0)setTimeout(check,left);
      else resolve();
    };
    check();
  });
}
window.addEventListener('scroll',()=>{
  scrollAt=performance.now();
  if(mobileScreen.matches)return;
  const y=window.scrollY;
  if(Math.abs(y-lastScroll)<8 && y>24)return;
  document.body.classList.toggle('header-away',y>140 && y>lastScroll);
  document.body.classList.toggle('header-scrolled',y>24);
  lastScroll=y;
},{passive:true});
resetInitialPosition();
// The Turkish first visit already has the complete public template in the response.
const shellButtons=document.querySelectorAll('#app [data-shell-button]');
if(shellButtons.length && lang==='tr' && !visits.length && !pendingNightDraft && backendEnabled() && new Date().getHours()!==0){
  for(const button of shellButtons){button.disabled=false;button.removeAttribute('data-shell-button')}
  document.querySelector('a.hero-date').textContent=todayDate()+' · Gece No. '+nightNumber(displayedDay);
  syncAccountUI();syncAmbience();renderTable();prepareGallery();imageLoading.refresh();
  document.dispatchEvent(new Event('sofra-render'));
}else render(lang==='tr');
renderPlayer();handleHash();
// Fetch the small public feed before the first scroll. Defer DOM updates during gestures.
async function loadFirstDaily(){
  if(backendEnabled())import('./rituals.js').then(m=>m.startRituals(visitorId)).catch(()=>{});

  refreshPublic('table',true,publishedTable).then(()=>{

    if(!document.querySelector('dialog[open]'))handleHash();
  }).catch(()=>{
    window.addEventListener('online',loadFirstDaily,{once:true});
    const preview=document.querySelector('#table-preview');
    if(!preview || remoteComments.has('table'))return;
    const message=document.createElement('p'),retry=document.createElement('button');
    message.role='status';
    message.textContent=lang==='en'?'Live notes could not be loaded.':'Canlı notlar şu an yüklenemedi.';
    retry.textContent=lang==='en'?'Try again':'Tekrar dene';
    retry.onclick=()=>{retry.disabled=true;loadFirstDaily()};
    preview.removeAttribute('aria-busy');
    preview.replaceChildren(message,retry);
  });
}
// The museum is far below the first screen. Avoid competing with the hero or Auth.
const galleryObserver=new IntersectionObserver(entries=>{
  if(!entries.some(e=>e.isIntersecting))return;
  galleryObserver.disconnect();
  loadMuseum().catch(()=>toast(ui('Müze seçkisi yüklenemedi.','Could not load the museum collection.')));
},{rootMargin:'1500px 0px'});
function watchGallery(){
  galleryObserver.disconnect();
  if(!museum.length)galleryObserver.observe(document.querySelector('#kutuphane'));
}
// Lay out a section at a time between interactions, before a fast swipe
// could force an entire offscreen gallery into one frame.
async function prepareSections(){
  if(!matchMedia('(max-width:479px)').matches || !CSS.supports('content-visibility','auto'))return;
  for(const section of document.querySelectorAll('#gece-masasi, #kesfet, #kutuphane, #okuma, #dukkan')){
    if('requestIdleCallback' in window)await new Promise(resolve=>requestIdleCallback(resolve));
    await afterScroll();
    if(!section.isConnected)return;
    section.classList.add('layout-ready');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
}
watchGallery();
prepareSections();
document.addEventListener('sofra-render',prepareSections);
document.addEventListener('sofra-render',watchGallery);
loadFirstDaily();

// Restore and track Auth independently of gallery/player rendering.
observeSession(next => {
  const previousUser=user;
  if(previousUser?.uid!==next.user?.uid){remotePending=[];adminSnapshot=null;adminEditor=null;artworkEditor=null;artworkId=null;selectedAsset=null;lastDeletedAsset=null;pendingUpload=null;aiBusy=null;aiBusyContext=null;aiDraft=null;aiTicket++;dashboardRequest++;viewRevision++;}
  if(previousUser && previousUser.uid!==next.user?.uid){
    const detail=document.querySelector('#detail-dialog[open] .comment-form')?.closest('dialog');
    if(detail)closeDialog(detail);
  }
  session = next; user = next.user;
  syncAccountUI();
  if (document.querySelector('#account-dialog[open]')?.dataset.view==='account' && !authBusy) {
    if(user && !previousUser)returnAfterSignIn();else showAccount();
  }
}, code => {console.warn('Sofra session verification',code);toast('Oturum yetkisi doğrulanamadı. Yönetim işlemleri kapalı.');})
  .catch(() => {
    session = { user: null, admin: false, providerId: null, loading: false, error: 'AUTH_UNAVAILABLE' };
    user = null; syncAccountUI();
    if(document.querySelector('#account-dialog[open]')?.dataset.view==='account')showAccount();
    toast(ui('Oturum bilgileri yüklenemedi. Siteyi misafir olarak gezebilirsin.','Could not load your session. You can browse as a guest.'));
  });

 document.addEventListener('change',e=>{
  if(e.target.dataset.control==='package-date'){viewRevision++;rememberEditor();adminDate=e.target.value || null;adminEditor=null;showAdmin('daily',true);}
  if(e.target.dataset.control==='comment-status'){commentStatus=e.target.value;showAdmin('comments',true);}
 });
