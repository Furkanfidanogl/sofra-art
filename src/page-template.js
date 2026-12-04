import {moods,readings} from './content.js';
import {escapeHTML as esc} from './demo-store.js';
import {imageSource,imageAttributes,HERO_SIZES} from './responsive-image.js';
import {icon,brand} from './icons.js';
import {t,localizeMood,localizeArtwork,localizeReading,localizeDaily} from './i18n.js';

const pinterestUrl = 'https://tr.pinterest.com/SofraVibes/';
const etsyShopUrl = 'https://www.etsy.com/shop/SofraLabs';
const xUrl = 'https://x.com/sofrart';

export function pageTemplate({d,art,account,dateLabel,playing=false,savedOnly=false,savedCount=0,currentMood='all',backend=false,dailyLoading=false,lang='tr',defaultQuestion='Bugün sana iyi gelen küçücük şey neydi?'}){
  const tx=t(lang);
  const ld=localizeDaily(d,lang);
  const la=localizeArtwork(art,lang);
  const acctLabel=!account.loading && lang==='en' && account.label==='İçeri buyur'?tx.accountEnter:account.label;
  return `
    <header class="site-header"><div class="wrap header-inner">
      <a class="brand" href="#anasayfa" aria-label="${esc(tx.homeAria)}">${brand}</a>
      <nav class="nav" aria-label="${esc(tx.navAria)}">
        <a href="#anasayfa" class="active">${esc(tx.navDaily)}</a><a href="#gece-masasi">${esc(tx.navNight)}</a><a href="#kutuphane">${esc(tx.navLibrary)}</a>
      </nav>
      <div class="header-actions"><button class="lang-toggle" data-action="lang" aria-label="${lang==='en'?'Türkçe sürüme geç':'Switch to English'}"><span class="${lang==='tr'?'active':''}">TR</span><span class="lang-sep" aria-hidden="true">/</span><span class="${lang==='en'?'active':''}">EN</span></button>
      <button class="icon-button" data-action="saved" aria-label="${esc(tx.savedAria)}">${icon('bookmark')}</button>
      <button class="btn login-button" data-action="account" aria-busy="${account.loading}" ${account.loading?`disabled aria-label="${esc(tx.accountLoadingAria)}"`:''}>${icon('user')}<span class="account-label ${account.loading?'account-label-loading':''}">${esc(acctLabel)}</span></button>
      <button class="icon-button mobile-menu" data-action="menu" aria-label="${esc(tx.menuOpenAria)}" aria-expanded="false">${icon('menu')}</button></div>
    </div></header>
    <main id="anasayfa" class="wrap">
      <div class="intro-line">
        <span class="intro-right"><i class="dot" aria-hidden="true"></i>${esc(dateLabel)} <span aria-hidden="true">/</span> ${esc(tx.introTag)}</span>
        <a class="intro-pinterest" href="${pinterestUrl}" target="_blank" rel="noopener noreferrer" aria-label="${esc(tx.pinterestAria)}">Pinterest ${icon('arrow')}</a>
      </div>
      <section class="hero" aria-label="${esc(tx.navDaily)}">
        <img src="${esc(imageSource(la.image))}" ${imageAttributes(la.image,HERO_SIZES)} alt="${esc(la.alt)}" fetchpriority="high" decoding="async" />
        <div class="hero-content"><div class="hero-kicker">${icon('star')} ${esc(tx.heroKicker)}</div>
          <h1>${tx.heroTitleHtml}</h1>
          <p class="hero-description">${esc(tx.heroDesc)}</p>
          <div class="hero-buttons"><a class="btn btn-primary" href="#gece-masasi">${esc(tx.heroCtaPrimary)} ${icon('down')}</a><button class="btn btn-ghost" data-action="random">${esc(tx.heroCtaSurprise)} ${icon('arrow')}</button></div>
          <a class="hero-scroll" href="#gunun-dozu">${icon('down')} ${esc(tx.heroScroll)}</a>
        </div>
        <button class="icon-button hero-art-button" data-action="art" data-id="${la.id}" ${!la.id?'disabled':''} aria-label="${esc(tx.heroArtAria)}">${icon('arrow')}</button>
        <div class="hero-art-caption">${esc(la.title)}<span>${esc(tx.heroArtSub)}</span></div>
      </section>
      <section id="gunun-dozu" class="daily-strip" aria-label="${esc(tx.dailyStripAria)}">
        <div class="daily-item"><span class="eyebrow daily-label">${icon('star')} ${esc(tx.quoteLabel)}</span><p class="daily-quote">“${esc(ld.quote)}”</p><div class="daily-quote-footer"><span class="daily-credit">${esc(ld.quoteCredit || tx.quoteCreditDefault)}</span><button class="quote-share" data-action="share-quote" aria-label="${esc(tx.quoteShareAria)}">${icon('share')} ${esc(tx.quoteShare)}</button></div></div>
        <div class="daily-item"><span class="eyebrow daily-label">${icon('sound')} ${esc(tx.songLabel)}</span><div class="daily-song"><div class="album-disc"><img src="${imageSource('/images/moon-terrace.webp')}" ${imageAttributes('/images/moon-terrace.webp','48px')} alt="${esc(tx.songCoverAlt)}" decoding="async" width="48" height="48" /></div><div><p class="song-title">${dailyLoading?esc(tx.songLoadingTitle):esc(ld.songTitle)}</p><p>${dailyLoading?esc(tx.songLoadingSub):ld.spotifyUrl?esc(tx.songSpotifySub):esc(ld.songArtist)+esc(tx.songLocalSubSuffix)}</p></div><button class="icon-button play-small" data-action="play" ${dailyLoading?'disabled':''} aria-label="${esc(tx.songPlayAria)}">${icon(playing?'pause':'play')}</button></div><span class="daily-credit">${dailyLoading?esc(tx.songLoadingCredit):ld.spotifyUrl?esc(tx.songSpotifyCredit):esc(tx.songLocalCredit)}</span></div>
        <button class="daily-item" ${!la.id?'disabled':''} data-action="art" data-id="${la.id}" style="text-align:left"><span class="eyebrow daily-label">${icon('moon')} ${esc(tx.artLabel)}</span><div class="daily-art"><img src="${esc(imageSource(la.image))}" ${imageAttributes(la.image,'49px')} alt="${esc(la.alt)}" decoding="async" loading="lazy" width="49" height="55" /><span class="daily-art-title">${esc(la.title)}</span>${icon('arrow')}</div><span class="daily-credit">${esc(tx.artCredit)}</span></button>
      </section>
      <section id="gece-masasi" class="night-section">
        <div class="section-heading night-heading"><div><span class="eyebrow"><i class="status-dot"></i> ${esc(tx.nightEyebrow)}</span><h2>${esc(tx.nightTitle)}</h2><p>${esc(tx.nightSub)}</p></div><span class="pill">${icon('moon')} ${esc(tx.nightPill)}</span></div>
        <div class="night-board"><div class="night-question"><span class="eyebrow">${esc(tx.nightPromptEyebrow)}</span><h3>${esc(ld.question || tx.defaultQuestion || defaultQuestion)}</h3><p>${tx.nightPromptDescHtml}</p><div class="small-stamp">${icon('leaf')} ${esc(tx.nightStamp)}</div></div>
        <div class="night-comments"><div id="table-preview"></div><button class="comment-input-trigger" data-action="table"><span>${esc(tx.nightTrigger)}</span>${icon('send')}</button><p class="table-note">${backend?esc(tx.nightNoteBackend):esc(tx.nightNoteDemo)}</p></div></div>
      </section>
      <section id="ruh-hali" class="quiz-section" aria-label="${esc(tx.quizAria)}"><div class="quiz-copy"><span class="eyebrow">${esc(tx.quizEyebrow)}</span><h2>${tx.quizTitleHtml}</h2><p>${tx.quizDescHtml}</p><button class="btn btn-primary" data-action="quiz">${esc(tx.quizCta)} ${icon('arrow')}</button></div><div class="quiz-art"><span class="quiz-spark" aria-hidden="true">✧</span><span class="quiz-tiny-star" aria-hidden="true">✳</span><div class="floating-frame frame-one"><img src="${imageSource('/images/quiet-lake.jpg')}" ${imageAttributes('/images/quiet-lake.jpg','135px')} alt="${esc(tx.quizAltOne)}" loading="lazy" decoding="async" width="117" height="157" /></div><div class="floating-frame frame-two"><img src="${imageSource('/images/moon-terrace.webp')}" ${imageAttributes('/images/moon-terrace.webp','135px')} alt="${esc(tx.quizAltTwo)}" loading="lazy" decoding="async" width="135" height="180" /></div><div class="floating-frame frame-three"><img src="${imageSource('/images/wanderer.webp')}" ${imageAttributes('/images/wanderer.webp','135px')} alt="${esc(tx.quizAltThree)}" loading="lazy" decoding="async" width="117" height="157" /></div></div></section>
      <section id="kutuphane" class="library"><div class="section-heading"><div><span class="eyebrow">${esc(tx.libraryEyebrow)}</span><h2>${esc(tx.libraryTitle)}</h2><p>${esc(tx.librarySub)}</p></div><button class="saved-filter ${savedOnly?'active':''}" data-action="saved">${icon('bookmark')} ${esc(tx.savedFilter)} <span id="saved-count">${savedCount}</span></button></div>
      <div class="rooms" role="group" aria-label="${esc(tx.roomsAria)}">${moods.map(raw=>{const m=localizeMood(raw,lang);return `<button class="room-button ${currentMood===m.id?'selected':''}" data-action="filter" data-id="${m.id}" aria-pressed="${currentMood===m.id}"><span aria-hidden="true">${m.symbol}</span>${esc(m.label)}</button>`;}).join('')}</div><div class="gallery-grid" id="gallery"></div>
      <div class="gallery-bottom"><span>${icon('leaf')} ${esc(tx.libraryBottomNote)}</span><button class="text-link" data-action="random">${esc(tx.libraryRandom)} ${icon('arrow')}</button></div></section>
      <section id="okuma" class="reading-section"><div class="section-heading"><div><span class="eyebrow">${esc(tx.readingEyebrow)}</span><h2>${esc(tx.readingTitle)}</h2><p>${esc(tx.readingSub)}</p></div><span class="pill">${esc(tx.readingPill)}</span></div>
      <div class="reading-grid">${readings.map((raw,i)=>{const r=localizeReading(raw,lang);return `<a class="reading-card" href="/oku/${esc(r.slug)}/"><div class="reading-category">${esc(r.category)}<span>0${i+1} / ${esc(r.time)}</span></div><h3>${esc(r.title)}</h3><p>${esc(r.intro)}</p><span class="text-link">${esc(tx.readingCta)} ${icon('arrow')}</span></a>`;}).join('')}</div></section>
      <section class="manifesto" aria-label="${esc(tx.manifestoAria)}"><span class="star" aria-hidden="true">✳</span><h2>${tx.manifestoTitleHtml}</h2><p>${tx.manifestoDescHtml}</p></section>
    </main>
    <footer class="wrap site-footer"><div class="footer-brand"><a href="#anasayfa" class="brand" aria-label="${esc(tx.backToTopAria)}">${brand}</a><p>${esc(tx.footerTagline)}</p></div><div><div class="footer-links"><a href="${etsyShopUrl}" target="_blank" rel="noopener noreferrer">${esc(tx.footerShop)} ${icon('arrow')}</a><a href="${pinterestUrl}" target="_blank" rel="noopener noreferrer">Pinterest ${icon('arrow')}</a><a href="${xUrl}" target="_blank" rel="noopener noreferrer">X ${icon('arrow')}</a><button data-action="about">${esc(tx.footerAbout)}</button><a href="/gizlilik/">${esc(tx.footerPrivacy)}</a><button data-action="spotify-settings">${esc(tx.footerMusic)}</button></div><p class="footer-bottom">${esc(tx.footerBottom)}</p></div></footer>`;
}
