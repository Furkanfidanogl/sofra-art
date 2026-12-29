import {moods,readings} from './content.js';
import {escapeHTML as esc} from './demo-store.js';
import {imageSource,imageAttributes} from './responsive-image.js';
import {icon} from './icons.js';
import {t,localizeMood,localizeArtwork,localizeReading,localizeDaily} from './i18n.js';
import {shop,productCards,nightForm} from './night-design.js';

const brand='<span class="brand-word">Sofra <i>Art</i></span>';
const pinterest='https://tr.pinterest.com/SofraVibes/';
const socialX='https://x.com/sofrart';
// Keep far-away covers out of the initial request queue, with a no-script equivalent.
const deferCover=html=>`<template>${html}</template><noscript>${html}</noscript>`;

export function pageTemplate({d,art,account,dateLabel,night='001',greeting='',returning='',renewed=false,late=false,tableKey='legacy',savedOnly=false,savedCount=0,currentMood='all',backend=false,lang='tr',defaultQuestion='Bugün sana iyi gelen küçücük şey neydi?'}) {
  const en=lang==='en', tx=t(lang);
  const copy=(tr,english)=>en?english:tr;
  const ld=localizeDaily(d,lang);
  const acctLabel=!account.loading && en && account.label==='İçeri buyur'?tx.accountEnter:account.label;
  return `
    <header class="site-header"><div class="wrap header-inner">
      <a class="brand" href="#anasayfa" aria-label="${esc(tx.homeAria)}">${brand}</a>
      <nav id="primary-nav" class="nav" aria-label="${esc(tx.navAria)}">
        <a href="#bu-gece">${copy('Bugün','Today')}</a><a href="#oyuncaklar">${copy('Oyuncaklar','Toys')}</a><a href="#izleme">${copy('İzleme Odası','Watch')}</a><a href="#kutuphane">${copy('Kütüphane','Library')}</a><a href="#dukkan">${copy('Dükkân','Shop')}</a>
        <a href="#gece-masasi">${esc(tx.navNight)}</a><a href="#okuma">${copy('Okuma Odası','Reading')}</a><a href="/gece/">${copy('Arşiv','Archive')}</a><a href="/defter/">${copy('Defter','Journal')}</a><a href="#kesfet">${copy('Keşfet','Explore')}</a><a href="/mektup/">${copy('Mektup','Letter')}</a><a href="/duvar/">${copy('Duvar kâğıtları','Wallpapers')}</a>
      </nav>
      <div class="header-actions"><span class="light-slot" aria-hidden="true"></span>
        <button class="ambience-toggle" data-action="ambience" aria-pressed="false">${copy('Sessiz','Quiet')}</button>
        <button class="lang-toggle" data-action="lang" aria-label="TR / EN · ${en?'Switch to Turkish':'İngilizceye geç'}"><span class="${!en?'active':''}">TR</span><span aria-hidden="true">/</span><span class="${en?'active':''}">EN</span></button>
        <a class="streak" href="/defter/" aria-label="${copy('Gece Defterim','Night journal')}"><svg viewBox="0 0 24 24" width="18" height="22" aria-hidden="true"><path fill="currentColor" d="M12 1q-7 9 0 10 6-1 0-10M8 12h8v9H8zM5 22h14v1H5z"/></svg><span data-streak></span></a>
        <button class="btn login-button" data-action="account" aria-busy="${account.loading}" ${account.loading?`disabled aria-label="${esc(tx.accountLoadingAria)}"`:''}>${icon('user')}<span class="account-label ${account.loading?'account-label-loading':''}">${esc(acctLabel)}</span></button>
        <button class="icon-button mobile-menu" data-action="menu" aria-controls="primary-nav" aria-label="${esc(tx.menuOpenAria)}" aria-expanded="false">${icon('menu')} <span>${copy('Menü','Menu')}</span></button>
      </div>
    </div></header>
    <main id="anasayfa">
      <section class="hero" aria-labelledby="sofra-title">
        <picture><source type="image/avif" media="(max-width: 680px)" srcset="/images/night/hero-mobile.avif"><source type="image/avif" srcset="/images/night/hero.avif"><source media="(max-width: 680px)" srcset="/images/night/hero-mobile.webp"><img src="/images/night/hero.webp" alt="${copy('Marmaris koyuna bakan pencerede kahve, kitap ve mum','Coffee, book and candle at a window overlooking Marmaris Bay')}" fetchpriority="high" width="1024" height="508"><i class="flame"></i><button data-sky></button><span class="flies"></span></picture>
        <div class="hero-content">
          <a hidden data-solstice href="/en-uzun-gece/">${copy("Yılın en uzun gecesi. Kimse acele etmesin.","The longest night. Take your time.")} ↗</a><div><a href="/gece/" class="hero-date" hidden>${esc(dateLabel)} · ${copy('Gece No.','Night No.')} ${esc(night)}</a><span class="hero-date" data-phase-label hidden></span></div>
          ${greeting?`<p class="hero-greeting">${esc(greeting)}</p>`:''}
          <p class="salute"></p><h1 id="sofra-title">
            <span data-title="welcome">${copy('Hoş geldin. <em>Pencereyi aç.</em>','Welcome. <em>Open the window.</em>')}</span>
            <span data-title="day">${copy('Günaydın. <em>Pencereyi aç.</em>','Good morning. <em>Open the window.</em>')}</span>
            <span data-title="dusk">${copy('Biraz dur. <em>Mumu yak.</em>','Pause a little. <em>Light the candle.</em>')}</span>
            <span data-title="midnight">${copy('Uyuyamadın mı? <em>Gel otur.</em>','Can’t sleep? <em>Come sit down.</em>')}</span>
          </h1>
          <p class="hero-description">${copy('Bir fincan, bir eser, bir&nbsp;tebessüm. Beş dakikan yeter.','A cup, a work of art, a smile. Five minutes are enough.')}</p>
          ${returning?`<p class="hero-quiet-note">${esc(returning)}</p>`:''}
          ${renewed?`<p class="hero-quiet-note">${copy('Yeni günün ilk dakikaları. Sofra yenilendi.','A new day has just begun. The table is set again.')}</p>`:''}
          <div class="hero-buttons"><button class="btn btn-primary" data-light-candle aria-pressed="false">${copy('Mumu yak','Light the candle')}</button><button class="btn btn-ghost" data-balloon>${copy('Sürpriz balon bırak','Release a surprise')}</button></div>
        </div>
        <a class="night-scroll" href="#bu-gece" aria-label="${copy('Günün sofrasına git','Go to tonight’s table')}"></a>
      </section>
      <button data-midnight hidden>${copy("Gece yarısı odası açık. Sadece 04:00’e kadar.","The midnight room is open until 04:00.")} ↗</button>
      <section id="bu-gece" class="night-block daily-section">
        <span id="gunun-dozu" class="legacy-anchor" aria-hidden="true"></span>
        <div class="section-heading"><div><span class="eyebrow">${copy('Günün sofrası','Today’s table')}</span><h2>${copy('Bugün sofrada','On the table today')}</h2><p>${copy('Bir söze, bir şarkıya, bir esere zaman ayır.','Take a moment with a thought, a song and an artwork.')}</p></div></div>
        <div class="daily-strip">
          ${dailyCards(d,art,lang)}
        </div>
      </section>
      <section id="gece-masasi" class="night-section night-block">
        <div class="section-heading"><div><span class="eyebrow">${esc(tx.nightTitle)}</span><h2>${copy('Adını yazmadan bir cümle bırak','Leave a sentence without your name')}</h2><p>${copy('Herkes okur, kimse bilmez kim yazdı. Notlar yayınlanmadan önce kontrol edilir.','Your note will appear without a name after review.')}</p></div></div>
        <div class="night-board"><div class="night-question"><span class="eyebrow">${copy('Günün sorusu','Today’s question')}</span><h3>${esc(ld.question || defaultQuestion)}</h3>${nightForm(lang,tableKey,backend)}</div><div class="night-comments" id="table-preview"></div></div>
        ${backend?`<div class="rituals"><span data-awake></span><button data-ritual="ticket">${copy('Gece biletini al','Get a night ticket')}</button><button hidden data-ritual="sunday">${copy('Birlikte mum yak','Light a candle together')}</button></div>`:''}
      </section>
      <section id="kesfet" class="quiz-section night-block" aria-label="${esc(tx.quizAria)}"><span id="ruh-hali" class="legacy-anchor" aria-hidden="true"></span><div class="quiz-copy"><span class="eyebrow">${copy('Kendini keşfet','Discover your mood')}</span><h2>${copy('Bu gece nasılsın?','How are you tonight?')}</h2><p>${copy('Üç soru, bir dakika. Sana bu geceye uygun bir eser, bir şarkı ve bir cümle seçelim.','Three questions, one minute. Find an artwork, a song and a thought for tonight.')}</p><button class="btn btn-primary" data-action="quiz">${copy('Başla','Begin')} ${icon('arrow')}</button> <a class="btn btn-ghost" href="/karakter/">${copy('Gece karakterin','Night character')} ↗</a></div><div class="quiz-night-image">${deferCover(`<img src="/images/night/compass.webp" loading="lazy" decoding="async" alt="${copy('Mum ışığında pusula ve sıcak bir fincan çay','A compass and a steaming cup of tea by candlelight')}">`)}</div></section>
      <section id="kutuphane" class="library night-block"><div class="section-heading"><div><span class="eyebrow">${esc(tx.libraryEyebrow)}</span><h2>${copy('Gece bakılmak için seçilmiş eserler','Art selected for the night')}</h2><p>${copy('Her birinin yanında kısa bir bakış notu var. Birini seç, bir dakika kal.','Each has a brief reflection. Pick one and stay a minute.')}</p></div><button class="saved-filter ${savedOnly?'active':''}" data-action="saved">${icon('bookmark')} ${esc(tx.savedFilter)} <span id="saved-count">${savedCount}</span></button></div>
        <div class="rooms" role="group" aria-label="${esc(tx.roomsAria)}">${moods.map(raw=>{const m=localizeMood(raw,lang);return `<button class="room-button ${currentMood===m.id?'selected':''}" data-action="filter" data-id="${m.id}" aria-pressed="${currentMood===m.id}">${esc(m.label)}</button>`;}).join('')}</div>
        <div class="gallery-grid" id="gallery"></div><div class="gallery-bottom"><button class="btn btn-ghost" data-action="library-more">${copy('Kütüphanede biraz daha kal','Stay a little longer')}</button></div>
      </section>
      <section id="okuma" class="reading-section night-block"><div class="section-heading"><div><span class="eyebrow">${copy('Okuma Odası','Reading Room')}</span><h2>${copy('Bir çay demlenene kadar','While the tea steeps')}</h2><p>${copy('Kısa, yavaş, insanı biraz hafifleten yazılar.','Short, slow reads to leave you a little lighter.')}</p><a href="/oku/gece-uc/#cay">${copy('Çay sayacını aç','Tea timer')} ↗</a></div></div>
        <div class="reading-grid">${readings.map(raw=>{const r=localizeReading(raw,lang);return `<a class="reading-card" href="/oku/${esc(r.slug)}/"><span class="reading-cover">${deferCover(`<img src="${esc(imageSource(r.image))}" ${imageAttributes(r.image,'(max-width: 680px) 90vw, 30vw')} alt="${esc(r.title)}" width="840" height="560" loading="lazy" decoding="async">`)}</span><div><span class="eyebrow">${esc(r.time)} ${copy('okuma','read')}</span><h3>${esc(r.title)}</h3><p>${esc(r.intro)}</p><span class="text-link">${copy('Kapıyı aç','Open the door')} ${icon('arrow')}</span></div></a>`;}).join('')}</div><a class="section-link" href="/oku/">${copy('Tüm yazılar','All essays')} ${icon('arrow')}</a>
      </section>
      <section id="dukkan" class="night-block"><div class="section-heading"><div><span class="eyebrow">${copy('Sofra Dükkânı','Sofra Shop')}</span><h2>${copy('Sofradan evine','Take the night with you')}</h2><p>${copy('Sofra’nın ruhunu taşıyan basılabilir posterler ve hediyeler. Satışlar siteyi ayakta tutuyor.','Printable posters and gifts from Sofra. Each purchase helps keep the site running.')}</p></div></div><div class="shop-grid">${productCards(lang)}</div><a class="section-link" href="${shop}/" target="_blank" rel="noopener noreferrer">${copy('Tüm ürünler','All products')} ${icon('arrow')}</a></section>
    </main>
    <footer class="wrap site-footer"><div class="footer-brand"><a href="#anasayfa" class="brand" aria-label="Sofra Art · ${esc(tx.backToTopAria)}">${brand}</a><p>${copy('Marmaris’ten bir fincanlık mola.','A coffee break from Marmaris.')}</p></div><div><div class="footer-links"><a href="/defter/">${copy('Gece Defterim','Night journal')}</a><a href="/gokyuzu/">${copy('Gökyüzü','Night sky')}</a><a href="/duvar/">${copy('Duvar kâğıtları','Wallpapers')}</a><a href="/mektup/">${copy('Geleceğe mektup','Future letter')}</a><a href="/ses/">${copy('Ses Odası','Sound room')}</a><a href="/hayat/">${copy('Hayatın kaç gece?','How many nights?')}</a><a href="/en-uzun-gece/">${copy('En Uzun Gece','The longest night')}</a><button data-window>${copy('Başka bir pencere aç','Open another window')}</button></div><div class="footer-links"><a href="/hakkinda/">${esc(tx.footerAbout)}</a><a href="/iletisim/">${copy('İletişim','Contact')}</a><a href="/oku/">${copy('Okuma Odası','Reading Room')}</a><a href="${shop}/" target="_blank" rel="noopener noreferrer">${copy('Sofra Dükkânı','Sofra Shop')} ${icon('arrow')}</a><a href="${pinterest}" target="_blank" rel="noopener noreferrer">Pinterest ${icon('arrow')}</a><a href="${socialX}" target="_blank" rel="noopener noreferrer">X ${icon('arrow')}</a></div><p class="footer-bottom">© 2026 Sofra Art · <a href="/gizlilik/">${copy('Gizlilik','Privacy')}</a> · <button data-action="spotify-settings">${esc(tx.footerMusic)}</button></p>${late?`<p class="footer-bottom">${copy('Geç oldu. Bu sayfa yarın da burada olacak.','It’s late. This page will still be here tomorrow.')}</p>`:''}</div></footer>`;
}

