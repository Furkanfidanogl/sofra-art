export const LANG_KEY = 'sofra-lang';

export function readLang(storage) {
  try {
    const saved = storage?.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {}
  return 'tr';
}

export function saveLang(storage, lang) {
  try {
    storage?.setItem(LANG_KEY, lang === 'en' ? 'en' : 'tr');
  } catch {}
}

const EN_MOODS = {
  longing:'Longing', courage:'Courage',
  all: 'All',
  calm: 'A little calm',
  dream: 'A little dream',
  smile: 'A little smile',
  thought: 'A little thought',
};

const EN_ARTWORKS = {
  "museum-starry": {
    "title": "The Starry Night",
    "tag": "ART SELECTION",
    "alt": "The Starry Night · Vincent van Gogh",
    "credit": "Vincent van Gogh · 1889 · Public domain",
    "description": "Start with the dark cypress, then follow the curves in the sky.",
    "question": "Where does your eye come to rest?"
  },
  "museum-wave": {
    "title": "The Great Wave off Kanagawa",
    "tag": "ART SELECTION",
    "alt": "The Great Wave off Kanagawa · Katsushika Hokusai",
    "credit": "Katsushika Hokusai · c. 1831 · Public domain",
    "description": "The wave seems ready to spill out of the frame. Mount Fuji stays small and still in the distance.",
    "question": "What feels still beneath the wave?"
  },
  "museum-temeraire": {
    "title": "The Fighting Temeraire",
    "tag": "ART SELECTION",
    "alt": "The Fighting Temeraire · J. M. W. Turner",
    "credit": "J. M. W. Turner · 1839 · Public domain",
    "description": "Compare the warm sunset with the pale hull of the ship.",
    "question": "What is worth keeping as you move on?"
  },
  "museum-hay": {
    "title": "The Hay Wain",
    "tag": "ART SELECTION",
    "alt": "The Hay Wain · John Constable",
    "credit": "John Constable · 1821 · Public domain",
    "description": "The reflections in the shallow water almost let you hear the cart moving.",
    "question": "What sound can you almost hear?"
  },
  "museum-lark": {
    "title": "The Song of the Lark",
    "tag": "ART SELECTION",
    "alt": "The Song of the Lark · Jules Breton",
    "credit": "Jules Breton · 1884 · Public domain",
    "description": "Look at the sun just above the fields and the figure listening in the foreground.",
    "question": "What makes you stop and listen?"
  },
  "museum-bath": {
    "title": "The Child’s Bath",
    "tag": "ART SELECTION",
    "alt": "The Child’s Bath · Mary Cassatt",
    "credit": "Mary Cassatt · 1893 · Public domain",
    "description": "Follow the hands down to the basin of water.",
    "question": "Which everyday gesture feels like care?"
  },
  "museum-sisters": {
    "title": "Two Sisters",
    "tag": "ART SELECTION",
    "alt": "Two Sisters · Pierre-Auguste Renoir",
    "credit": "Pierre-Auguste Renoir · 1881 · Public domain",
    "description": "Notice the ribbons against the trees and the river beyond.",
    "question": "Which colour draws you closer?"
  },
  "museum-monk": {
    "title": "The Monk by the Sea",
    "tag": "ART SELECTION",
    "alt": "The Monk by the Sea · Caspar David Friedrich",
    "credit": "Caspar David Friedrich · 1808–1810 · Public domain",
    "description": "How much of the painting does the solitary figure occupy?",
    "question": "What do you hear in this much space?"
  },
  "museum-moonrise": {
    "title": "Moonrise over the Sea",
    "tag": "ART SELECTION",
    "alt": "Moonrise over the Sea · Caspar David Friedrich",
    "credit": "Caspar David Friedrich · 1822 · Public domain",
    "description": "Watch the moon rise beyond the three figures on the shore.",
    "question": "Who would you share this view with?"
  },
  "museum-sunday": {
    "title": "A Sunday Afternoon on the Island of La Grande Jatte",
    "tag": "ART SELECTION",
    "alt": "A Sunday Afternoon on the Island of La Grande Jatte · Georges Seurat",
    "credit": "Georges Seurat · 1884–1886 · Public domain",
    "description": "Step back and watch the dots of colour come together.",
    "question": "Where would you sit on the grass?"
  }
,
  moon: {
    title: 'A chair beneath the moon',
    tag: 'A SURREAL PAUSE',
    alt: 'A full moon and an empty chair on an arched terrace overlooking the sea, surreal oil painting',
    credit: 'Sofra Art · Original artwork created with AI',
    description: 'Some places are not meant to be traveled to, only felt for a moment. The moon is a little too close, and the chair is waiting just for you. You do not need a reason to sit down.',
    question: 'If you sat in this chair, what is the first thought that would cross your mind?',
  },
  lake: {
    title: 'We are in no rush',
    tag: 'QUIET PLACES',
    alt: 'Mountains and a small wooden cabin reflected on a still lake',
    credit: 'Photo selection · Unsplash',
    description: 'There is not a single notification on the water. Spend a few breaths just looking at the lines, colors and reflection. Today, this can be a small escape.',
    question: 'Would you bring a book with you, or a friend?',
  },
  wanderer: {
    title: 'Facing the landscape',
    tag: 'UP CLOSE WITH ART',
    alt: 'Caspar David Friedrich painting of a wanderer looking out over a sea of fog',
    credit: 'Caspar David Friedrich · Wanderer above the Sea of Fog, c. 1818 · Public domain',
    description: 'One person, one landscape, and something left unsaid between them. Because we cannot see the figure’s face, perhaps we see a bit of ourselves. This is Sofra’s personal reading of the work.',
    question: 'Does this landscape feel like solitude to you, or freedom?',
  },
  cat: {
    title: 'Today’s plan: no plan',
    tag: 'A BREAK FROM SERIOUSNESS',
    alt: 'A relaxed, curious cat stretching out comfortably',
    credit: 'Photo selection · Unsplash',
    description: 'A cat who looks completely in charge of life, yet is probably just thinking about the next meal. Today we choose to take productivity advice from them.',
    question: 'How would you describe today’s energy in one word?',
  },
  forest: {
    title: 'One step out of the city',
    tag: 'INTO THE GREEN',
    alt: 'Daylight filtering through tall forest trees',
    credit: 'Photo selection · Unsplash',
    description: 'When everything speaks at once, picture a quiet opening between the trees. A path taken not to arrive somewhere, just to walk.',
    question: 'Is there a corner in your city that lets you breathe?',
  },
  sky: {
    title: 'Look up for a moment',
    tag: 'A NOTE TO THE NIGHT',
    alt: 'A snow-covered mountain peak beneath a starry night sky',
    credit: 'Photo selection · Unsplash',
    description: 'There are so many screens to look at all day that it is easy to forget the sky. Open a small window for yourself tonight. Leave room for things without answers.',
    question: 'Which song does the night remind you of most?',
  },
};

const EN_READINGS = {
  slow: {
    category: 'ROOM FOR YOURSELF',
    title: 'Slowing down is a way of arriving.',
    intro: 'On letting a few minutes pass without filling every gap.',
    time: '3 min',
  },
  look: {
    category: 'LOOKING AT ART',
    title: 'Do we have to understand a painting?',
    intro: 'Sometimes simply looking is a good enough beginning.',
    time: '2 min',
  },
  small: {
    category: 'EVERYDAY LIFE',
    title: 'Taking the side of small things.',
    intro: 'Coffee drunk while still warm, and an unexpected smile.',
    time: '2 min',
  },
};

export const EN_QUIZ_QUESTIONS = [
  {
    title: 'If a door opened right now…',
    options: [
      { text: 'Let it open onto a quiet lakeshore.', mood: 'calm' },
      { text: 'Somewhere gravity barely applies.', mood: 'dream' },
      { text: 'A room where my friends are laughing.', mood: 'smile' },
      { text: 'A sunlit corner filled with books.', mood: 'thought' },
    ],
  },
  {
    title: 'Choose today’s sound.',
    options: [
      { text: 'Wind moving through tall trees.', mood: 'calm' },
      { text: 'A strange melody drifting from far away.', mood: 'dream' },
      { text: 'A laugh I cannot hold back.', mood: 'smile' },
      { text: 'A vinyl record, and a little silence.', mood: 'thought' },
    ],
  },
  {
    title: 'You can bring just one thing.',
    options: [
      { text: 'Nothing at all. Let my hands be free.', mood: 'calm' },
      { text: 'A map that has not been drawn yet.', mood: 'dream' },
      { text: 'A silly little thing I love.', mood: 'smile' },
      { text: 'A book with notes in the margins.', mood: 'thought' },
    ],
  },
];

export const EN_QUIZ_RESULTS = {
  calm: { title: 'Today you are by the lake.', text: 'Less noise, a wider view, an unhurried hour. A quiet corner for yourself could feel just right.', art: 'museum-moonrise' },
  dream: { title: 'Today you are close to the moon.', text: 'You want to see familiar things from a softer angle. Leave a small door ajar for your imagination.', art: 'moon' },
  smile: { title: 'A short break from seriousness.', text: 'A bit of play, a touch of absurdity, a smile for no reason. Pull up a chair for the lighter side of the day.', art: 'museum-sisters' },
  thought: { title: 'Today you are facing the view.', text: 'There is room for questions; you do not need every answer right away. One image, a short read, a quiet moment.', art: 'wanderer' },
};

export const STARTER_NOTES = {
  tr: [
    { name: 'Sofra', text: 'Sabah kahvesini acele etmeden, ekrana bakmadan içebildiğim o ilk on dakika.' },
    { name: 'Deniz', text: 'Akşamüstü pencereden vuran sıcak ışık ve fonda çalan sakin bir melodi.' },
    { name: 'Ece', text: 'Hiçbir yere yetişmek zorunda olmadığımı fark ettiğim kısa bir yürüyüş.' },
  ],
  en: [
    { name: 'Sofra', text: 'Those first ten minutes of morning coffee without rushing or checking a screen.' },
    { name: 'Deniz', text: 'Warm late-afternoon light through the window and a quiet melody in the background.' },
    { name: 'Ece', text: 'A short walk where I realized I did not have to hurry anywhere.' },
  ],
};

const STRINGS = {
  tr: {
    homeAria: 'Sofra Art ana sayfa',
    navAria: 'Ana menü',
    navDaily: 'Günün Dozu',
    navNight: 'Gece Masası',
    navLibrary: 'Karanlık Kütüphane',
    savedAria: 'Kaydettiklerim',
    accountLoadingAria: 'Hesabın yükleniyor',
    menuOpenAria: 'Menüyü aç',
    introTag: 'İLK SOFRA',
    pinterestAria: 'Sofra Art Pinterest (yeni sekme)',
    heroKicker: 'GÜNÜN DOZU · NO. 001',
    heroTitleHtml: 'Biraz dur.<br><em>Bir şey hisset.</em>',
    heroDesc: 'Sanat, müzik ve kısa okumalar için küçük bir mola. Günün eserini keşfet, şarkısını dinle, Gece Masası’na bir not bırak.',
    heroCtaPrimary: 'Sofraya göz at',
    heroCtaSurprise: 'Beni şaşırt',
    heroScroll: 'BUGÜNÜN SOFRASINDA NE VAR?',
    heroArtAria: 'Günün eserini incele',
    heroArtSub: 'GÜNÜN ESERİ · SOFRA SEÇKİSİ',
    dailyStripAria: 'Günün sözü, şarkısı ve eseri',
    quoteLabel: 'GÜNÜN SÖZÜ',
    quoteCreditDefault: 'Sofra notu · Özgün metin',
    quoteShare: 'Paylaş',
    quoteShareAria: 'Günün sözünü görsel kart olarak paylaş',
    songLabel: 'GÜNÜN ŞARKISI',
    songLoadingTitle: 'Günün şarkısı hazırlanıyor…',
    songLoadingSub: 'Sofra seçkisi yükleniyor',
    songLoadingCredit: 'Günün müziği birazdan burada olacak.',
    songSpotifySub: 'Spotify seçkisi',
    songSpotifyCredit: 'Spotify üzerinden dinle · Oynatma koşulları hesabına ve tarayıcına bağlıdır.',
    songLocalSubSuffix: ' · Ambient çalışma',
    songLocalCredit: 'Sofra için özgün kayıt · Kulaklıkla daha güzel.',
    songPlayAria: 'Günün şarkısını oynat',
    artLabel: 'GÜNÜN ESERİ',
    artCredit: 'Biraz daha yakından bak.',
    nightEyebrow: 'BİR SANDALYE DE SANA AYIRDIK',
    nightTitle: 'Gece Masası',
    nightSub: 'Şu an Sofra’da konuşulanlar…',
    nightPill: 'Bugünün sorusu',
    nightPromptEyebrow: 'İÇİNDEN GEÇENİ BIRAK.',
    nightPromptDescHtml: 'Bir cümle de olur, uzun bir hikâye de.<br>Burada herkes kendi sesiyle var.',
    nightStamp: 'Birbirimize nazik davranıyoruz.',
    nightTrigger: 'Senin aklından ne geçiyor?',
    nightNoteBackend: 'Yorumlar, Sofra’nın huzurunu koruyan özenli bir süzgeçten geçerek masada yerini alır.',
    nightNoteDemo: 'Notların bu cihazda sana özel kalır.',
    defaultQuestion: 'Bugün sana iyi gelen küçücük şey neydi?',
    quizAria: 'Ruh hâli testi',
    quizEyebrow: 'KENDİNE RASTLA · 3 SORU / 1 DAKİKA',
    quizTitleHtml: 'Bugün hangi tablonun<br>içindesin?',
    quizDescHtml: 'Birkaç küçük seçim. Ruh hâline açılan<br>bir pencere. Doğru cevap yok.',
    quizCta: 'Kendimi keşfet',
    libraryEyebrow: 'KARANLIK KÜTÜPHANE · GÖRSEL ODALAR',
    libraryTitle: 'Biraz kaybolmak iyi gelir.',
    librarySub: 'Bugün hangi odada kalmak istersin?',
    savedFilter: 'Kaydettiklerim',
    roomsAria: 'Ruh hâline göre filtrele',
    libraryBottomNote: 'Bir algoritmanın değil, bir hissin peşindeyiz.',
    libraryRandom: 'Rastgele bir kapı aç',
    readingEyebrow: 'KARANLIK KÜTÜPHANE · OKUMA ODASI',
    readingTitle: 'Bir fincanlık okumalar.',
    readingSub: 'Uzun günlere, kısa düşünceler.',
    readingPill: '2–3 dakikalık molalar',
    readingCta: 'Biraz oku',
    manifestoAria: 'Sofra hakkında',
    manifestoTitleHtml: 'Herkesin bir yere yetiştiği dünyada,<br><em>burası biraz durmak için.</em>',
    manifestoDescHtml: 'Sofra, bir görüntünün, bir şarkının ya da tek bir cümlenin<br>günü değiştirebileceğine inanan küçük bir köşe.<br>İyi ki uğradın. Bir sandalye hep var.',
    backToTopAria: 'Başa dön',
    footerTagline: 'Sanat. Müzik. Biraz da kendin.',
    footerShop: 'Sofra Mağazası',
    footerAbout: 'Sofra hakkında',
    footerPrivacy: 'Gizlilik ve verilerin',
    footerMusic: 'Müzik tercihleri',
    footerBottom: 'SOFRA ART · SANAT. MÜZİK. BİRAZ DA KENDİN.',
    tableEmptyHtml: 'Bir cümle de yeter.<br>Bugünün sorusuna kendinden bir not bırak.',
    savedEmpty: 'Henüz bu odadan bir şey kaydetmedin. Görsellerdeki ayraç simgesine dokunabilirsin.',
    roomEmpty: 'Bu odada henüz bir içerik yok.',
    loadMoreArt: 'Daha fazla eser',
    quizResultEyebrow: 'KENDİNE RASTLADIN',
    quizResultDiscover: 'Bu odayı keşfet',
    quizResultRetry: 'Yeniden dene',
    quizResultFineprint: 'Küçük bir eğlence testi; psikolojik değerlendirme değildir. Sonuçlar bir sunucuya gönderilmez.',
    quizStepEyebrow: 'RUH HÂLİNE BİR PENCERE',
    quizBack: 'Bir önceki soruya dön',
    quizStepFineprint: 'Doğru ya da yanlış cevap yok. İçinden geldiği gibi.',
    quizShopEyebrow: 'SOFRA MAĞAZASI',
    quizShopTitle: 'Haftalarını hiç gördün mü?',
    quizShopDesc: 'Zamanına uzaktan bakmak için küçük bir araç.',
    quizShopCta: 'İncele',
    spotifyConsentText: 'Spotify oynatıcısı yüklenince Spotify cihaz ve bağlantı bilgilerini alabilir. Seçimin bu tarayıcıda hatırlanır.',
    spotifyConsentPrivacy: 'Gizlilik',
    spotifyLoadBtn: 'Spotify oynatıcısını yükle',
    spotifyOpen: 'Spotify’da aç ↗',
    playerDailySong: 'Günün şarkısı',
    accountEnter: 'İçeri buyur',
    aboutTitle: 'Küçük bir dijital sığınak.',
    aboutBody: 'Dışarısı biraz bekleyebilir. Burada bir resimde oyalanabilir, bir şarkının içinde kalabilir, birkaç satırla kendine dönebilirsin.',
    aboutNotice: 'Sofra, günün gürültüsüne küçük bir ara. Merak ettiğin bir kapıyı aç, sana iyi geleni yanında tut. Bir yere yetişmen gerekmiyor; burada biraz durman yeter.',
    aboutReturn: 'Sofraya dön',
    quoteCardShared: 'Günün sözü kartı hazırlandı.',
    quoteCardDownloaded: 'Günün sözü kartı PNG olarak indirildi.',
    quoteCardFailed: 'Kart oluşturulamadı. Birazdan yeniden dene.',
    songCoverAlt: 'Sofra Art günün şarkısı kapak görseli',
    quizAltOne: 'Dingin bir dağ gölü ve ahşap ev yansıması',
    quizAltTwo: 'Ay ışığında denize bakan sakin teras ve boş sandalye',
    quizAltThree: 'Sis denizine bakan gezgin tablosu',
    playerMinimize: 'Küçült',
    playerExpand: 'Müzik',
    starterNotesCaption: 'Sofra’dan başlangıç notları · İlk sözü sen de bırakabilirsin.',
  },
  en: {
    homeAria: 'Sofra Art home',
    navAria: 'Main navigation',
    navDaily: 'Daily Dose',
    navNight: 'Night Table',
    navLibrary: 'Dark Library',
    savedAria: 'Saved artworks',
    accountLoadingAria: 'Loading your account',
    menuOpenAria: 'Open menu',
    introTag: 'FIRST TABLE',
    pinterestAria: 'Sofra Art on Pinterest (new tab)',
    heroKicker: 'DAILY DOSE · NO. 001',
    heroTitleHtml: 'Pause a little.<br><em>Feel something.</em>',
    heroDesc: 'A quiet pause for art, music and short reads. Discover today’s artwork, listen to the track, and leave a note at the Night Table.',
    heroCtaPrimary: 'Look at the table',
    heroCtaSurprise: 'Surprise me',
    heroScroll: 'WHAT IS ON TODAY’S TABLE?',
    heroArtAria: 'Inspect today’s artwork',
    heroArtSub: 'ARTWORK OF THE DAY · SOFRA SELECTION',
    dailyStripAria: 'Daily quote, song and artwork',
    quoteLabel: 'QUOTE OF THE DAY',
    quoteCreditDefault: 'Sofra note · Original text',
    quoteShare: 'Share',
    quoteShareAria: 'Share quote of the day as an image card',
    songLabel: 'SONG OF THE DAY',
    songLoadingTitle: 'Preparing today’s song…',
    songLoadingSub: 'Loading Sofra selection',
    songLoadingCredit: 'Today’s music will appear shortly.',
    songSpotifySub: 'Spotify selection',
    songSpotifyCredit: 'Listen via Spotify · Playback depends on your account and browser.',
    songLocalSubSuffix: ' · Ambient study',
    songLocalCredit: 'Original recording for Sofra · Best with headphones.',
    songPlayAria: 'Play today’s song',
    artLabel: 'ARTWORK OF THE DAY',
    artCredit: 'Take a closer look.',
    nightEyebrow: 'WE KEPT A CHAIR FOR YOU',
    nightTitle: 'Night Table',
    nightSub: 'What people are sharing at Sofra right now…',
    nightPill: 'Today’s question',
    nightPromptEyebrow: 'LEAVE WHAT’S ON YOUR MIND.',
    nightPromptDescHtml: 'A single sentence works, or a longer story.<br>Everyone has their own voice here.',
    nightStamp: 'We speak kindly to one another.',
    nightTrigger: 'What is on your mind?',
    nightNoteBackend: 'Notes pass through a thoughtful filter to keep Sofra calm before appearing at the table.',
    nightNoteDemo: 'Your notes stay private on this device.',
    defaultQuestion: 'What is one small thing that felt good today?',
    quizAria: 'Mood quiz',
    quizEyebrow: 'MEET YOURSELF · 3 QUESTIONS / 1 MIN',
    quizTitleHtml: 'Which painting are you<br>inside today?',
    quizDescHtml: 'A few small choices. A quiet window<br>into your mood. No right answers.',
    quizCta: 'Discover my room',
    libraryEyebrow: 'DARK LIBRARY · VISUAL ROOMS',
    libraryTitle: 'Getting a little lost helps.',
    librarySub: 'Which room would you like to stay in today?',
    savedFilter: 'Saved',
    roomsAria: 'Filter by mood',
    libraryBottomNote: 'Following a feeling, not an algorithm.',
    libraryRandom: 'Open a random door',
    readingEyebrow: 'DARK LIBRARY · READING ROOM',
    readingTitle: 'One-cup reads.',
    readingSub: 'Short thoughts for long days.',
    readingPill: '2–3 minute pauses',
    readingCta: 'Read a little',
    manifestoAria: 'About Sofra',
    manifestoTitleHtml: 'In a world rushing everywhere,<br><em>this place is for pausing.</em>',
    manifestoDescHtml: 'Sofra is a small corner built on the belief that one image,<br>one song or a single sentence can shift a day.<br>Glad you stopped by. A chair is always open.',
    backToTopAria: 'Back to top',
    footerTagline: 'Art. Music. A little room for yourself.',
    footerShop: 'Sofra Shop',
    footerAbout: 'About Sofra',
    footerPrivacy: 'Privacy & data',
    footerMusic: 'Music settings',
    footerBottom: 'SOFRA ART · ART. MUSIC. A LITTLE ROOM FOR YOURSELF.',
    tableEmptyHtml: 'Even one sentence is enough.<br>Leave a quiet note for today’s question.',
    savedEmpty: 'You haven’t saved anything from this room yet. Tap the bookmark icon on any artwork.',
    roomEmpty: 'Nothing in this room just yet.',
    loadMoreArt: 'More artworks',
    quizResultEyebrow: 'YOU FOUND YOUR ROOM',
    quizResultDiscover: 'Explore this room',
    quizResultRetry: 'Try again',
    quizResultFineprint: 'A lighthearted mood quiz, not a psychological assessment. Answers never leave your device.',
    quizStepEyebrow: 'A WINDOW INTO YOUR MOOD',
    quizBack: 'Back to previous question',
    quizStepFineprint: 'No right or wrong answers. Just follow your instinct.',
    quizShopEyebrow: 'SOFRA SHOP',
    quizShopTitle: 'Have you ever seen your weeks?',
    quizShopDesc: 'A quiet visual tool to look at your time from above.',
    quizShopCta: 'Explore',
    spotifyConsentText: 'Loading the Spotify player lets Spotify receive device and connection details. Your choice is remembered in this browser.',
    spotifyConsentPrivacy: 'Privacy',
    spotifyLoadBtn: 'Load Spotify player',
    spotifyOpen: 'Open in Spotify ↗',
    playerDailySong: 'Song of the day',
    accountEnter: 'Step inside',
    aboutTitle: 'A small digital refuge.',
    aboutBody: 'The outside world can wait a little. Linger inside a painting, stay with a song, or come back to yourself for a few quiet lines.',
    aboutNotice: 'Sofra is a brief pause from the noise of the day. Open any door that calls to you and keep what feels good. There is nowhere to rush here.',
    aboutReturn: 'Return to Sofra',
    quoteCardShared: 'Quote card is ready to share.',
    quoteCardDownloaded: 'Quote card downloaded as PNG.',
    quoteCardFailed: 'Could not generate the quote card. Please try again.',
    songCoverAlt: 'Sofra Art song of the day cover artwork',
    quizAltOne: 'Still mountain lake reflecting a small wooden cabin',
    quizAltTwo: 'Moonlit terrace overlooking the sea with an empty chair',
    quizAltThree: 'Wanderer looking out over a sea of fog painting',
    playerMinimize: 'Minimize',
    playerExpand: 'Music',
    starterNotesCaption: 'Opening notes from Sofra · Leave your own note anytime.',
  },
};

export function t(lang) {
  return STRINGS[lang === 'en' ? 'en' : 'tr'];
}

export function localizeMood(mood, lang) {
  if (lang !== 'en') return mood;
  return { ...mood, label: EN_MOODS[mood.id] || mood.label };
}

export function localizeArtwork(art, lang) {
  if (lang !== 'en' || !art) return art;
  if(art.titleEn)return {...art,title:art.titleEn,
    tag:art.tag==='Metropolitan Sanat Müzesi'?'The Metropolitan Museum of Art':art.tag,
    credit:art.credit.replace('katalog aralığı','catalogue range'),
    alt:art.titleEn+' · '+art.credit.split(' · ')[0],description:art.descriptionEn || 'Which colour caught your eye first?'};
  const override = EN_ARTWORKS[art.id];
  return override ? { ...art, ...override } : art;
}

export function localizeReading(reading, lang) {
  if (lang !== 'en' || !reading) return reading;
  const override = EN_READINGS[reading.id];
  return override ? { ...reading, ...override } : reading;
}

export function localizeDaily(d, lang) {
  if (lang !== 'en' || !d) return d;
  const isDefaultQuote = d.quote === 'Bazen hiçbir yere yetişmemek, kendine yetişmektir.';
  const isDefaultQuestion = !d.question || d.question === 'Bugün sana iyi gelen küçücük şey neydi?';
  return {
    ...d,
    quote: d.quoteEn || (isDefaultQuote ? 'Sometimes not rushing anywhere is how you catch up with yourself.' : d.quote),
    quoteCredit: d.quoteCredit === 'Sofra notu · Özgün metin' || !d.quoteCredit ? STRINGS.en.quoteCreditDefault : d.quoteCredit,
    question: d.questionEn || (isDefaultQuestion ? STRINGS.en.defaultQuestion : d.question),
    songTitle: d.songTitle === 'Akşam Aralığı' ? 'Evening Interval' : d.songTitle,
  };
}