export function dailyCards(d,art,lang) {
  const tx=t(lang), copy=(tr,en)=>lang==='en'?en:tr;
  const ld=localizeDaily(d,lang), la=localizeArtwork(art,lang);
  return `          <article class="daily-item daily-thought"><span class="eyebrow daily-label">${icon('star')} ${copy('Günün sözü','Today’s thought')}</span><blockquote class="daily-quote">“${esc(ld.quote)}”</blockquote><span class="daily-credit">${esc(ld.quoteCredit || tx.quoteCreditDefault)}</span><div class="daily-quote-footer"><button class="quote-share" data-action="share-quote">${icon('share')} ${copy('Kartı indir','Download the card')}</button><button class="quote-share" data-action="copy-quote">${copy('Sözü kopyala','Copy the quote')}</button><a class="quote-share" href="https://pinterest.com/pin/create/button/?url=https%3A%2F%2Fsofrart.tr%2F&amp;media=https%3A%2F%2Fsofrart.tr%2Fimages%2Fnight%2Fshare-home.jpg&amp;description=${encodeURIComponent(ld.quote)}" target="_blank" rel="noopener noreferrer">${copy('Panoya kaydet','Save to Pinterest')}</a></div></article>
          <article class="daily-item daily-feature"><span class="eyebrow daily-label">${icon('moon')} ${copy('Günün eseri','Today’s artwork')}</span><img class="daily-artwork" src="${esc(imageSource(la.image))}" ${imageAttributes(la.image,'(max-width: 760px) calc(100vw - 72px), (max-width: 1160px) calc(50vw - 58px), 510px')} alt="${esc(la.alt)}" loading="lazy" fetchpriority="low" decoding="async" width="800" height="600" data-sofra-image><div class="feature-caption"><h3>${esc(la.title)}</h3><p class="daily-credit">${esc(la.credit)}</p><p class="feature-note">${esc(la.description || '')}</p><button class="btn btn-ghost" data-action="art" data-id="${esc(la.id)}" ${!la.id?'disabled':''}>${copy('Yakından bak','Look closer')} ${icon('arrow')}</button></div></article>
          <article class="daily-item daily-music"><span class="eyebrow daily-label">${icon('sound')} ${copy('Günün şarkısı','Today’s song')}</span><h3>${esc(ld.songTitle)}</h3><p class="daily-credit">${esc(ld.spotifyUrl?tx.songSpotifySub:ld.songArtist)}</p><p><strong>${copy('Neden bu şarkı?','Why this song?')}</strong> ${copy('Arka planda kalıp odaya eşlik etmesi için. Hazır olduğunda dinle.','Something to keep the room company. Listen when you’re ready.')}</p><button class="btn btn-ghost" data-action="listen">${copy('Dinle','Listen')} ${icon('play')}</button></article>
`;
}
